
import {
  ShieldCheck,
  LayoutDashboard,
  Users,
  Bot,
  Heart,
  Network,
  FileText,
  Settings,
  X,
} from 'lucide-react'

export const MENU = [
  {
    key: 'dashboard',
    name: 'Dashboard',
    icon: LayoutDashboard,
    title: 'Welcome back, Analyst!',
    sub: 'Monitor social media accounts for fake activity and suspicious behavior.',
  },
  {
    key: 'account',
    name: 'Account Analysis',
    icon: Users,
    title: 'Account Analysis',
    sub: 'Analyze social media accounts using trained machine learning models.',
  },
  {
    key: 'bot',
    name: 'Bot Detection',
    icon: Bot,
    title: 'Bot Detection',
    sub: 'Identify automated and suspicious accounts.',
  },
  {
    key: 'engagement',
    name: 'Fake Engagement',
    icon: Heart,
    title: 'Fake Engagement',
    sub: 'Explore suspicious engagement patterns.',
  },
  {
    key: 'network',
    name: 'Network Analysis',
    icon: Network,
    title: 'Network Analysis',
    sub: 'Explore account connections and behavior.',
  },
  {
    key: 'reports',
    name: 'Reports',
    icon: FileText,
    title: 'Reports',
    sub: 'View account analysis reports.',
  },
  {
    key: 'settings',
    name: 'Settings',
    icon: Settings,
    title: 'Settings',
    sub: 'Manage your profile and preferences.',
  },
]

export default function Sidebar({ active, onNavigate, open, onClose }) {
  return (
    <aside className={`sidebar ${open ? 'sidebar-open' : ''}`}>
      <div className="brand">
        <div className="brand-icon">
          <ShieldCheck size={22} />
        </div>

        <div>
          <h2>InfluenceGuard AI</h2>
          <span>Detect • Analyze • Protect</span>
        </div>

        <button className="mobile-close" onClick={onClose}>
          <X size={20} />
        </button>
      </div>

      <nav className="side-menu">
        {MENU.map((item) => {
          const Icon = item.icon

          return (
            <button
              key={item.key}
              className={`menu-item ${active === item.key ? 'active' : ''}`}
              onClick={() => {
                onNavigate(item.key)
                onClose?.()
              }}
            >
              <Icon size={17} />
              <span>{item.name}</span>
            </button>
          )
        })}
      </nav>

      <div className="sidebar-user">
        <div className="user-avatar">AS</div>
        <div>
          <strong>Akanksha Shirsath</strong>
          <span>Analyst</span>
        </div>
      </div>
    </aside>
  )
}
