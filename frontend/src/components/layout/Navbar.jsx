



import { Menu, LogOut } from 'lucide-react'
import { useAuth } from '../../context/AuthContext'
import NotificationBell from './NotificationBell'

export default function Navbar({ title, subtitle, onMenuClick }) {
  const { logout, user } = useAuth()

  // Dashboard par "Welcome back, <first name>!" dikhao
  let dynamicTitle = title

  if (title === 'Dashboard' || title.toLowerCase().includes('welcome back')) {
    const firstName = user?.full_name ? user.full_name.split(' ')[0] : 'Analyst'
    dynamicTitle = `Welcome back, ${firstName}!`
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
          <h1>{dynamicTitle}</h1>
          <p>{subtitle}</p>
        </div>
      </div>

      <div className="topbar-actions">
        <NotificationBell />

        <button
          type="button"
          className="logout-btn"
          onClick={logout}
          title="Logout"
          aria-label="Logout"
        >
          <LogOut size={17} />
          <span>Logout</span>
        </button>
      </div>
    </header>
  )
}