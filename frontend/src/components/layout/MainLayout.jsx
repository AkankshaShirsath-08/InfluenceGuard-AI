



// import { useState } from 'react'
// import Sidebar, { MENU } from './Sidebar'
// import Navbar from './Navbar'
// import { useAuth } from '../../context/AuthContext'

// export default function MainLayout({ active, onNavigate, children }) {
//   const [open, setOpen] = useState(false)
//   const { user } = useAuth()
//   const base = MENU.find((m) => m.key === active) || MENU[0]
//   const first = (user?.name || user?.username || '').trim().split(' ')[0]
//   const current = active === 'dashboard'
//     ? { ...base, title: `Hello${first ? ', ' + first : ''}! 👋`, sub: "Here's what's happening with your analysis today." }
//     : base

//   return (
//     <div className="app-shell">
//       <Sidebar active={active} onNavigate={(k) => { onNavigate(k); setOpen(false) }} open={open} onClose={() => setOpen(false)} />
//       {open && <div className="backdrop" onClick={() => setOpen(false)} />}
//       <main className="main-area">
//         <Navbar title={current.title} subtitle={current.sub} onMenuClick={() => setOpen(true)} onNavigate={onNavigate} />
//         <div className="dashboard-content">
//           {children}
//           <footer className="footer-note">
//             © 2026 InfluenceGuard AI. All rights reserved.
//             <span>Powered by AI Detection</span>
//           </footer>
//         </div>
//       </main>
//     </div>
//   )
// }



import { useState } from 'react'
import Sidebar, { MENU } from './Sidebar'
import Navbar from './Navbar'
import { useAuth } from '../../context/AuthContext'

export default function MainLayout({ active, onNavigate, children }) {
  const [open, setOpen] = useState(false)
  const { user } = useAuth()
  const base = MENU.find((m) => m.key === active) || MENU[0]
  const first = (user?.full_name || user?.name || user?.username || '').trim().split(' ')[0]
  const current = active === 'dashboard'
    ? { ...base, title: `Hello${first ? ', ' + first : ''}! 👋`, sub: "Here's what's happening with your analysis today." }
    : base

  return (
    <div className="app-shell">
      <Sidebar active={active} onNavigate={(k) => { onNavigate(k); setOpen(false) }} open={open} onClose={() => setOpen(false)} />
      {open && <div className="backdrop" onClick={() => setOpen(false)} />}
      <main className="main-area">
        <Navbar title={current.title} subtitle={current.sub} onMenuClick={() => setOpen(true)} onNavigate={onNavigate} />
        <div className="dashboard-content">
          {children}
          <footer className="footer-note">
            © 2026 InfluenceGuard AI. All rights reserved.
            <span>Powered by AI Detection</span>
          </footer>
        </div>
      </main>
    </div>
  )
}