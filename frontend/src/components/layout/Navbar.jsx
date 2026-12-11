



// import { useEffect, useState, useCallback, useRef } from 'react'
// import {
//   Menu,
//   Bell,
//   Check,
//   CheckCheck,
//   Trash2,
//   X,
//   RefreshCw,
//   ShieldCheck,
//   AlertTriangle,
//   ShieldAlert,
//   CircleAlert,
//   Search,
// } from 'lucide-react'
// import { useAuth } from '../../context/AuthContext'

// import { getReports } from '../../services/reportService'
// import { MENU } from './Sidebar'

// import {
//   getNotifications,
//   markNotificationAsRead,
//   markAllNotificationsAsRead,
//   deleteNotification,
// } from '../../services/notificationService'

// // Notification type and risk indicator
// const getNotificationStyle = (item) => {
//   const type = (item.type || '').toLowerCase()
//   const risk = (item.risk_level || '').toLowerCase()

//   if (type === 'high_risk' || risk.includes('high')) {
//     return {
//       label: 'High Risk',
//       className: 'high',
//       Icon: ShieldAlert,
//     }
//   }

//   if (type === 'medium_risk' || risk.includes('medium')) {
//     return {
//       label: 'Medium Risk',
//       className: 'medium',
//       Icon: AlertTriangle,
//     }
//   }

//   if (type === 'analysis_failed') {
//     return {
//       label: 'Analysis Failed',
//       className: 'failed',
//       Icon: CircleAlert,
//     }
//   }

//   if (type === 'analysis_completed') {
//     return {
//       label: item.risk_level || 'Analysis Completed',
//       className: 'success',
//       Icon: ShieldCheck,
//     }
//   }

//   return {
//     label: item.risk_level || 'Notification',
//     className: 'default',
//     Icon: Bell,
//   }
// }

// export default function Navbar({ title, subtitle, onMenuClick, onNavigate }) {
//   const { user } = useAuth()
//   const initials = (user?.name || user?.username || 'U').split(' ').filter(Boolean).slice(0, 2).map((w) => w[0].toUpperCase()).join('')
//   const [online, setOnline] = useState(null)

//   // Search (pages + analyzed accounts)
//   const [query, setQuery] = useState('')
//   const [searchOpen, setSearchOpen] = useState(false)
//   const [reportNames, setReportNames] = useState([])
//   const searchRef = useRef(null)

//   const [notifications, setNotifications] = useState([])
//   const [unreadCount, setUnreadCount] = useState(0)

//   const [showNotifications, setShowNotifications] = useState(false)
//   const [loadingNotifications, setLoadingNotifications] = useState(false)
//   const [notificationError, setNotificationError] = useState('')

//   // Backend status check
//   useEffect(() => {
//     let alive = true

//     const ping = () => {
//       getReports()
//         .then(() => {
//           if (alive) setOnline(true)
//         })
//         .catch(() => {
//           if (alive) setOnline(false)
//         })
//     }

//     ping()

//     const timer = setInterval(ping, 30000)

//     return () => {
//       alive = false
//       clearInterval(timer)
//     }
//   }, [])

//   // Load analyzed account names once for search
//   useEffect(() => {
//     getReports()
//       .then((res) => {
//         const names = (res?.reports || []).map(
//           (r) =>
//             r.account_username ||
//             r.report_data?.account_username ||
//             r.account?.username ||
//             r.report_data?.username ||
//             r.username ||
//             ''
//         )
//         setReportNames([...new Set(names.filter(Boolean))])
//       })
//       .catch(() => {})
//   }, [])

//   // Close search dropdown on outside click
//   useEffect(() => {
//     const close = (e) => {
//       if (searchRef.current && !searchRef.current.contains(e.target)) setSearchOpen(false)
//     }
//     document.addEventListener('mousedown', close)
//     return () => document.removeEventListener('mousedown', close)
//   }, [])

//   const term = query.trim().toLowerCase()
//   const pageResults = term
//     ? MENU.filter((m) => m.name.toLowerCase().includes(term))
//     : []
//   const accountResults = term
//     ? reportNames.filter((n) => n.toLowerCase().includes(term)).slice(0, 6)
//     : []

//   const goTo = (key) => {
//     if (onNavigate) onNavigate(key)
//     setQuery('')
//     setSearchOpen(false)
//   }

//   const handleSearchKey = (e) => {
//     if (e.key === 'Escape') setSearchOpen(false)
//     if (e.key === 'Enter') {
//       if (pageResults[0]) goTo(pageResults[0].key)
//       else if (accountResults[0]) goTo('reports')
//     }
//   }

//   // Fetch notifications
//   const fetchNotifications = useCallback(async () => {
//     setLoadingNotifications(true)
//     setNotificationError('')

//     try {
//       const response = await getNotifications()

//       const items = Array.isArray(response?.notifications)
//         ? response.notifications
//         : Array.isArray(response?.items)
//           ? response.items
//           : Array.isArray(response?.results)
//             ? response.results
//             : Array.isArray(response)
//               ? response
//               : []

//       setNotifications(items)

//       const unread =
//         response?.unread_count ??
//         items.filter((item) => !item.is_read).length

//       setUnreadCount(Number(unread) || 0)
//     } catch (error) {
//       setNotificationError(
//         error.message || 'Unable to load notifications'
//       )
//     } finally {
//       setLoadingNotifications(false)
//     }
//   }, [])

//   // Initial load and automatic refresh
//   useEffect(() => {
//     fetchNotifications()

//     const timer = setInterval(fetchNotifications, 30000)

//     return () => clearInterval(timer)
//   }, [fetchNotifications])

//   // Notification bell
//   const handleBellClick = () => {
//     const nextState = !showNotifications

//     setShowNotifications(nextState)

//     if (nextState) {
//       fetchNotifications()
//     }
//   }

//   // Mark one notification as read
//   const handleMarkRead = async (id) => {
//     try {
//       await markNotificationAsRead(id)
//       await fetchNotifications()
//     } catch (error) {
//       setNotificationError(
//         error.message || 'Unable to mark notification as read'
//       )
//     }
//   }

//   // Mark all notifications as read
//   const handleMarkAllRead = async () => {
//     try {
//       await markAllNotificationsAsRead()
//       await fetchNotifications()
//     } catch (error) {
//       setNotificationError(
//         error.message || 'Unable to mark all notifications as read'
//       )
//     }
//   }

//   // Delete notification
//   const handleDelete = async (id) => {
//     try {
//       await deleteNotification(id)
//       await fetchNotifications()
//     } catch (error) {
//       setNotificationError(
//         error.message || 'Unable to delete notification'
//       )
//     }
//   }

//   // Format date and time
//   const formatDate = (date) => {
//     if (!date) return ''

//     const parsedDate = new Date(date)

//     if (Number.isNaN(parsedDate.getTime())) return ''

//     return parsedDate.toLocaleString('en-IN', {
//       day: '2-digit',
//       month: 'short',
//       year: 'numeric',
//       hour: '2-digit',
//       minute: '2-digit',
//     })
//   }

//   return (
//     <header className="topbar">
//       <div className="topbar-left">
//         <button
//           type="button"
//           className="mobile-menu"
//           onClick={onMenuClick}
//           aria-label="Open menu"
//         >
//           <Menu size={22} />
//         </button>

//         <div>
//           <h1>{title}</h1>
//           <p>{subtitle}</p>
//         </div>
//       </div>

//       <div className="topbar-actions">
//         <span className={`sys-pill ${online === false ? 'off' : ''}`}>
//           <i />
//           {online === null
//             ? 'Checking...'
//             : online
//               ? 'System Online'
//               : 'Backend Offline'}
//         </span>

//         <div className="top-search-wrap" ref={searchRef}>
//           <label className="top-search">
//             <Search size={16} />
//             <input
//               type="text"
//               placeholder="Search pages or accounts..."
//               aria-label="Search"
//               value={query}
//               onChange={(e) => { setQuery(e.target.value); setSearchOpen(true) }}
//               onFocus={() => setSearchOpen(true)}
//               onKeyDown={handleSearchKey}
//             />
//           </label>

//           {searchOpen && term && (
//             <div className="search-dropdown">
//               {pageResults.length > 0 && <div className="search-group">Pages</div>}
//               {pageResults.map((m) => (
//                 <button type="button" key={m.key} onClick={() => goTo(m.key)}>
//                   <m.icon size={15} /> {m.name}
//                 </button>
//               ))}

//               {accountResults.length > 0 && <div className="search-group">Analyzed accounts</div>}
//               {accountResults.map((name) => (
//                 <button type="button" key={name} onClick={() => goTo('reports')}>
//                   <Search size={15} /> {name}
//                 </button>
//               ))}

//               {pageResults.length === 0 && accountResults.length === 0 && (
//                 <p className="search-empty">No results for "{query}"</p>
//               )}
//             </div>
//           )}
//         </div>

//         {/* Notification Bell */}
//         <div className="notification-wrapper">
//           <button
//             type="button"
//             className="bell"
//             title="Notifications"
//             aria-label={`Notifications, ${unreadCount} unread`}
//             aria-expanded={showNotifications}
//             onClick={handleBellClick}
//           >
//             <Bell size={18} />

//             {unreadCount > 0 && (
//               <span className="notification-count">
//                 {unreadCount > 99 ? '99+' : unreadCount}
//               </span>
//             )}
//           </button>

//           {/* Notification Dropdown */}
//           {showNotifications && (
//             <div className="notification-dropdown">

//               {/* Header */}
//               <div className="notification-header">
//                 <div>
//                   <h3>Notifications</h3>
//                   <span>{unreadCount} unread</span>
//                 </div>

//                 <div className="notification-header-actions">
//                   {unreadCount > 0 && (
//                     <button
//                       type="button"
//                       title="Mark all as read"
//                       onClick={handleMarkAllRead}
//                     >
//                       <CheckCheck size={17} />
//                     </button>
//                   )}

//                   <button
//                     type="button"
//                     title="Refresh notifications"
//                     onClick={fetchNotifications}
//                   >
//                     <RefreshCw
//                       size={16}
//                       className={loadingNotifications ? 'spin' : ''}
//                     />
//                   </button>

//                   <button
//                     type="button"
//                     title="Close"
//                     onClick={() => setShowNotifications(false)}
//                   >
//                     <X size={18} />
//                   </button>
//                 </div>
//               </div>

//               {/* Error */}
//               {notificationError && (
//                 <p className="notification-error">
//                   {notificationError}
//                 </p>
//               )}

//               {/* Notification List */}
//               <div className="notification-list">
//                 {loadingNotifications ? (
//                   <p className="notification-empty">
//                     Loading notifications...
//                   </p>
//                 ) : notifications.length === 0 ? (
//                   <p className="notification-empty">
//                     No notifications found.
//                   </p>
//                 ) : (
//                   notifications.map((item) => {
//                     const style = getNotificationStyle(item)
//                     const Icon = style.Icon

//                     return (
//                       <div
//                         key={item.id}
//                         className={`notification-item ${
//                           item.is_read ? 'read' : 'unread'
//                         }`}
//                       >
//                         {/* Risk Icon */}
//                         <div
//                           className={`notification-indicator ${style.className}`}
//                         >
//                           <Icon size={19} />
//                         </div>

//                         <div className="notification-content">
//                           <div className="notification-title-row">
//                             <strong>{item.title}</strong>

//                             {/* Read / Unread Label */}
//                             <span
//                               className={`read-status ${
//                                 item.is_read ? 'is-read' : 'is-unread'
//                               }`}
//                             >
//                               {item.is_read ? 'Read' : 'Unread'}
//                             </span>
//                           </div>

//                           <p>{item.message}</p>

//                           {item.account_username && (
//                             <span className="notification-username">
//                               @{item.account_username}
//                             </span>
//                           )}

//                           {/* Risk and Date */}
//                           <div className="notification-meta">
//                             <span
//                               className={`notification-risk ${style.className}`}
//                             >
//                               {style.label}
//                             </span>

//                             <span>
//                               {formatDate(item.created_at)}
//                             </span>
//                           </div>
//                         </div>

//                         {/* Actions */}
//                         <div className="notification-actions">
//                           {!item.is_read && (
//                             <button
//                               type="button"
//                               title="Mark as read"
//                               onClick={() => handleMarkRead(item.id)}
//                             >
//                               <Check size={16} />
//                             </button>
//                           )}

//                           <button
//                             type="button"
//                             title="Delete notification"
//                             onClick={() => handleDelete(item.id)}
//                           >
//                             <Trash2 size={16} />
//                           </button>
//                         </div>
//                       </div>
//                     )
//                   })
//                 )}
//               </div>
//             </div>
//           )}
//         </div>

//         <div className="top-avatar" title={user?.name || 'Profile'} onClick={() => { window.location.hash = '/settings' }}>{initials}</div>
//       </div>
//     </header>
//   )
// }





import { useEffect, useState, useCallback, useRef } from 'react'
import {
  Menu,
  Bell,
  Check,
  CheckCheck,
  Trash2,
  X,
  RefreshCw,
  ShieldCheck,
  AlertTriangle,
  ShieldAlert,
  CircleAlert,
  Search,
} from 'lucide-react'
import { useAuth } from '../../context/AuthContext'
import { getReports } from '../../services/reportService'
import {
  loadNotifications,
  markRead,
  markAllRead,
  removeNotification,
} from '../../utils/notificationsHelper'
import { MENU } from './Sidebar'

// Notification type and risk indicator
const getNotificationStyle = (item) => {
  const type = (item.type || '').toLowerCase()
  const risk = (item.risk_level || '').toLowerCase()

  if (type === 'high_risk' || risk.includes('high')) {
    return {
      label: 'High Risk',
      className: 'high',
      Icon: ShieldAlert,
    }
  }

  if (type === 'medium_risk' || risk.includes('medium')) {
    return {
      label: 'Medium Risk',
      className: 'medium',
      Icon: AlertTriangle,
    }
  }

  if (type === 'analysis_failed') {
    return {
      label: 'Analysis Failed',
      className: 'failed',
      Icon: CircleAlert,
    }
  }

  if (type === 'analysis_completed') {
    return {
      label: item.risk_level || 'Analysis Completed',
      className: 'success',
      Icon: ShieldCheck,
    }
  }

  return {
    label: item.risk_level || 'Notification',
    className: 'default',
    Icon: Bell,
  }
}

export default function Navbar({ title, subtitle, onMenuClick, onNavigate }) {
  const { user } = useAuth()
  const initials = (user?.full_name || user?.name || user?.username || 'U')
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0].toUpperCase())
    .join('')

  const [online, setOnline] = useState(null)

  const [notifications, setNotifications] = useState([])
  const [unreadCount, setUnreadCount] = useState(0)
  const [showNotifications, setShowNotifications] = useState(false)
  const [loadingNotifications, setLoadingNotifications] = useState(false)
  const [notificationError, setNotificationError] = useState('')

  // Search (pages + analyzed accounts)
  const [query, setQuery] = useState('')
  const [searchOpen, setSearchOpen] = useState(false)
  const [reportNames, setReportNames] = useState([])
  const searchRef = useRef(null)

  // Backend status check
  useEffect(() => {
    let alive = true

    const ping = () => {
      getReports()
        .then(() => {
          if (alive) setOnline(true)
        })
        .catch(() => {
          if (alive) setOnline(false)
        })
    }

    ping()

    const timer = setInterval(ping, 30000)

    return () => {
      alive = false
      clearInterval(timer)
    }
  }, [])

  // Load analyzed account names once for search
  useEffect(() => {
    getReports()
      .then((res) => {
        const names = (res?.reports || []).map(
          (r) =>
            r.account_username ||
            r.report_data?.account_username ||
            r.account?.username ||
            r.report_data?.username ||
            r.username ||
            ''
        )
        setReportNames([...new Set(names.filter(Boolean))])
      })
      .catch(() => {})
  }, [])

  // Close search dropdown on outside click
  useEffect(() => {
    const close = (e) => {
      if (searchRef.current && !searchRef.current.contains(e.target)) setSearchOpen(false)
    }
    document.addEventListener('mousedown', close)
    return () => document.removeEventListener('mousedown', close)
  }, [])

  const term = query.trim().toLowerCase()
  const pageResults = term
    ? MENU.filter((m) => m.name.toLowerCase().includes(term))
    : []
  const accountResults = term
    ? reportNames.filter((n) => n.toLowerCase().includes(term)).slice(0, 6)
    : []

  const goTo = (key) => {
    if (onNavigate) onNavigate(key)
    setQuery('')
    setSearchOpen(false)
  }

  const handleSearchKey = (e) => {
    if (e.key === 'Escape') setSearchOpen(false)
    if (e.key === 'Enter') {
      if (pageResults[0]) goTo(pageResults[0].key)
      else if (accountResults[0]) goTo('reports')
    }
  }

  // Fetch notifications
  const fetchNotifications = useCallback(async () => {
    setLoadingNotifications(true)
    setNotificationError('')

    try {
      const { items, unread } = await loadNotifications()

      setNotifications(items)
      setUnreadCount(unread)
    } catch (error) {
      setNotificationError(error.message || 'Unable to load notifications')
    } finally {
      setLoadingNotifications(false)
    }
  }, [])

  // Initial load and automatic refresh
  useEffect(() => {
    fetchNotifications()

    const timer = setInterval(fetchNotifications, 30000)

    return () => clearInterval(timer)
  }, [fetchNotifications])

  const handleBellClick = () => {
    const nextState = !showNotifications
    setShowNotifications(nextState)
    if (nextState) fetchNotifications()
  }

  const handleMarkRead = async (id) => {
    try {
      await markRead(id)
      await fetchNotifications()
    } catch (error) {
      setNotificationError(error.message || 'Unable to mark notification as read')
    }
  }

  const handleMarkAllRead = async () => {
    try {
      await markAllRead(notifications)
      await fetchNotifications()
    } catch (error) {
      setNotificationError(error.message || 'Unable to mark all notifications as read')
    }
  }

  const handleDelete = async (id) => {
    try {
      await removeNotification(id)
      await fetchNotifications()
    } catch (error) {
      setNotificationError(error.message || 'Unable to delete notification')
    }
  }

  const formatDate = (date) => {
    if (!date) return ''
    const parsedDate = new Date(date)
    if (Number.isNaN(parsedDate.getTime())) return ''
    return parsedDate.toLocaleString('en-IN', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    })
  }

  return (
    <header className="topbar">
      <div className="topbar-left">
        <button
          type="button"
          className="mobile-menu"
          onClick={onMenuClick}
          aria-label="Open menu"
        >
          <Menu size={22} />
        </button>

        <div>
          <h1>{title}</h1>
          <p>{subtitle}</p>
        </div>
      </div>

      <div className="topbar-actions">
        <span className={`sys-pill ${online === false ? 'off' : ''}`}>
          <i />
          {online === null
            ? 'Checking...'
            : online
              ? 'System Online'
              : 'Backend Offline'}
        </span>

        <div className="top-search-wrap" ref={searchRef}>
          <label className="top-search">
            <Search size={16} />
            <input
              type="text"
              placeholder="Search pages or accounts..."
              aria-label="Search"
              value={query}
              onChange={(e) => { setQuery(e.target.value); setSearchOpen(true) }}
              onFocus={() => setSearchOpen(true)}
              onKeyDown={handleSearchKey}
            />
          </label>

          {searchOpen && term && (
            <div className="search-dropdown">
              {pageResults.length > 0 && <div className="search-group">Pages</div>}
              {pageResults.map((m) => (
                <button type="button" key={m.key} onClick={() => goTo(m.key)}>
                  <m.icon size={15} /> {m.name}
                </button>
              ))}

              {accountResults.length > 0 && <div className="search-group">Analyzed accounts</div>}
              {accountResults.map((name) => (
                <button type="button" key={name} onClick={() => goTo('reports')}>
                  <Search size={15} /> {name}
                </button>
              ))}

              {pageResults.length === 0 && accountResults.length === 0 && (
                <p className="search-empty">No results for "{query}"</p>
              )}
            </div>
          )}
        </div>

        {/* Notification Bell */}
        <div className="notification-wrapper">
          <button
            type="button"
            className="bell"
            title="Notifications"
            aria-label={`Notifications, ${unreadCount} unread`}
            aria-expanded={showNotifications}
            onClick={handleBellClick}
          >
            <Bell size={18} />

            {unreadCount > 0 && (
              <span className="notification-count">
                {unreadCount > 99 ? '99+' : unreadCount}
              </span>
            )}
          </button>

          {/* Notification Dropdown */}
          {showNotifications && (
            <div className="notification-dropdown">

              {/* Header */}
              <div className="notification-header">
                <div>
                  <h3>Notifications</h3>
                  <span>{unreadCount} unread</span>
                </div>

                <div className="notification-header-actions">
                  {unreadCount > 0 && (
                    <button
                      type="button"
                      title="Mark all as read"
                      onClick={handleMarkAllRead}
                    >
                      <CheckCheck size={17} />
                    </button>
                  )}

                  <button
                    type="button"
                    title="Refresh notifications"
                    onClick={fetchNotifications}
                  >
                    <RefreshCw
                      size={16}
                      className={loadingNotifications ? 'spin' : ''}
                    />
                  </button>

                  <button
                    type="button"
                    title="Close"
                    onClick={() => setShowNotifications(false)}
                  >
                    <X size={18} />
                  </button>
                </div>
              </div>

              {/* Error */}
              {notificationError && (
                <p className="notification-error">
                  {notificationError}
                </p>
              )}

              {/* Notification List */}
              <div className="notification-list">
                {loadingNotifications ? (
                  <p className="notification-empty">
                    Loading notifications...
                  </p>
                ) : notifications.length === 0 ? (
                  <p className="notification-empty">
                    No notifications found.
                  </p>
                ) : (
                  notifications.map((item) => {
                    const style = getNotificationStyle(item)
                    const Icon = style.Icon

                    return (
                      <div
                        key={item.id}
                        className={`notification-item ${
                          item.is_read ? 'read' : 'unread'
                        }`}
                      >
                        {/* Risk Icon */}
                        <div
                          className={`notification-indicator ${style.className}`}
                        >
                          <Icon size={19} />
                        </div>

                        <div className="notification-content">
                          <div className="notification-title-row">
                            <strong>{item.title}</strong>

                            {/* Read / Unread Label */}
                            <span
                              className={`read-status ${
                                item.is_read ? 'is-read' : 'is-unread'
                              }`}
                            >
                              {item.is_read ? 'Read' : 'Unread'}
                            </span>
                          </div>

                          <p>{item.message}</p>

                          {item.account_username && (
                            <span className="notification-username">
                              @{item.account_username}
                            </span>
                          )}

                          {/* Risk and Date */}
                          <div className="notification-meta">
                            <span
                              className={`notification-risk ${style.className}`}
                            >
                              {style.label}
                            </span>

                            <span>
                              {formatDate(item.created_at)}
                            </span>
                          </div>
                        </div>

                        {/* Actions */}
                        <div className="notification-actions">
                          {!item.is_read && (
                            <button
                              type="button"
                              title="Mark as read"
                              onClick={() => handleMarkRead(item.id)}
                            >
                              <Check size={16} />
                            </button>
                          )}

                          <button
                            type="button"
                            title="Delete notification"
                            onClick={() => handleDelete(item.id)}
                          >
                            <Trash2 size={16} />
                          </button>
                        </div>
                      </div>
                    )
                  })
                )}
              </div>
            </div>
          )}
        </div>

        <div
          className="top-avatar"
          title={user?.full_name || user?.name || 'Profile'}
          onClick={() => onNavigate && onNavigate('settings')}
        >
          {initials}
        </div>
      </div>
    </header>
  )
}