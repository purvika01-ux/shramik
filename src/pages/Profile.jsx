import { useMemo, useState } from 'react'
import { ChevronLeft, Mail, Phone, CalendarDays, Clock, Pencil } from 'lucide-react'
import MobileStatusBar from '../components/MobileStatusBar'
import ProfileForm from '../components/ProfileForm'
import { Avatar, Badge, DESKTOP_FRAME, DesktopHeader } from '../components/ui'
import { useAuth } from '../context/AuthContext'
import { useData } from '../context/DataContext'
import { useLang } from '../i18n/LanguageContext'
import { totalPending } from '../utils/calculations'
import { formatINR } from '../utils/currency'
import { formatDate } from '../utils/dateUtils'

/** One label + value line in the details card */
function DetailRow({ icon: Icon, label, children }) {
  return (
    <li className="flex items-center gap-3 py-3">
      <div className="flex size-9 shrink-0 items-center justify-center rounded-full bg-green-50 text-green-600">
        <Icon className="size-4.5" />
      </div>
      <div className="min-w-0 flex-1">
        <p className="text-xs font-semibold text-slate-500">{label}</p>
        <div className="truncate text-[15px] font-bold text-slate-900">{children}</div>
      </div>
    </li>
  )
}

/** Contractor's own profile: account details, labour count and money summary */
export default function Profile({ navigate }) {
  const { user } = useAuth()
  const { data, summaries } = useData()
  const { t } = useLang()
  const [editOpen, setEditOpen] = useState(false)

  const labour = useMemo(() => {
    const active = data.labourers.filter((l) => l.status === 'active').length
    return { total: data.labourers.length, active, inactive: data.labourers.length - active }
  }, [data.labourers])

  // Totals over all labourers, from the first entry until today
  const money = useMemo(() => {
    const all = Object.values(summaries)
    const sum = (key) => all.reduce((total, s) => total + s[key], 0)
    return { wages: sum('wages'), advances: sum('advances'), payments: sum('payments'), pending: totalPending(summaries) }
  }, [summaries])

  const joined = user.createdAt ? formatDate(new Date(user.createdAt).toLocaleDateString('en-CA')) : '—'

  return (
    <div className={`mx-auto flex min-h-[100svh] w-full max-w-md flex-col bg-[#f8faf9] text-slate-900 shadow-xl sm:my-4 sm:min-h-[844px] sm:rounded-[36px] sm:border sm:border-slate-200 overflow-hidden relative pb-10 ${DESKTOP_FRAME}`}>
      <MobileStatusBar className="lg:hidden" />

      <DesktopHeader title={t('cprof.title')} subtitle={user.email} />

      <div className="flex items-center justify-between px-5 pt-1 pb-2 lg:hidden">
        <button
          type="button"
          onClick={() => navigate('/dashboard')}
          className="-ml-2 flex size-10 items-center justify-center rounded-full text-slate-800 transition active:scale-95 hover:bg-slate-100"
          aria-label={t('common.back')}
        >
          <ChevronLeft className="size-6" strokeWidth={2.5} />
        </button>
        <h1 className="text-[19px] font-black tracking-tight text-slate-900">{t('cprof.title')}</h1>
        <div className="w-8" />
      </div>

      <div className="flex-1 space-y-3.5 px-4 lg:grid lg:grid-cols-2 lg:content-start lg:items-start lg:gap-6 lg:space-y-0 lg:px-0">
        {/* Name and role */}
        <div className="flex items-center gap-3.5 rounded-2xl border border-slate-100 bg-white p-4 shadow-sm lg:col-span-2 lg:p-6">
          <Avatar name={user.name} className="size-14 text-lg" />
          <div className="min-w-0 flex-1">
            <h2 className="truncate text-[19px] font-bold leading-tight text-slate-900">{user.name}</h2>
            <div className="mt-1.5">
              <Badge color="green">{t('auth.roleContractor')}</Badge>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setEditOpen(true)}
            className="flex h-10 shrink-0 items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 text-[14px] font-bold text-slate-800 transition hover:bg-slate-50 active:scale-98"
          >
            <Pencil className="size-3.5" /> {t('common.edit')}
          </button>
        </div>

        {/* Account details */}
        <div className="rounded-2xl border border-slate-100 bg-white px-4 py-1 shadow-sm lg:row-span-2 lg:px-6">
          <h3 className="pt-3 text-[16px] font-bold text-slate-900">{t('cprof.details')}</h3>
          <ul className="divide-y divide-slate-100">
            <DetailRow icon={Mail} label={t('cprof.email')}>{user.email}</DetailRow>
            <DetailRow icon={Phone} label={t('cprof.mobile')}>
              {user.mobile ? `+91 ${user.mobile}` : <span className="font-medium text-slate-400">{t('lab.noMobile')}</span>}
            </DetailRow>
            <DetailRow icon={CalendarDays} label={t('cprof.memberSince')}>{joined}</DetailRow>
            <DetailRow icon={Clock} label={t('cprof.hours')}>{t('cprof.hoursValue', { n: data.settings.hoursPerDay })}</DetailRow>
          </ul>
        </div>

        {/* Labourers */}
        <div className="rounded-2xl border border-slate-100 bg-white p-4 shadow-sm">
          <h3 className="mb-3 text-[16px] font-bold text-slate-900">{t('cprof.labour')}</h3>
          <div className="grid grid-cols-3 gap-2 text-center">
            <div className="rounded-xl bg-slate-50 py-3">
              <span className="block text-xl font-black text-slate-900">{labour.total}</span>
              <span className="text-xs font-semibold text-slate-500">{t('cprof.total')}</span>
            </div>
            <div className="rounded-xl bg-green-50 py-3">
              <span className="block text-xl font-black text-green-700">{labour.active}</span>
              <span className="text-xs font-semibold text-slate-500">{t('cprof.active')}</span>
            </div>
            <div className="rounded-xl bg-red-50 py-3">
              <span className="block text-xl font-black text-red-600">{labour.inactive}</span>
              <span className="text-xs font-semibold text-slate-500">{t('cprof.inactive')}</span>
            </div>
          </div>
        </div>

        {/* Money summary */}
        <div className="rounded-2xl border border-slate-100 bg-white p-4 shadow-sm">
          <h3 className="mb-1 text-[16px] font-bold text-slate-900">{t('cprof.money')}</h3>
          <ul className="divide-y divide-slate-100 text-[15px]">
            <li className="flex items-center justify-between py-2.5">
              <span className="text-slate-600">{t('cprof.wages')}</span>
              <span className="font-bold text-slate-900">{formatINR(money.wages)}</span>
            </li>
            <li className="flex items-center justify-between py-2.5">
              <span className="text-slate-600">{t('cprof.advances')}</span>
              <span className="font-bold text-slate-900">{formatINR(money.advances)}</span>
            </li>
            <li className="flex items-center justify-between py-2.5">
              <span className="text-slate-600">{t('cprof.payments')}</span>
              <span className="font-bold text-slate-900">{formatINR(money.payments)}</span>
            </li>
            <li className="flex items-center justify-between py-2.5">
              <span className="font-bold text-slate-800">{t('cprof.pending')}</span>
              <span className="text-lg font-black text-red-600">{formatINR(money.pending)}</span>
            </li>
          </ul>
        </div>
      </div>

      <ProfileForm open={editOpen} onClose={() => setEditOpen(false)} />
    </div>
  )
}
