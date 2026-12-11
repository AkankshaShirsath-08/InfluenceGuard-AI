import { useEffect, useState, useCallback } from 'react'
import { Check, CheckCheck, Trash2, RefreshCw, Bell, ShieldCheck, ShieldAlert, AlertTriangle, CircleAlert } from 'lucide-react'
import {
  getNotifications,
  markNotificationAsRead,
  markAllNotificationsAsRead,
  deleteNotification,
} from '../services/notificationService'

const styleOf = (item) => {
  const type = (item.type || '').toLowerCase()
  const risk = (item.risk_level || '').toLowerCase()
  if (type === 'high_risk' || risk.includes('high')) return { label: 'High Risk', cls: 'high', Icon: ShieldAlert }
  if (type === 'medium_risk' || risk.includes('medium')) return { label: 'Medium Risk', cls: 'medium', Icon: AlertTriangle }
  if (type === 'analysis_failed') return { label: 'Analysis Failed', cls: 'failed', Icon: CircleAlert }
  if (type === 'analysis_completed') return { label: item.risk_level || 'Completed', cls: 'success', Icon: ShieldCheck }
  return { label: item.risk_level || 'Notification', cls: 'default', Icon: Bell }
}

const fmt = (d) => {
  if (!d) return ''
  const t = new Date(d)
  return Number.isNaN(t.getTime()) ? '' : t.toLocaleString('en-IN', { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' })
}

export default function Notifications() {
  const [items, setItems] = useState([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const load = useCallback(async () => {
    setLoading(true)
    setError('')
    try {
      const res = await getNotifications()
      const list = Array.isArray(res?.notifications) ? res.notifications
        : Array.isArray(res?.items) ? res.items
        : Array.isArray(res?.results) ? res.results
        : Array.isArray(res) ? res : []
      setItems(list)
    } catch (e) {
      setError(e.message || 'Unable to load notifications')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => { load() }, [load])

  const act = (fn) => async (...args) => {
    try { await fn(...args); await load() } catch (e) { setError(e.message || 'Action failed') }
  }

  const unread = items.filter((i) => !i.is_read).length

  return (
    <div className="page-stack notif-page">
      <div className="panel">
        <div className="panel-heading">
          <div>
            <h3>All Notifications</h3>
            <p>{unread} unread of {items.length}</p>
          </div>
          <div className="row-gap">
            <button className="view-all" onClick={load}><RefreshCw size={13} className={loading ? 'spin' : ''} /> Refresh</button>
            {unread > 0 && <button className="view-all" onClick={act(markAllNotificationsAsRead)}><CheckCheck size={13} /> Mark All as Read</button>}
          </div>
        </div>

        {error && <div className="error-box">{error}</div>}

        {loading && items.length === 0 ? (
          <p className="notification-empty">Loading notifications...</p>
        ) : items.length === 0 ? (
          <p className="notification-empty">No notifications found.</p>
        ) : (
          items.map((item) => {
            const st = styleOf(item)
            const Icon = st.Icon
            return (
              <div key={item.id} className={`notification-item ${item.is_read ? 'read' : 'unread'}`}>
                <div className={`notification-indicator ${st.cls}`}><Icon size={19} /></div>
                <div className="notification-content">
                  <div className="notification-title-row">
                    <strong>{item.title}</strong>
                    <span className={`read-status ${item.is_read ? 'is-read' : 'is-unread'}`}>{item.is_read ? 'Read' : 'Unread'}</span>
                  </div>
                  <p>{item.message}</p>
                  {item.account_username && <span className="notification-username">@{item.account_username}</span>}
                  <div className="notification-meta">
                    <span className={`notification-risk ${st.cls}`}>{st.label}</span>
                    <span>{fmt(item.created_at)}</span>
                  </div>
                </div>
                <div className="notification-actions">
                  {!item.is_read && <button type="button" title="Mark as read" onClick={() => act(markNotificationAsRead)(item.id)}><Check size={16} /></button>}
                  <button type="button" title="Delete" onClick={() => act(deleteNotification)(item.id)}><Trash2 size={16} /></button>
                </div>
              </div>
            )
          })
        )}
      </div>
    </div>
  )
  
}