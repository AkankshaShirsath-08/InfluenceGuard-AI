import { useState, useEffect, useRef, useCallback, useMemo } from 'react'
import {
  Bell,
  RefreshCw,
  CheckCheck,
  Check,
  Trash2,
  ShieldCheck,
  ShieldAlert,
  AlertTriangle,
} from 'lucide-react'
import { getReports } from '../../services/reportService'

const READ_KEY = 'ig_notif_read'
const DELETED_KEY = 'ig_notif_deleted'
const MAX_ITEMS = 20
const REFRESH_MS = 60000

// How each prediction is shown in the notification list
const LEVELS = {
  Real: { tone: 'success', label: 'Safe', Icon: ShieldCheck, title: 'Real account verified' },
  Spam: { tone: 'medium', label: 'Medium risk', Icon: AlertTriangle, title: 'Spam account detected' },
  Bot: { tone: 'high', label: 'High risk', Icon: ShieldAlert, title: 'Bot account detected' },
  Scam: { tone: 'high', label: 'High risk', Icon: ShieldAlert, title: 'Scam account detected' },
  Fraud: { tone: 'high', label: 'High risk', Icon: ShieldAlert, title: 'Fake engagement detected' },
  'Non-Fraud': { tone: 'success', label: 'Safe', Icon: ShieldCheck, title: 'Authentic engagement' },
}

const FALLBACK = { tone: 'default', label: 'Analyzed', Icon: Bell, title: 'Analysis completed' }

const loadIds = (key) => {
  try {
    const value = JSON.parse(localStorage.getItem(key) || '[]')
    return Array.isArray(value) ? value : []
  } catch {
    return []
  }
}

const saveIds = (key, ids) => {
  try {
    localStorage.setItem(key, JSON.stringify(ids))
  } catch {
    // storage full or blocked: ignore
  }
}

const timeAgo = (value) => {
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return ''

  const seconds = Math.floor((Date.now() - date.getTime()) / 1000)

  if (seconds < 60) return 'Just now'
  if (seconds < 3600) return `${Math.floor(seconds / 60)} min ago`
  if (seconds < 86400) return `${Math.floor(seconds / 3600)} hr ago`

  return date.toLocaleDateString('en-GB', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  })
}

export default function NotificationBell() {
  const [open, setOpen] = useState(false)
  const [reports, setReports] = useState([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [readIds, setReadIds] = useState(() => loadIds(READ_KEY))
  const [deletedIds, setDeletedIds] = useState(() => loadIds(DELETED_KEY))
  const wrapperRef = useRef(null)

  const load = useCallback(async () => {
    setLoading(true)
    setError('')

    try {
      const data = await getReports()
      setReports(Array.isArray(data?.reports) ? data.reports : [])
    } catch (err) {
      setError(err?.message || 'Unable to load notifications.')
    } finally {
      setLoading(false)
    }
  }, [])

  // Load on start, then refresh every minute
  useEffect(() => {
    load()
    const timer = setInterval(load, REFRESH_MS)
    return () => clearInterval(timer)
  }, [load])

  // Close on outside click or Escape
  useEffect(() => {
    if (!open) return undefined

    const onClick = (e) => {
      if (wrapperRef.current && !wrapperRef.current.contains(e.target)) {
        setOpen(false)
      }
    }

    const onKey = (e) => {
      if (e.key === 'Escape') setOpen(false)
    }

    document.addEventListener('mousedown', onClick)
    document.addEventListener('keydown', onKey)

    return () => {
      document.removeEventListener('mousedown', onClick)
      document.removeEventListener('keydown', onKey)
    }
  }, [open])

  const notifications = useMemo(
    () =>
      reports
        .filter((r) => !deletedIds.includes(r.report_id))
        .slice(0, MAX_ITEMS)
        .map((r) => {
          const level = LEVELS[r.predicted_class] || FALLBACK

          return {
            id: r.report_id,
            username: r.username,
            predicted: r.predicted_class,
            createdAt: r.created_at,
            ...level,
          }
        }),
    [reports, deletedIds]
  )

  const unread = notifications.filter((n) => !readIds.includes(n.id)).length

  const markRead = (id) => {
    if (readIds.includes(id)) return
    const next = [...readIds, id]
    setReadIds(next)
    saveIds(READ_KEY, next)
  }

  const markAllRead = () => {
    const next = Array.from(new Set([...readIds, ...notifications.map((n) => n.id)]))
    setReadIds(next)
    saveIds(READ_KEY, next)
  }

  const remove = (id) => {
    const next = [...deletedIds, id]
    setDeletedIds(next)
    saveIds(DELETED_KEY, next)
  }

  return (
    <div className="notification-wrapper" ref={wrapperRef}>
      <button
        type="button"
        className="bell"
        onClick={() => setOpen((v) => !v)}
        aria-label={unread > 0 ? `Notifications, ${unread} unread` : 'Notifications'}
        aria-expanded={open}
        aria-haspopup="true"
        title="Notifications"
      >
        <Bell size={18} />
        {unread > 0 && (
          <span className="notification-count">{unread > 99 ? '99+' : unread}</span>
        )}
      </button>

      {open && (
        <div className="notification-dropdown">
          <div className="notification-header">
            <div>
              <h3>Notifications</h3>
              <span>{unread} unread</span>
            </div>

            <div className="notification-header-actions">
              <button type="button" onClick={load} title="Refresh" aria-label="Refresh">
                <RefreshCw size={16} className={loading ? 'spin' : ''} />
              </button>
              <button
                type="button"
                onClick={markAllRead}
                title="Mark all as read"
                aria-label="Mark all as read"
              >
                <CheckCheck size={16} />
              </button>
            </div>
          </div>

          {error && <p className="notification-error">{error}</p>}

          <div className="notification-list">
            {notifications.length === 0 && !loading && !error && (
              <div className="notification-empty">
                No notifications yet. Analyze an account to see alerts here.
              </div>
            )}

            {notifications.map((n) => {
              const isRead = readIds.includes(n.id)
              const Icon = n.Icon

              return (
                <div
                  key={n.id}
                  className={`notification-item ${isRead ? 'read' : 'unread'}`}
                >
                  <span className={`notification-indicator ${n.tone}`}>
                    <Icon size={18} />
                  </span>

                  <div
                    className="notification-content"
                    onClick={() => markRead(n.id)}
                    style={{ cursor: 'pointer' }}
                  >
                    <div className="notification-title-row">
                      <strong>{n.title}</strong>
                      {!isRead && <span className="unread-dot" />}
                    </div>

                    <p>
                      {n.username} was analyzed and classified as {n.predicted}.
                    </p>

                    <div className="notification-meta">
                      <span className={`notification-risk ${n.tone}`}>{n.label}</span>
                      <span className={`read-status ${isRead ? 'is-read' : 'is-unread'}`}>
                        {isRead ? 'Read' : 'Unread'}
                      </span>
                      <span>{timeAgo(n.createdAt)}</span>
                    </div>
                  </div>

                  <div className="notification-actions">
                    {!isRead && (
                      <button
                        type="button"
                        onClick={() => markRead(n.id)}
                        title="Mark as read"
                        aria-label="Mark as read"
                      >
                        <Check size={16} />
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => remove(n.id)}
                      title="Delete"
                      aria-label="Delete notification"
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      )}
    </div>
  )
}