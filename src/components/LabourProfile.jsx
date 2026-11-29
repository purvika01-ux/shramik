import { useMemo, useState } from 'react'
import { ChevronLeft, Pencil, Phone, Trash2, UserCheck, UserX, IndianRupee, CalendarDays, PenLine } from 'lucide-react'
import { Avatar, Button, Card, DayBadge, DESKTOP_FRAME, DesktopHeader, EmptyState, StatusBadge } from './ui'
import TransactionList from './TransactionList'
import LabourForm from './LabourForm'
import MobileStatusBar from './MobileStatusBar'
import { useData } from '../context/DataContext'
import { useLang } from '../i18n/LanguageContext'
import { useConfirm } from './ConfirmationDialog'
import { useToast } from './Toast'
import { attendanceHistory, describeEntry, sortTxnsDesc } from '../utils/calculations'
import { formatINR } from '../utils/currency'
import { formatDate } from '../utils/dateUtils'

const PAGE = 15

export default function LabourProfile({ labourId, navigate }) {
  const { data, summaries, labourById, setLabourStatus, deleteLabour, deleteTransaction } = useData()
  const { t, dayMonth, dayName } = useLang()
  const confirm = useConfirm()
  const toast = useToast()
  const [editOpen, setEditOpen] = useState(false)
  const [showAll, setShowAll] = useState(false)
  const labour = labourById[labourId]
  const s = summaries[labourId]

  const history = useMemo(() => (labour ? attendanceHistory(data, labourId) : []), [data, labourId, labour])
  const txns = useMemo(() => sortTxnsDesc(data.transactions.filter((x) => x.labourId === labourId)), [data.transactions, labourId])
  const correctionsByDate = useMemo(() => {
    const m = {}
    for (const c of data.corrections) if (c.labourId === labourId) (m[c.date] ||= []).push(c)
    return m
  }, [data.corrections, labourId])

  if (!labour) {
    return (
      <div className="mx-auto flex min-h-[100svh] w-full max-w-md flex-col bg-[#f8faf9] p-6 text-center">
        <p className="text-slate-700">{t('prof.notFound')}</p>
        <button
          type="button"
          onClick={() => navigate('/labour')}
          className="mt-4 rounded-xl bg-[#16a34a] py-2 text-white font-bold"
        >
          {t('prof.back')}
        </button>
      </div>
    )
  }

  const entryText = (e) => (!e ? '—' : typeof e === 'string' ? e : describeEntry(e, t))

  const toggleStatus = async () => {
    const deactivate = labour.status === 'active'
    const ok = await confirm({
      title: t(deactivate ? 'lab.deactivateTitle' : 'lab.activateTitle'),
      message: t(deactivate ? 'lab.deactivateMsg' : 'lab.activateMsg', { name: labour.name }),
      confirmText: t(deactivate ? 'lab.deactivate' : 'lab.activate'),
    })
    if (!ok) return
    if (!(await setLabourStatus(labour.id, deactivate ? 'inactive' : 'active'))) return
    toast.success(t(deactivate ? 'lab.nowInactive' : 'lab.nowActive', { name: labour.name }))
  }

  const remove = async () => {
    const ok = await confirm({ title: t('lab.deleteTitle'), message: t('lab.deleteMsg', { name: labour.name }), confirmText: t('lab.deleteYes'), danger: true })
    if (!ok) return
    if (!(await deleteLabour(labour.id))) return
    toast.success(t('lab.deleted', { name: labour.name }))
    navigate('/labour')
  }

  const removeTxn = async (x) => {
    const ok = await confirm({ title: t('tx.deleteTitle'), message: t('tx.deleteMsg', { amt: formatINR(x.amount), date: formatDate(x.date) }), confirmText: t('common.delete'), danger: true })
    if (!ok) return
    if (!(await deleteTransaction(x.id))) return
    toast.success(t('tx.deleted'))
  }

  const visibleHistory = showAll ? history : history.slice(0, PAGE)

  return (
    <div className={`mx-auto flex min-h-[100svh] w-full max-w-md flex-col bg-[#f8faf9] text-slate-900 shadow-xl sm:my-4 sm:min-h-[844px] sm:rounded-[36px] sm:border sm:border-slate-200 overflow-hidden relative pb-10 ${DESKTOP_FRAME}`}>
      <MobileStatusBar className="lg:hidden" />

      <DesktopHeader title={labour.name} subtitle={t('prof.title')} onBack={() => navigate('/labour')} backLabel={t('prof.back')} />

      <div className="flex items-center justify-between px-5 pt-1 pb-2 lg:hidden">
        <button
          type="button"
          onClick={() => navigate('/labour')}
          className="-ml-2 flex size-10 items-center justify-center rounded-full text-slate-800 transition active:scale-95 hover:bg-slate-100"
          aria-label={t('common.back')}
        >
          <ChevronLeft className="size-6" strokeWidth={2.5} />
        </button>

        <h1 className="text-[19px] font-black tracking-tight text-slate-900">
          {t('prof.title')}
        </h1>

        <div className="w-8" />
      </div>

      <div className="flex-1 px-4 space-y-3.5 lg:grid lg:grid-cols-[400px_minmax(0,1fr)] lg:grid-rows-[auto_auto_auto_1fr] lg:content-start lg:items-start lg:gap-6 lg:space-y-0 lg:px-0">
        <div className="rounded-2xl border border-slate-100 bg-white p-4 shadow-sm lg:p-6">
          <div className="flex items-start gap-3.5">
            <Avatar name={labour.name} className="size-13 text-base" />
            <div className="min-w-0 flex-1">
              <h2 className="text-[18px] font-bold text-slate-900 leading-tight">{labour.name}</h2>
              <div className="mt-1 flex flex-wrap items-center gap-2 text-xs text-slate-500">
                <span>{labour.id}</span>
                <StatusBadge status={labour.status} />
              </div>
              {labour.mobile ? (
                <a href={`tel:${labour.mobile}`} className="mt-2 inline-flex h-8 items-center gap-1.5 rounded-lg bg-green-50 px-2.5 text-xs font-bold text-green-700">
                  <Phone className="size-3.5" /> +91 {labour.mobile}
                </a>
              ) : (
                <p className="mt-1 text-xs text-slate-400">{t('lab.noMobile')}</p>
              )}
            </div>
          </div>

          <div className="mt-3.5 flex items-center justify-between rounded-xl bg-slate-50 px-4 py-3">
            <span className="text-[16.5px] font-bold text-slate-600">{t('prof.dailyWageLbl')}</span>
            <span className="text-[23px] font-black text-slate-900">{formatINR(labour.dailyWage)}</span>
          </div>

          <div className="mt-3 grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => setEditOpen(true)}
              className="flex h-11 items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-white text-[15px] font-bold text-slate-800 hover:bg-slate-50 transition active:scale-98"
            >
              <Pencil className="size-3.5" /> {t('common.edit')}
            </button>
            <button
              type="button"
              onClick={() => navigate(`/hisab/${labour.id}`, { from: 'profile' })}
              className="flex h-11 items-center justify-center gap-1.5 rounded-xl bg-[#16a34a] text-[15px] font-bold text-white shadow-sm hover:bg-[#15803d] transition active:scale-98"
            >
              <IndianRupee className="size-3.5" /> {t('prof.ledger')}
            </button>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-2.5 lg:col-start-1">
          <div className="rounded-2xl border border-slate-100 bg-white p-3.5 text-center shadow-sm lg:p-5">
            <span className="text-sm text-slate-500 font-semibold block">{t('prof.daysWorked')}</span>
            <span className="text-xl font-black text-slate-900">{s.daysWorked}</span>
          </div>
          <div className="rounded-2xl border border-slate-100 bg-white p-3.5 text-center shadow-sm lg:p-5">
            <span className="text-sm text-slate-500 font-semibold block">{t('prof.totalWages')}</span>
            <span className="text-xl font-black text-[#16a34a]">{formatINR(s.wages)}</span>
          </div>
        </div>

        {/* History */}
        <div className="rounded-2xl border border-slate-100 bg-white p-3.5 shadow-sm lg:col-start-2 lg:row-span-4 lg:row-start-1 lg:p-6">
          <h3 className="text-[16px] font-bold text-slate-900 mb-2 flex items-center gap-1.5 lg:text-[18px]">
            <CalendarDays className="size-4 text-slate-400" /> {t('prof.history')}
          </h3>
          {visibleHistory.length === 0 ? (
            <p className="py-4 text-center text-xs text-slate-400">{t('prof.noHistory')}</p>
          ) : (
            <ul className="divide-y divide-slate-100 text-[13px] lg:text-[15px]">
              {visibleHistory.map((h) => (
                <li key={h.date} className="py-2.5 flex items-center justify-between">
                  <span>{formatDate(h.date)}</span>
                  <div className="flex items-center gap-2">
                    <DayBadge entry={h.rec} className="text-[13px]!" />
                    <span className="font-bold text-slate-800">{formatINR(h.earned)}</span>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="flex gap-2.5 pt-2 lg:col-start-1 lg:pt-0">
          <button
            type="button"
            onClick={toggleStatus}
            className="flex-1 h-13 rounded-xl border border-slate-200 text-[15.5px] font-bold text-slate-700 hover:bg-slate-50 transition active:scale-98"
          >
            {labour.status === 'active' ? t('lab.deactivate') : t('lab.activate')}
          </button>
          <button
            type="button"
            onClick={remove}
            className="flex-1 h-13 rounded-xl border border-red-200 text-[15.5px] font-bold text-red-600 hover:bg-red-50 transition active:scale-98"
          >
            {t('lab.deleteWorker')}
          </button>
        </div>
      </div>

      <LabourForm open={editOpen} onClose={() => setEditOpen(false)} labour={labour} />
    </div>
  )
}
