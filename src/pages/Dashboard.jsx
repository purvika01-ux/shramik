import { useMemo } from 'react'
import { Users, CheckCircle2, IndianRupee, Clock, CalendarDays, Calculator, FileText, Settings, LogOut, ChevronRight, UserRound } from 'lucide-react'
import MobileStatusBar from '../components/MobileStatusBar'
import { useData } from '../context/DataContext'
import { useAuth } from '../context/AuthContext'
import { useConfirm } from '../components/ConfirmationDialog'
import { useLang } from '../i18n/LanguageContext'
import { LANGUAGES } from '../i18n/translations'
import { dayStats, totalPending } from '../utils/calculations'
import { formatINR } from '../utils/currency'
import { todayISO } from '../utils/dateUtils'

/**
 * Contractor Dashboard - Matching Screen 4 with language switcher on the header,
 * increased sizes, shifted downward layout, and bottom-aligned logout button.
 */
export default function Dashboard({ navigate, onOpenSettings }) {
  const { data, summaries } = useData()
  const { user, logout } = useAuth()
  const { t, lang, setLang } = useLang()
  const confirm = useConfirm()
  const today = todayISO()

  const confirmLogout = async () => {
    const ok = await confirm({ title: t('auth.logout'), message: t('auth.logoutMsg'), confirmText: t('auth.logout'), danger: true })
    if (ok) logout()
  }

  const activeCount = useMemo(() => data.labourers.filter((l) => l.status === 'active').length, [data.labourers])
  const stats = dayStats(data, today)
  const pending = totalPending(summaries)

  const STATS = [
    { label: t('dash.labourers') || 'Labourers', value: activeCount, icon: Users, bg: 'bg-[#e8f7ee]', iconColor: 'text-[#16a34a]', page: '/labour' },
    { label: t('dash.present') || 'Present', value: stats.present, icon: CheckCircle2, bg: 'bg-[#e8f7ee]', iconColor: 'text-[#16a34a]', page: '/attendance' },
    { label: t('dash.todayWages') || "Today's Wages", value: formatINR(stats.wages), icon: IndianRupee, bg: 'bg-[#fff4e8]', iconColor: 'text-[#ea580c]', page: '/attendance' },
    { label: t('dash.pendingShort') || 'Pending', value: pending > 0 ? formatINR(pending) : '0', icon: Clock, bg: 'bg-[#fee2e2]', iconColor: 'text-[#ef4444]', page: '/hisab' },
  ]

  const ACTION_CARDS = [
    {
      page: 'labour',
      label: t('dash.labourMgmt') || 'Labour Management',
      icon: Users,
      iconBg: 'bg-[#e8f7ee]',
      iconColor: 'text-[#16a34a]',
    },
    {
      page: 'attendance',
      label: t('nav.attendance') || 'Attendance',
      icon: CalendarDays,
      iconBg: 'bg-[#e0f2fe]',
      iconColor: 'text-[#0284c7]',
    },
    {
      page: 'hisab',
      label: t('nav.hisab') || 'Hisab-Kitab',
      icon: Calculator,
      iconBg: 'bg-[#ffedd5]',
      iconColor: 'text-[#ea580c]',
    },
    {
      page: 'reports',
      label: t('nav.reports') || 'Reports',
      icon: FileText,
      iconBg: 'bg-[#f3e8ff]',
      iconColor: 'text-[#9333ea]',
    },
  ]

  return (
    <div className="mx-auto flex min-h-[100svh] w-full max-w-md flex-col justify-between bg-[#f8faf9] text-slate-900 shadow-xl sm:my-4 sm:min-h-[844px] sm:rounded-[36px] sm:border sm:border-slate-200 overflow-hidden relative pb-8">
      <div>
        {/* Top Green Section with increased padding and font sizes */}
        <div className="bg-[#16a34a] px-4 pb-20 pt-1 text-white">
          {/* Status Bar Space */}
          <MobileStatusBar light className="-mx-4" />

          <div className="mt-2 flex items-center justify-between">
            <div className="min-w-0 pr-2">
              <p className="text-[17px] font-semibold text-green-100 leading-tight">{t('dash.helloShort')}</p>
              <h1 className="text-[26px] font-black tracking-tight leading-tight truncate">
                {user?.name || t('auth.roleContractor')}
              </h1>
            </div>

            <div className="flex items-center gap-2.5 shrink-0">
              {/* Language Switch: EN | हि | ਪੰ placed on the left hand side of profile icon */}
              <div className="flex rounded-full bg-black/20 p-1 border border-white/20 backdrop-blur-xs" role="radiogroup" aria-label={t('set.language')}>
                {LANGUAGES.map((l) => {
                  const active = lang === l.code
                  return (
                    <button
                      key={l.code}
                      type="button"
                      onClick={() => setLang(l.code)}
                      title={l.label}
                      className={`h-8 min-w-8.5 rounded-full px-2 text-[15px] font-bold transition active:scale-95 ${
                        active
                          ? 'bg-white text-[#16a34a] shadow-xs'
                          : 'text-white/85 hover:text-white hover:bg-white/10'
                      }`}
                    >
                      {l.short}
                    </button>
                  )
                })}
              </div>

              {/* Profile Icon Button */}
              <button
                type="button"
                onClick={() => navigate('/profile')}
                className="flex size-11 items-center justify-center rounded-full border-2 border-white/85 bg-white/10 text-white shadow-sm transition active:scale-95 hover:bg-white/20"
                aria-label={t('dash.profile')}
              >
                <UserRound className="size-6 text-white" />
              </button>
            </div>
          </div>
        </div>

        <div className="px-4">
          {/* Summary Stat Card shifted downward with larger touch items */}
          <div className="-mt-8 grid grid-cols-4 rounded-2xl border border-slate-100 bg-white p-3.5 shadow-lg shadow-slate-200/80">
            {STATS.map(({ label, value, icon: Icon, bg, iconColor, page }) => (
              <button
                key={label}
                type="button"
                onClick={() => navigate(page)}
                className="flex flex-col items-center text-center transition active:scale-95 py-1"
              >
                <div className={`flex size-11 items-center justify-center rounded-full ${bg} ${iconColor}`}>
                  <Icon className="size-5.5" strokeWidth={2.4} />
                </div>
                <span className="mt-2 text-[16px] font-black text-slate-900 truncate max-w-full">
                  {value}
                </span>
                <span className="text-[13px] font-bold text-slate-500 leading-tight">
                  {label}
                </span>
              </button>
            ))}
          </div>

          {/* 2x2 Action Tiles with increased size and larger typography */}
          <div className="mt-6 grid grid-cols-2 gap-4">
            {ACTION_CARDS.map(({ page, label, icon: Icon, iconBg, iconColor }) => (
              <button
                key={page}
                type="button"
                onClick={() => navigate(`/${page}`)}
                className="flex min-h-[138px] flex-col justify-between rounded-2xl border border-slate-100 bg-white p-5 text-left shadow-sm shadow-slate-100 transition active:scale-[0.98] hover:shadow-md"
              >
                <div className="flex items-center justify-between w-full">
                  <div className={`flex size-13 items-center justify-center rounded-2xl ${iconBg} ${iconColor}`}>
                    <Icon className="size-7" strokeWidth={2.2} />
                  </div>
                </div>
                <div className="mt-4 flex items-center justify-between">
                  <span className="text-[17px] font-extrabold text-slate-900 leading-snug">
                    {label}
                  </span>
                  <ChevronRight className="size-5.5 text-slate-400 shrink-0 ml-1" />
                </div>
              </button>
            ))}
          </div>

          {/* Settings Row with increased height and font size */}
          <button
            type="button"
            onClick={onOpenSettings}
            className="mt-4 flex h-16 w-full items-center justify-between rounded-2xl border border-slate-100 bg-white px-5 text-left shadow-sm shadow-slate-100 transition active:scale-[0.98] hover:bg-slate-50"
          >
            <div className="flex items-center gap-3.5">
              <Settings className="size-6 text-slate-700" />
              <span className="text-[17px] font-extrabold text-slate-900">
                {t('set.title') || 'Settings'}
              </span>
            </div>
            <ChevronRight className="size-5.5 text-slate-400" />
          </button>
        </div>
      </div>

      {/* Logout Button positioned comfortably at the bottom */}
      <div className="px-4 pt-6">
        <button
          type="button"
          onClick={confirmLogout}
          className="flex h-13.5 w-full items-center justify-center gap-2 rounded-full border-2 border-[#16a34a] bg-white text-[16.5px] font-bold text-[#16a34a] shadow-sm transition active:scale-[0.98] hover:bg-green-50"
        >
          <LogOut className="size-5" />
          <span>{t('auth.logout') || 'Logout'}</span>
        </button>
      </div>
    </div>
  )
}
