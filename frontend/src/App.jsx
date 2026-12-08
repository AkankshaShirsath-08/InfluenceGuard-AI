

// // import { useState, useEffect } from 'react'
// // import { AuthProvider, useAuth } from './context/AuthContext'

// // import Dashboard from './pages/Dashboard'
// // import AccountAnalysis from './pages/AccountAnalysis'
// // import BotDetection from './pages/BotDetection'
// // import FakeEngagement from './pages/FakeEngagement'
// // import Reports from './pages/Reports'

// // import Login from './pages/Login'
// // import Signup from './pages/Signup'
// // import ForgotPassword from './pages/ForgotPassword'
// // import ResetPassword from './pages/ResetPassword'

// // import MainLayout from './components/layout/MainLayout'

// // import './styles/theme.css'
// // import './styles/layout.css'

// // const PAGES = {
// //   dashboard: Dashboard,
// //   account: AccountAnalysis,
// //   bot: BotDetection,
// //   engagement: FakeEngagement,
// //   'fake-engagement': FakeEngagement,
// //   reports: Reports,
// // }

// // const PUBLIC_PAGES = {
// //   login: Login,
// //   signup: Signup,
// //   'forgot-password': ForgotPassword,
// //   'reset-password': ResetPassword,
// // }

// // const getRoute = () =>
// //   window.location.hash.replace(/^#\/?/, '').split('?')[0]

// // function AppContent() {
// //   const { user } = useAuth()
// //   const [route, setRoute] = useState(getRoute())

// //   useEffect(() => {
// //     const handleRoute = () => setRoute(getRoute())
// //     window.addEventListener('hashchange', handleRoute)
// //     return () => window.removeEventListener('hashchange', handleRoute)
// //   }, [])

// //   // Redirects
// //   useEffect(() => {
// //     if (!user && !PUBLIC_PAGES[route]) {
// //       window.location.hash = '/login'
// //     } else if (user && (PUBLIC_PAGES[route] || !route)) {
// //       window.location.hash = '/dashboard'
// //     }
// //   }, [user, route])

// //   const navigate = (r) => {
// //     window.location.hash = `/${r}`
// //   }

// //   // Logged out: show public pages only
// //   if (!user) {
// //     const PublicPage = PUBLIC_PAGES[route] || Login
// //     return <PublicPage />
// //   }

// //   // Logged in: show app pages
// //   const page = PAGES[route] ? route : 'dashboard'
// //   const PageComponent = PAGES[page]

// //   return (
// //     <MainLayout active={page} onNavigate={navigate}>
// //       <PageComponent onNavigate={navigate} />
// //     </MainLayout>
// //   )
// // }

// // export default function App() {
// //   return (
// //     <AuthProvider>
// //       <AppContent />
// //     </AuthProvider>
// //   )
// // }



// import { useState, useEffect } from 'react'
// import { AuthProvider, useAuth } from './context/AuthContext'

// import Dashboard from './pages/Dashboard'
// import AccountAnalysis from './pages/AccountAnalysis'
// import BotDetection from './pages/BotDetection'
// import FakeEngagement from './pages/FakeEngagement'
// import Reports from './pages/Reports'
// import Settings from './pages/Settings'

// import Login from './pages/Login'
// import Signup from './pages/Signup'
// import ForgotPassword from './pages/ForgotPassword'
// import ResetPassword from './pages/ResetPassword'

// import MainLayout from './components/layout/MainLayout'

// import './styles/theme.css'
// import './styles/layout.css'

// // Pages visible only after login
// const PAGES = {
//   dashboard: Dashboard,
//   account: AccountAnalysis,
//   bot: BotDetection,
//   engagement: FakeEngagement,
//   'fake-engagement': FakeEngagement,
//   reports: Reports,
//   settings: Settings,
// }

// // Pages visible before login
// const PUBLIC_PAGES = {
//   login: Login,
//   signup: Signup,
//   'forgot-password': ForgotPassword,
//   'reset-password': ResetPassword,
// }

// const getRoute = () =>
//   window.location.hash.replace(/^#\/?/, '').split('?')[0]

// function AppContent() {
//   const { user } = useAuth()
//   const [route, setRoute] = useState(getRoute())

//   useEffect(() => {
//     const handleRoute = () => setRoute(getRoute())
//     window.addEventListener('hashchange', handleRoute)
//     return () => window.removeEventListener('hashchange', handleRoute)
//   }, [])

//   // Redirects
//   useEffect(() => {
//     if (!user && !PUBLIC_PAGES[route]) {
//       window.location.hash = '/login'
//     } else if (user && (PUBLIC_PAGES[route] || !route)) {
//       window.location.hash = '/dashboard'
//     }
//   }, [user, route])

//   const navigate = (r) => {
//     window.location.hash = `/${r}`
//   }

//   // Logged out: public pages only
//   if (!user) {
//     const PublicPage = PUBLIC_PAGES[route] || Login
//     return <PublicPage />
//   }

//   // Logged in: app pages
//   const page = PAGES[route] ? route : 'dashboard'
//   const PageComponent = PAGES[page]

//   return (
//     <MainLayout active={page} onNavigate={navigate}>
//       <PageComponent onNavigate={navigate} />
//     </MainLayout>
//   )
// }

// export default function App() {
//   return (
//     <AuthProvider>
//       <AppContent />
//     </AuthProvider>
//   )
// }






import { useState, useEffect } from 'react'
import { AuthProvider, useAuth } from './context/AuthContext'

import Dashboard from './pages/Dashboard'
import AccountAnalysis from './pages/AccountAnalysis'
import BotDetection from './pages/BotDetection'
import FakeEngagement from './pages/FakeEngagement'
import NetworkAnalysis from './pages/NetworkAnalysis' // NEW
import Reports from './pages/Reports'
import Settings from './pages/Settings'

import Login from './pages/Login'
import Signup from './pages/Signup'
import ForgotPassword from './pages/ForgotPassword'
import ResetPassword from './pages/ResetPassword'

import MainLayout from './components/layout/MainLayout'

import './styles/theme.css'
import './styles/layout.css'

// Pages visible only after login
const PAGES = {
  dashboard: Dashboard,
  account: AccountAnalysis,
  bot: BotDetection,
  engagement: FakeEngagement,
  'fake-engagement': FakeEngagement,
  network: NetworkAnalysis, // NEW
  reports: Reports,
  settings: Settings,
}

// Pages visible before login
const PUBLIC_PAGES = {
  login: Login,
  signup: Signup,
  'forgot-password': ForgotPassword,
  'reset-password': ResetPassword,
}

const getRoute = () =>
  window.location.hash.replace(/^#\/?/, '').split('?')[0]

function AppContent() {
  const { user } = useAuth()
  const [route, setRoute] = useState(getRoute())

  useEffect(() => {
    const handleRoute = () => setRoute(getRoute())
    window.addEventListener('hashchange', handleRoute)
    return () => window.removeEventListener('hashchange', handleRoute)
  }, [])

  // Redirects
  useEffect(() => {
    if (!user && !PUBLIC_PAGES[route]) {
      window.location.hash = '/login'
    } else if (user && (PUBLIC_PAGES[route] || !route)) {
      window.location.hash = '/dashboard'
    }
  }, [user, route])

  const navigate = (r) => {
    window.location.hash = `/${r}`
  }

  // Logged out: public pages only
  if (!user) {
    const PublicPage = PUBLIC_PAGES[route] || Login
    return <PublicPage />
  }

  // Logged in: app pages
  const page = PAGES[route] ? route : 'dashboard'
  const PageComponent = PAGES[page]

  return (
    <MainLayout active={page} onNavigate={navigate}>
      <PageComponent onNavigate={navigate} />
    </MainLayout>
  )
}

export default function App() {
  return (
    <AuthProvider>
      <AppContent />
    </AuthProvider>
  )
}