import {
  getNotifications,
  markNotificationAsRead,
  markAllNotificationsAsRead,
  deleteNotification,
} from '../services/notificationService'
import { getReports } from '../services/reportService'

// ---------------------------------------------------------------
// Notifications = backend notifications, with a fallback that builds
// them from saved reports when the backend has none (or has no
// notifications endpoint). Read / deleted state of fallback items is
// kept in this browser.
// ---------------------------------------------------------------
const READ_KEY = 'ig_notif_read'
const DELETED_KEY = 'ig_notif_deleted'
const FALLBACK_LIMIT = 10

const loadSet = (key) => {
  try {
    return new Set(JSON.parse(localStorage.getItem(key) || '[]'))
  } catch {
    return new Set()
  }
}

const saveSet = (key, set) => {
  try {
    localStorage.setItem(key, JSON.stringify([...set]))
  } catch {
    /* storage unavailable - ignore */
  }
}

const isLocal = (id) => String(id).startsWith('r-')

const accountOf = (r) =>
  r.account_username ||
  r.report_data?.account_username ||
  r.account?.username ||
  r.report_data?.username ||
  r.username ||
  'unknown'

const categoryOf = (r) =>
  r.predicted_class ||
  r.prediction?.predicted_category ||
  r.report_data?.prediction?.predicted_category ||
  r.account?.predicted_category ||
  ''

function fromReport(r, index, readSet) {
  const id = `r-${r.report_id ?? r.id ?? index}`
  const user = accountOf(r)
  const category = categoryOf(r)

  let type = 'analysis_completed'
  let risk = 'Low'
  let title = `Analysis completed for @${user}`

  if (['Bot', 'Scam', 'Fraud'].includes(category)) {
    type = 'high_risk'
    risk = 'High'
    title = `High risk detected in @${user}`
  } else if (category === 'Spam') {
    type = 'medium_risk'
    risk = 'Medium'
    title = `Suspicious activity found in @${user}`
  }

  return {
    id,
    title,
    message: category
      ? `Account classified as ${category}.`
      : 'Detection finished successfully.',
    type,
    risk_level: risk,
    account_username: user,
    created_at: r.created_at || null,
    is_read: readSet.has(id),
  }
}

export async function loadNotifications() {
  let items = []
  let response = null

  // The backend may not have a notifications endpoint at all - treat that as "no notifications".
  try {
    response = await getNotifications()
    items = Array.isArray(response?.notifications)
      ? response.notifications
      : Array.isArray(response?.items)
        ? response.items
        : Array.isArray(response?.results)
          ? response.results
          : Array.isArray(response)
            ? response
            : []
  } catch {
    items = []
  }

  if (items.length > 0) {
    const unread =
      response?.unread_count ?? items.filter((i) => !i.is_read).length
    return { items, unread: Number(unread) || 0, source: 'backend' }
  }

  // Fallback: build from saved reports
  try {
    const res = await getReports()
    const readSet = loadSet(READ_KEY)
    const deleted = loadSet(DELETED_KEY)

    const built = (res?.reports || [])
      .slice()
      .sort(
        (a, b) =>
          new Date(b.created_at || 0).getTime() -
          new Date(a.created_at || 0).getTime(),
      )
      .map((r, i) => fromReport(r, i, readSet))
      .filter((n) => !deleted.has(n.id))
      .slice(0, FALLBACK_LIMIT)

    return {
      items: built,
      unread: built.filter((n) => !n.is_read).length,
      source: 'reports',
    }
  } catch {
    return { items: [], unread: 0, source: 'backend' }
  }
}

export async function markRead(id) {
  if (isLocal(id)) {
    const set = loadSet(READ_KEY)
    set.add(id)
    saveSet(READ_KEY, set)
    return
  }
  await markNotificationAsRead(id)
}

export async function markAllRead(items = []) {
  const local = items.filter((n) => isLocal(n.id))
  if (local.length) {
    const set = loadSet(READ_KEY)
    local.forEach((n) => set.add(n.id))
    saveSet(READ_KEY, set)
  }
  if (items.some((n) => !isLocal(n.id))) {
    await markAllNotificationsAsRead()
  }
}

export async function removeNotification(id) {
  if (isLocal(id)) {
    const set = loadSet(DELETED_KEY)
    set.add(id)
    saveSet(DELETED_KEY, set)
    return
  }
  await deleteNotification(id)
}