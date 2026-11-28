import { useEffect, useMemo, useState } from 'react'
import { ChevronLeft, Plus, Search, ChevronRight, Users } from 'lucide-react'
import LabourForm from '../components/LabourForm'
import LabourProfile from '../components/LabourProfile'
import MobileStatusBar from '../components/MobileStatusBar'
import { useData } from '../context/DataContext'
import { useLang } from '../i18n/LanguageContext'

export default function Labour({ route, navigate }) {
  if (route.id) return <LabourProfile labourId={route.id} navigate={navigate} />
  return <LabourList route={route} navigate={navigate} />
}

function LabourList({ route, navigate }) {
  const { data } = useData()
  const { t } = useLang()
  const [query, setQuery] = useState('')
  const [filter, setFilter] = useState('all')
  const [formOpen, setFormOpen] = useState(false)

  // "?add=1" opens the Add form directly
  useEffect(() => {
    if (route.query?.add) {
      setFormOpen(true)
      navigate('/labour', null, { replace: true })
    }
  }, [route.query, navigate])

  const list = useMemo(() => {
    const q = query.trim().toLowerCase()
    return data.labourers
      .filter((l) => filter === 'all' || l.status === filter)
      .filter((l) => !q || l.name.toLowerCase().includes(q) || l.id.toLowerCase().includes(q) || (l.mobile && l.mobile.includes(q)))
      .sort((a, b) => a.name.localeCompare(b.name))
  }, [data.labourers, query, filter])

  return (
    <div className="mx-auto flex min-h-[100svh] w-full max-w-md flex-col bg-[#f8faf9] text-slate-900 shadow-xl sm:my-4 sm:min-h-[844px] sm:rounded-[36px] sm:border sm:border-slate-200 overflow-hidden relative pb-10">
      {/* Top Status Bar */}
      <MobileStatusBar />

      {/* Header matching Screen 5: Back (<) | Labour Management | (+) button */}
      <div className="flex items-center justify-between px-5 pt-1 pb-3">
        <button
          type="button"
          onClick={() => navigate('/dashboard')}
          className="-ml-2 flex size-10 items-center justify-center rounded-full text-slate-800 transition active:scale-95 hover:bg-slate-100"
          aria-label={t('common.back')}
        >
          <ChevronLeft className="size-6" strokeWidth={2.5} />
        </button>

        <h1 className="text-[19px] font-black tracking-tight text-slate-900">
          {t('dash.labourMgmt')}
        </h1>

        <button
          type="button"
          onClick={() => setFormOpen(true)}
          className="flex size-10 items-center justify-center rounded-xl bg-[#16a34a] text-white shadow-sm transition active:scale-95 hover:bg-[#15803d]"
          aria-label={t('lab.add')}
          title={t('lab.add')}
        >
          <Plus className="size-6" strokeWidth={2.5} />
        </button>
      </div>

      <div className="flex-1 px-4">
        {/* Search Input */}
        <div className="relative mt-2">
          <Search className="pointer-events-none absolute left-4 top-1/2 size-4.5 -translate-y-1/2 text-slate-400" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={t('lab.searchPh')}
            className="h-12 w-full rounded-2xl border border-slate-200 bg-white pl-11 pr-4 text-[15px] text-slate-900 placeholder:text-slate-400 outline-none shadow-sm shadow-slate-100 transition focus:border-[#16a34a] focus:ring-2 focus:ring-green-500/20"
          />
        </div>

        {/* Filter Pills */}
        <div className="mt-3 flex gap-2">
          {['all', 'active', 'inactive'].map((f) => (
            <button
              key={f}
              type="button"
              onClick={() => setFilter(f)}
              className={`rounded-full px-3.5 py-1 text-[13px] font-bold transition ${
                filter === f
                  ? 'bg-[#16a34a] text-white'
                  : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-50'
              }`}
            >
              {t(`common.${f}`)} ({data.labourers.filter((l) => f === 'all' || l.status === f).length})
            </button>
          ))}
        </div>

        {/* Labourers List */}
        <div className="mt-3.5 space-y-2.5">
          {data.labourers.length === 0 ? (
            <div className="mt-8 flex flex-col items-center justify-center rounded-2xl border border-slate-100 bg-white p-8 text-center shadow-sm">
              <div className="flex size-12 items-center justify-center rounded-full bg-green-50 text-[#16a34a]">
                <Users className="size-6" />
              </div>
              <p className="mt-3 text-[15px] font-bold text-slate-800">{t('lab.none')}</p>
              <p className="mt-1 text-xs text-slate-500">{t('lab.noneMsg')}</p>
              <button
                type="button"
                onClick={() => setFormOpen(true)}
                className="mt-4 flex h-10 items-center justify-center gap-1.5 rounded-full bg-[#16a34a] px-4 text-xs font-bold text-white shadow"
              >
                <Plus className="size-4" /> {t('lab.add')}
              </button>
            </div>
          ) : list.length === 0 ? (
            <div className="mt-6 rounded-2xl border border-slate-100 bg-white p-6 text-center shadow-sm">
              <p className="text-sm font-semibold text-slate-700">{t('lab.noMatchQ', { q: query })}</p>
            </div>
          ) : (
            list.map((l) => {
              const initials = l.name
                .split(' ')
                .filter(Boolean)
                .slice(0, 2)
                .map((w) => w[0].toUpperCase())
                .join('')

              const isActive = l.status === 'active'

              return (
                <button
                  key={l.id}
                  type="button"
                  onClick={() => navigate(`/labour/${l.id}`)}
                  className="flex w-full items-center justify-between rounded-2xl border border-slate-100 bg-white p-3.5 text-left shadow-sm shadow-slate-100 transition active:scale-[0.99] hover:bg-slate-50/80"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    {/* Initials circle */}
                    <div className="flex size-11 shrink-0 items-center justify-center rounded-full bg-slate-100 text-[14px] font-bold text-slate-700">
                      {initials}
                    </div>

                    {/* Name & Phone */}
                    <div className="min-w-0">
                      <p className="truncate text-[16px] font-bold text-slate-900 leading-tight">
                        {l.name}
                      </p>
                      <p className="mt-0.5 truncate text-[13px] font-medium text-slate-500">
                        {l.mobile ? `+91 ${l.mobile}` : t('lab.noMobile')}
                      </p>
                    </div>
                  </div>

                  {/* Status Badge & Arrow */}
                  <div className="flex items-center gap-2 shrink-0 ml-2">
                    <span
                      className={`rounded-full px-3 py-1 text-[14px] font-semibold ${
                        isActive
                          ? 'bg-[#e8f7ee] text-[#16a34a]'
                          : 'bg-[#fee2e2] text-[#ef4444]'
                      }`}
                    >
                      {isActive ? t('common.active') : t('common.inactive')}
                    </span>
                    <ChevronRight className="size-4.5 text-slate-300" />
                  </div>
                </button>
              )
            })
          )}
        </div>
      </div>

      {/* Add / Edit Labour Modal Form */}
      <LabourForm open={formOpen} onClose={() => setFormOpen(false)} />
    </div>
  )
}
