import { useEffect, useState } from 'react'
import { DataProvider, FullPageLoader } from './context/DataContext'
import { AuthProvider, useAuth } from './context/AuthContext'
import { LanguageProvider, useLang } from './i18n/LanguageContext'
import { ToastProvider } from './components/Toast'
import { ConfirmProvider } from './components/ConfirmationDialog'
import SettingsSheet from './components/SettingsSheet'
import Sidebar from './components/Sidebar'
import Dashboard from './pages/Dashboard'
import Labour from './pages/Labour'
import Attendance from './pages/Attendance'
import HisabKitab from './pages/HisabKitab'
import Reports from './pages/Reports'
import Profile from './pages/Profile'
import AuthPage, { ForgotPassword, ResetPassword } from './pages/AuthPage'
import LandingPage from './pages/LandingPage'
import AdminDashboard from './pages/AdminDashboard'
import { useHashRoute } from './hooks/useHashRoute'

const PAGES = {
  dashboard: Dashboard,
  labour: Labour,
  attendance: Attendance,
  hisab: HisabKitab,
  reports: Reports,
  profile: Profile,
}

function Shell() {
  const [route, navigate] = useHashRoute()
  const [settingsOpen, setSettingsOpen] = useState(false)
  const Page = PAGES[route.page] || Dashboard
  const openSettings = () => setSettingsOpen(true)

  return (
    <div className="min-h-screen bg-slate-100/70 sm:py-6 flex items-center justify-center lg:block lg:bg-[#f1f5f9] lg:py-0 print:block print:bg-white print:py-0">
      {/* Laptop / desktop: fixed left menu (hidden on phones, which keep their own screens) */}
      <Sidebar current={route.page} onNavigate={navigate} onOpenSettings={openSettings} />
      <div className="w-full lg:pl-72 print:pl-0">
        {/* key gives each section / labourer a fresh page state */}
        <Page
          key={`${route.page}/${route.id || ''}`}
          route={route}
          navigate={navigate}
          onOpenSettings={openSettings}
        />
      </div>
      <SettingsSheet open={settingsOpen} onClose={() => setSettingsOpen(false)} />
    </div>
  )
}

const PUBLIC_PAGES = ['login', 'register', 'forgot-password', 'reset-password']

/** Pages for visitors who are not logged in: #/ (landing), #/login, #/register, #/forgot-password, #/reset-password?token=… */
function PublicPages() {
  const read = () => {
    const path = window.location.hash.replace(/^#\/?/, '').split('?')[0]
    return PUBLIC_PAGES.includes(path) ? path : 'home'
  }
  const [page, setPage] = useState(read)

  useEffect(() => {
    const onChange = () => {
      setPage(read())
      window.scrollTo(0, 0)
    }
    window.addEventListener('hashchange', onChange)
    return () => window.removeEventListener('hashchange', onChange)
  }, [])

  const goTo = (next) => {
    window.location.hash = next === 'home' ? '#/' : `#/${next}`
  }

  if (page === 'home') return <LandingPage goTo={goTo} />
  if (page === 'forgot-password') return <ForgotPassword goTo={goTo} />
  if (page === 'reset-password') {
    const token = new URLSearchParams(window.location.hash.split('?')[1] || '').get('token') || ''
    return <ResetPassword token={token} goTo={goTo} />
  }
  return <AuthPage key={page} mode={page} goTo={goTo} />
}

/**
 * Protected routes by role:
 *   not logged in -> Landing page, Login / Register
 *   admin         -> Admin dashboard (contractor list)
 *   contractor    -> the labour register (their own data only)
 */
function RoleRouter() {
  const { user, checking } = useAuth()
  if (checking) return <FullPageLoader />
  if (!user) return <PublicPages />
  if (user.role === 'admin') return <AdminDashboard />
  return (
    <DataProvider key={user.id}>
      <Shell />
    </DataProvider>
  )
}

export default function App() {
  return (
    <LanguageProvider>
      <AuthProvider>
        <ToastProvider>
          <ConfirmProvider>
            <RoleRouter />
          </ConfirmProvider>
        </ToastProvider>
      </AuthProvider>
    </LanguageProvider>
  )
}
