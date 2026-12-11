
import { useState, useEffect } from 'react'
import { ResultsProvider } from './context/ResultsContext'
import { AuthProvider } from './context/AuthContext'
import MainLayout from './components/layout/MainLayout'

import Dashboard from './pages/Dashboard'
import AccountAnalysis from './pages/AccountAnalysis'
import BotDetection from './pages/BotDetection'
import FakeEngagement from './pages/FakeEngagement'
import NetworkAnalysis from './pages/NetworkAnalysis'
import Reports from './pages/Reports'
import Settings from './pages/Settings'
import Notifications from './pages/Notifications'

import Login from './pages/Login'
import Signup from './pages/Signup'
import ForgotPassword from './pages/ForgotPassword'
import ResetPassword from './pages/ResetPassword'

import './styles/theme.css'
import './styles/layout.css'

const PAGES = {
  dashboard: Dashboard, account: AccountAnalysis, bot: BotDetection,
  engagement: FakeEngagement, network: NetworkAnalysis, reports: Reports, notifications: Notifications, settings: Settings,
}

const AUTH_PAGES = {
  login: Login, signup: Signup, 'forgot-password': ForgotPassword, 'reset-password': ResetPassword,
}

const getCurrentRoute = () => {
  const hash = window.location.hash.replace(/^#\/?/, '')
  const route = hash.split('?')[0]
  const token = localStorage.getItem('token')

  if (PAGES[route] && !token) return { type: 'auth', page: 'login' }
  if (AUTH_PAGES[route] && token && (route === 'login' || route === 'signup')) return { type: 'app', page: 'dashboard' }
  if (AUTH_PAGES[route]) return { type: 'auth', page: route }
  if (PAGES[route]) return { type: 'app', page: route }

  return token ? { type: 'app', page: 'dashboard' } : { type: 'auth', page: 'login' }
}

function Shell() {
  const [route, setRoute] = useState(getCurrentRoute)

  useEffect(() => {
    const handleHashChange = () => setRoute(getCurrentRoute())
    window.addEventListener('hashchange', handleHashChange)
    return () => window.removeEventListener('hashchange', handleHashChange)
  }, [])

  const navigate = (page) => { window.location.hash = `/${page}` }

  if (route.type === 'auth') {
    const AuthPage = AUTH_PAGES[route.page]
    return <AuthPage />
  }

  const Page = PAGES[route.page] || Dashboard
  return (
    <MainLayout active={route.page} onNavigate={navigate}>
      <Page onNavigate={navigate} />
    </MainLayout>
  )
}

export default function App() {
  return (
    <AuthProvider>
      <ResultsProvider>
        <Shell />
      </ResultsProvider>
    </AuthProvider>
  )
}




// import { useState, useEffect } from 'react'
// import { AuthProvider, useAuth } from './context/AuthContext'

// import Dashboard from './pages/Dashboard'
// import AccountAnalysis from './pages/AccountAnalysis'
// import BotDetection from './pages/BotDetection'
// import FakeEngagement from './pages/FakeEngagement'
// import NetworkAnalysis from './pages/NetworkAnalysis' // NEW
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
//   network: NetworkAnalysis, // NEW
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