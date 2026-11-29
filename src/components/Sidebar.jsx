import { LogOut, Settings } from 'lucide-react'
import { WorkerLogo } from './Illustrations'
import { useAuth } from '../context/AuthContext'
import { useConfirm } from './ConfirmationDialog'
import { NAV_ITEMS } from './navItems'
import { useLang } from '../i18n/LanguageContext'
import { LanguageSwitch } from './Header'
import { Avatar } from './ui'

/** compact = phone top bar: smaller icon, no subtitle, name may wrap to 2 lines instead of being cut off */
export function Brand({ compact = false }) {
  const { t } = useLang()
  return (
    <div className={`flex min-w-0 items-center ${compact ? 'gap-2' : 'gap-3'}`}>
      <WorkerLogo className={`shrink-0 ${compact ? 'size-9 max-[350px]:hidden' : 'size-11'}`} />
      {compact ? (
        <p className="line-clamp-2 min-w-0 text-[16px] font-extrabold leading-tight text-green-700">{t('app.name')}</p>
      ) : (
        <div className="min-w-0 leading-tight">
          <p className="truncate text-lg font-extrabold text-green-700">{t('app.name')}</p>
          <p className="truncate text-xs text-slate-500">{t('app.subtitle')}</p>
        </div>
      )}
    </div>
  )
}

/**
 * Left navigation for laptop / desktop screens (lg and up).
 * Phones keep their own screens and never see this.
 */
export default function Sidebar({ current, onNavigate, onOpenSettings }) {
  const { t } = useLang()
  const { user, logout } = useAuth()
  const confirm = useConfirm()

  const confirmLogout = async () => {
    const ok = await confirm({ title: t('auth.logout'), message: t('auth.logoutMsg'), confirmText: t('auth.logout'), danger: true })
    if (ok) logout()
  }

  return (
    <aside className="fixed inset-y-0 left-0 z-30 hidden w-72 flex-col border-r border-slate-200 bg-white px-5 py-6 lg:flex print:hidden">
      <button type="button" onClick={() => onNavigate('/dashboard')} className="px-2 text-left">
        <Brand />
      </button>

      <nav className="mt-9 flex flex-col gap-1.5">
        {NAV_ITEMS.map(({ page, key, icon: Icon }) => {
          const active = current === page
          return (
            <button
              key={page}
              type="button"
              onClick={() => onNavigate(`/${page}`)}
              aria-current={active ? 'page' : undefined}
              className={`flex h-12 items-center gap-3.5 rounded-xl px-4 text-[16px] font-semibold transition-colors ${
                active ? 'bg-green-50 text-green-700' : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
              }`}
            >
              <Icon className="size-5.5" strokeWidth={active ? 2.4 : 2} />
              {t(key)}
            </button>
          )
        })}
        {/* Settings opens a sheet, so it is never the "current" page */}
        <button
          type="button"
          onClick={onOpenSettings}
          className="flex h-12 items-center gap-3.5 rounded-xl px-4 text-[16px] font-semibold text-slate-600 transition-colors hover:bg-slate-50 hover:text-slate-900"
        >
          <Settings className="size-5.5" strokeWidth={2} />
          {t('set.title')}
        </button>
      </nav>

      <div className="mt-auto space-y-3">
        <LanguageSwitch />

        <div className="flex items-center gap-2 border-t border-slate-200 pt-4">
          <button
            type="button"
            onClick={() => onNavigate('/profile')}
            className={`flex min-w-0 flex-1 items-center gap-3 rounded-xl p-1.5 text-left transition-colors hover:bg-slate-50 ${current === 'profile' ? 'bg-green-50' : ''}`}
            title={t('dash.profile')}
          >
            <Avatar name={user.name || '?'} className="size-10" />
            <div className="min-w-0 leading-tight">
              <p className="truncate text-sm font-bold text-slate-900">{user.name}</p>
              <p className="truncate text-xs text-slate-500">{t('auth.roleContractor')}</p>
            </div>
          </button>
          <button
            type="button"
            onClick={confirmLogout}
            className="grid size-10 shrink-0 place-items-center rounded-xl text-red-600 hover:bg-red-50"
            aria-label={t('auth.logout')}
            title={t('auth.logout')}
          >
            <LogOut className="size-5" />
          </button>
        </div>
      </div>
    </aside>
  )
}
