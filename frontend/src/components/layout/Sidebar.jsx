




// import { LayoutDashboard, Users, Bot, Heart, Network, FileText, Settings, X, LogOut } from 'lucide-react'
// import InstagramLogo from '../common/InstagramLogo'
// import { useResults } from '../../context/ResultsContext'
// import { useAuth } from '../../context/AuthContext'

// export const MENU = [
//   { key: 'dashboard', name: 'Dashboard', icon: LayoutDashboard, title: 'Welcome back, Analyst!', sub: 'Monitor social media accounts for fake activity and suspicious behavior.' },
//   { key: 'account', name: 'Account Analysis', icon: Users, title: 'Account Analysis', sub: 'Analyze any social media account in detail.' },
//   { key: 'bot', name: 'Bot Detection', icon: Bot, title: 'Bot Detection', sub: 'Identify and flag bot accounts and automated behavior.' },
//   { key: 'engagement', name: 'Fake Engagement', icon: Heart, title: 'Fake Engagement', sub: 'Detect fake likes, comments and engagement patterns.' },
//   { key: 'network', name: 'Network Analysis', icon: Network, title: 'Network Analysis', sub: 'Explore account connections and network behavior.' },
//   { key: 'reports', name: 'Reports', icon: FileText, title: 'Reports', sub: 'View detailed reports and export data.' },
//   { key: 'settings', name: 'Settings', icon: Settings, title: 'Settings & Profile', sub: 'Manage your profile and API connection.' },
// ]

// const initials = (name = '') => name.split(' ').filter(Boolean).slice(0, 2).map((w) => w[0].toUpperCase()).join('')

// export default function Sidebar({ active, onNavigate, open, onClose }) {
//   const { profile: base } = useResults()
//   const { user, logout } = useAuth() // real login from your AuthContext
//   const profile = { name: user?.name || user?.username || base.name, role: user?.role || base.role || 'User' }
//   return (
//     <aside className={`sidebar ${open ? 'sidebar-open' : ''}`}>
//       <div className="brand">
//         <div className="brand-icon"><InstagramLogo size={30} /></div>
//         <h2>InfluenceGuard AI</h2>
//         <button className="mobile-close" onClick={onClose}><X size={20} /></button>
//       </div>

//       <nav className="side-menu">
//         {MENU.map((item) => {
//           const Icon = item.icon
//           return (
//             <button key={item.key} className={`menu-item ${active === item.key ? 'active' : ''}`} onClick={() => onNavigate(item.key)}>
//               <Icon size={17} />
//               <span>{item.name}</span>
//             </button>
//           )
//         })}
//       </nav>

//       <div className="sidebar-user">
//         <div className="user-avatar">{initials(profile.name)}</div>
//         <div>
//           <strong>{profile.name}</strong>
//           <span>{profile.role}</span>
//         </div>
//         <button className="logout-btn" onClick={logout} title="Logout"><LogOut size={16} /></button>
//       </div>
//     </aside>
//   )
// }



import { LayoutDashboard, Users, Bot, Heart, Network, FileText, Settings, X, LogOut } from 'lucide-react'
import InstagramLogo from '../common/InstagramLogo'
import { useResults } from '../../context/ResultsContext'
import { useAuth } from '../../context/AuthContext'

export const MENU = [
  { key: 'dashboard', name: 'Dashboard', icon: LayoutDashboard, title: 'Welcome back, Analyst!', sub: 'Monitor social media accounts for fake activity and suspicious behavior.' },
  { key: 'account', name: 'Account Analysis', icon: Users, title: 'Account Analysis', sub: 'Analyze any social media account in detail.' },
  { key: 'bot', name: 'Bot Detection', icon: Bot, title: 'Bot Detection', sub: 'Identify and flag bot accounts and automated behavior.' },
  { key: 'engagement', name: 'Fake Engagement', icon: Heart, title: 'Fake Engagement', sub: 'Detect fake likes, comments and engagement patterns.' },
  { key: 'network', name: 'Network Analysis', icon: Network, title: 'Network Analysis', sub: 'Explore account connections and network behavior.' },
  { key: 'reports', name: 'Reports', icon: FileText, title: 'Reports', sub: 'View detailed reports and export data.' },
  { key: 'settings', name: 'Settings', icon: Settings, title: 'Settings & Profile', sub: 'Manage your profile and API connection.' },
]

const initials = (name = '') => name.split(' ').filter(Boolean).slice(0, 2).map((w) => w[0].toUpperCase()).join('')

export default function Sidebar({ active, onNavigate, open, onClose }) {
  const { profile: base } = useResults()
  const { user, logout } = useAuth() // real login from your AuthContext
  const profile = { name: user?.full_name || user?.name || user?.username || base.name, role: user?.role || base.role || 'User' }
  return (
    <aside className={`sidebar ${open ? 'sidebar-open' : ''}`}>
      <div className="brand">
        <div className="brand-icon"><InstagramLogo size={30} /></div>
        <h2>InfluenceGuard AI</h2>
        <button className="mobile-close" onClick={onClose}><X size={20} /></button>
      </div>

      <nav className="side-menu">
        {MENU.map((item) => {
          const Icon = item.icon
          return (
            <button key={item.key} className={`menu-item ${active === item.key ? 'active' : ''}`} onClick={() => onNavigate(item.key)}>
              <Icon size={17} />
              <span>{item.name}</span>
            </button>
          )
        })}
      </nav>

      <div className="sidebar-user">
        <div className="user-avatar">{initials(profile.name)}</div>
        <div>
          <strong>{profile.name}</strong>
          <span>{profile.role}</span>
        </div>
        <button className="logout-btn" onClick={logout} title="Logout"><LogOut size={16} /></button>
      </div>
    </aside>
  )
}