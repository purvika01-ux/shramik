import { useMemo, useState } from 'react'
import { ChevronLeft, Wallet, HandCoins, BriefcaseBusiness, Banknote, ArrowUpRight, ArrowDownLeft, ChevronRight, Plus, Trash2, Search } from 'lucide-react'
import { AdvanceForm, PaymentForm } from '../components/TransactionForm'
import { TypeBadge } from '../components/TransactionList'
import MobileStatusBar from '../components/MobileStatusBar'
import { useData } from '../context/DataContext'
import { useLang } from '../i18n/LanguageContext'
import { useConfirm } from '../components/ConfirmationDialog'
import { useToast } from '../components/Toast'
import { buildLedger, totalPending } from '../utils/calculations'
import { formatINR, roundMoney } from '../utils/currency'
import { formatDate } from '../utils/dateUtils'

/** Money bag with a ₹ sign: the bag uses currentColor, the sign uses symbolClass */
function MoneyBagIcon({ className = '', symbolClass = 'fill-white' }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="currentColor" aria-hidden="true">
      <path d="M8.6 2.2h6.8l-1.7 3.1h-3.4z" />
      <rect x="8.9" y="5.6" width="6.2" height="1.6" rx="0.8" />
      <path d="M9.6 7.8C6.2 9.7 4 13.2 4 16.6 4 19.8 6.8 22 12 22s8-2.2 8-5.4c0-3.4-2.2-6.9-5.6-8.8z" />
      <text x="12" y="18.6" textAnchor="middle" fontSize="8.5" fontWeight="800" className={symbolClass}>₹</text>
    </svg>
  )
}

/**
 * Hisab-Kitab Screen - Exactly matches Screen 7 of the reference image
 */
export default function HisabKitab({ route, navigate }) {
  const [form, setForm] = useState(null) // { type, labourId }
  const open = (type, labourId) => setForm({ type, labourId })
  const close = () => setForm(null)

  return (
    <>
      {route.id ? (
        <Ledger labourId={route.id} from={route.query?.from} navigate={navigate} open={open} />
      ) : (
        <Overview navigate={navigate} open={open} />
      )}
      <AdvanceForm open={form?.type === 'advance'} onClose={close} labourId={form?.labourId} />
      <PaymentForm open={form?.type === 'payment'} onClose={close} labourId={form?.labourId} />
    </>
  )
}

function Overview({ navigate, open }) {
  const { data, summaries } = useData()
  const { t } = useLang()
  const [viewAll, setViewAll] = useState(false)
  const [search, setSearch] = useState('')

  const totals = useMemo(() => {
    const x = { wages: 0, advances: 0, payments: 0 }
    for (const s of Object.values(summaries)) {
      x.wages += s.wages
      x.advances += s.advances
      x.payments += s.payments
    }
    return {
      wages: roundMoney(x.wages),
      advances: roundMoney(x.advances),
      payments: roundMoney(x.payments),
      pending: totalPending(summaries),
    }
  }, [summaries])

  // Recent transactions sorted descending (exactly 4 by default, all when viewAll is true)
  const recentTransactions = useMemo(() => {
    return [...data.transactions]
      .sort((a, b) => (b.date > a.date ? 1 : b.date < a.date ? -1 : 0))
      .slice(0, viewAll ? 50 : 3)
  }, [data.transactions, viewAll])

  const filteredLabourers = useMemo(() => {
    const q = search.trim().toLowerCase()
    if (!q) return []
    return data.labourers.filter((l) => l.name.toLowerCase().includes(q) || l.id.toLowerCase().includes(q))
  }, [data.labourers, search])

  return (
    <div className="mx-auto flex min-h-[100svh] w-full max-w-md flex-col bg-[#f8faf9] text-slate-900 shadow-xl sm:my-4 sm:min-h-[844px] sm:rounded-[36px] sm:border sm:border-slate-200 overflow-hidden relative pb-8">
      {/* Top Status Bar */}
      <MobileStatusBar />

      {/* Header: Back (<) | Hisab-Kitab */}
      <div className="flex items-center justify-between px-4 pt-1 pb-3">
        <button
          type="button"
          onClick={() => navigate('/dashboard')}
          className="-ml-2 flex size-10 items-center justify-center rounded-full text-slate-800 transition active:scale-95 hover:bg-slate-100"
          aria-label={t('common.back')}
        >
          <ChevronLeft className="size-6" strokeWidth={2.5} />
        </button>

        <h1 className="text-[19px] font-black tracking-tight text-slate-900">
          {t('nav.hisab') || 'Hisab-Kitab'}
        </h1>

        <div className="w-8" />
      </div>

      <div className="flex-1 px-4 space-y-3.5">
        {/* Total Wages Card: money-bag icon | amount + label */}
        <div className="flex items-center justify-center gap-4 rounded-2xl border border-slate-100 bg-white px-4 py-3.5 shadow-sm">
          <div className="flex size-14 shrink-0 items-center justify-center rounded-2xl bg-[#e8f7ee] text-[#16a34a]">
            <MoneyBagIcon className="size-10" symbolClass="fill-white" />
          </div>
          <div className="text-left">
            <span className="block text-[26px] font-black tracking-tight text-slate-900 leading-tight">
              {formatINR(totals.wages)}
            </span>
            <span className="text-[15.5px] font-semibold text-slate-600">
              {t('his.totalWages')}
            </span>
          </div>
        </div>

        {/* Advances | Payments: icon on top, amount, label */}
        <div className="grid grid-cols-2 gap-3.5">
          <div className="flex flex-col items-center justify-center rounded-2xl border border-orange-100 bg-[#fff4e8] px-2 py-3 text-center shadow-xs">
            <div className="mb-1.5 flex size-9 items-center justify-center rounded-xl bg-amber-500 text-white shadow-xs">
              <BriefcaseBusiness className="size-5" />
            </div>
            <span className="text-[19px] font-black text-slate-900 leading-tight">
              {formatINR(totals.advances)}
            </span>
            <span className="text-[14.5px] font-semibold text-slate-600">
              {t('his.advancesShort')}
            </span>
          </div>

          <div className="flex flex-col items-center justify-center rounded-2xl border border-green-100 bg-[#e8f7ee] px-2 py-3 text-center shadow-xs">
            <div className="mb-1.5 flex size-9 items-center justify-center rounded-xl bg-[#16a34a] text-white shadow-xs">
              <Wallet className="size-5" />
            </div>
            <span className="text-[19px] font-black text-slate-900 leading-tight">
              {formatINR(totals.payments)}
            </span>
            <span className="text-[14.5px] font-semibold text-slate-600">
              {t('his.paymentsShort')}
            </span>
          </div>
        </div>

        {/* Remaining Balance Banner Card */}
        <div className="rounded-2xl border border-green-200 bg-[#dcfce7] px-3 py-3 text-center shadow-xs">
          <span className="block text-[26px] font-black tracking-tight text-[#15803d] leading-tight">
            {formatINR(totals.pending)}
          </span>
          <span className="text-[15px] font-semibold text-slate-700">
            {t('his.remainingBal')}
          </span>
          <span className="mt-0.5 block text-[12px] font-medium text-slate-500">
            {t('his.formula')}
          </span>
        </div>

        {/* Action Buttons: Add Advance & Add Payment */}
        <div className="grid grid-cols-2 gap-2.5">
          <button
            type="button"
            onClick={() => open('advance')}
            className="flex h-10 items-center justify-center gap-1.5 rounded-xl bg-amber-500 text-[13.5px] font-bold text-white shadow-xs transition active:scale-[0.98] hover:bg-amber-600"
          >
            <BriefcaseBusiness className="size-4" />
            <span>{t('his.addAdvance') || 'Add Advance'}</span>
          </button>
          <button
            type="button"
            onClick={() => open('payment')}
            className="flex h-10 items-center justify-center gap-1.5 rounded-xl bg-[#16a34a] text-[13.5px] font-bold text-white shadow-xs transition active:scale-[0.98] hover:bg-[#15803d]"
          >
            <Banknote className="size-4" />
            <span>{t('his.addPayment') || 'Add Payment'}</span>
          </button>
        </div>

        {/* Recent Transactions Section (4 items by default) */}
        <div className="pt-2">
          <div className="flex items-center justify-between pb-1.5">
            <h2 className="font-[Inter] text-[17px] font-semibold tracking-normal text-slate-800">
              {t('his.recentTxns') || 'Recent Transactions'}
            </h2>
            <button
              type="button"
              onClick={() => setViewAll(!viewAll)}
              className="font-[Inter] text-[14px] font-semibold text-[#16a34a] hover:underline"
            >
              {viewAll ? (t('common.showLess') || 'Show Less') : (t('common.viewAll') || 'View All →')}
            </button>
          </div>

          <div className="rounded-2xl border border-slate-100 bg-white shadow-xs overflow-hidden divide-y divide-slate-100">
            {recentTransactions.length === 0 ? (
              <div className="p-4 text-center text-xs text-slate-500">
                {t('tx.noneMsg')}
              </div>
            ) : (
              recentTransactions.map((tx) => {
                const isPayment = tx.type === 'payment'
                const labour = data.labourers.find((l) => l.id === tx.labourId)
                return (
                  <button
                    key={tx.id}
                    type="button"
                    onClick={() => navigate(`/hisab/${tx.labourId}`)}
                    className="flex w-full items-center justify-between gap-2 px-3 py-2.5 text-left transition hover:bg-slate-50 active:bg-slate-100"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <div
                        className={`flex size-10 shrink-0 items-center justify-center rounded-xl ${
                          isPayment ? 'bg-[#e8f7ee] text-[#16a34a]' : 'bg-[#fff4e8] text-amber-500'
                        }`}
                      >
                        <MoneyBagIcon className="size-7" symbolClass="fill-white" />
                      </div>
                      <div className="min-w-0">
                        <p className="text-[16px] font-bold text-slate-900 leading-tight">
                          {isPayment ? t('type.payment') : t('type.advance')}
                        </p>
                        <p className="mt-0.5 truncate text-[12px] font-medium text-slate-500">
                          {labour ? labour.name : tx.labourId} · {formatDate(tx.date)}
                        </p>
                      </div>
                    </div>

                    <span
                      className={`shrink-0 text-[15px] font-black ${isPayment ? 'text-[#16a34a]' : 'text-orange-600'}`}
                    >
                      {`− ${formatINR(tx.amount)}`}
                    </span>
                  </button>
                )
              })
            )}
          </div>
        </div>

        {/* Labourer Wise Ledger Quick Search - Always visible without scrolling */}
        <div className="pt-2.5">
          <div className="relative">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 size-4.5 -translate-y-1/2 text-slate-400" />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder={t('his.searchLedger')}
              className="h-12 w-full rounded-2xl border border-slate-200 bg-white pl-11 pr-4 text-[14.5px] font-semibold text-slate-900 placeholder:text-slate-400 placeholder:font-normal outline-none shadow-xs transition focus:border-[#16a34a] focus:ring-2 focus:ring-green-500/20"
            />
          </div>

          {search && (
            <div className="mt-2 rounded-xl border border-slate-100 bg-white divide-y divide-slate-100 overflow-hidden shadow-sm max-h-48 overflow-y-auto">
              {filteredLabourers.map((l) => {
                const s = summaries[l.id]
                return (
                  <button
                    key={l.id}
                    type="button"
                    onClick={() => navigate(`/hisab/${l.id}`)}
                    className="flex w-full items-center justify-between p-3 text-left hover:bg-slate-50"
                  >
                    <div>
                      <p className="text-sm font-bold text-slate-900">{l.name}</p>
                      <p className="text-xs text-slate-500">{t('his.balanceAmt', { amt: formatINR(s?.balance || 0) })}</p>
                    </div>
                    <ChevronRight className="size-4 text-slate-400" />
                  </button>
                )
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

function Ledger({ labourId, from, navigate, open }) {
  // Back goes to where the ledger was opened from: the labour profile or the Hisab-Kitab page
  const goBack = () => (from === 'profile' ? navigate(`/labour/${labourId}`) : navigate('/hisab'))
  const { data, summaries, labourById, deleteTransaction } = useData()
  const { t } = useLang()
  const confirm = useConfirm()
  const toast = useToast()
  const labour = labourById[labourId]
  const entries = useMemo(() => (labour ? buildLedger(data, labourId) : []), [data, labourId, labour])

  if (!labour) {
    return (
      <div className="mx-auto flex min-h-[100svh] w-full max-w-md flex-col bg-[#f8faf9] p-6 text-center">
        <p className="text-slate-700">{t('prof.notFound')}</p>
        <button
          type="button"
          onClick={goBack}
          className="mt-4 rounded-xl bg-[#16a34a] py-2 text-white font-bold"
        >
          {t('his.back')}
        </button>
      </div>
    )
  }

  const s = summaries[labourId]

  const removeTxn = async (x) => {
    const ok = await confirm({
      title: t('tx.deleteTitle'),
      message: t('tx.deleteMsg', { amt: formatINR(x.amount), date: formatDate(x.date) }),
      confirmText: t('common.delete'),
      danger: true,
    })
    if (!ok) return
    if (!(await deleteTransaction(x.id))) return
    toast.success(t('tx.deleted'))
  }

  return (
    <div className="mx-auto flex min-h-[100svh] w-full max-w-md flex-col bg-[#f8faf9] text-slate-900 shadow-xl sm:my-4 sm:min-h-[844px] sm:rounded-[36px] sm:border sm:border-slate-200 overflow-hidden relative pb-10">
      <MobileStatusBar />

      <div className="flex items-center justify-between px-5 pt-1 pb-3">
        <button
          type="button"
          onClick={goBack}
          className="-ml-2 flex size-10 items-center justify-center rounded-full text-slate-800 transition active:scale-95 hover:bg-slate-100"
        >
          <ChevronLeft className="size-6" strokeWidth={2.5} />
        </button>
        <h1 className="text-[18px] font-black text-slate-900 truncate">
          {t('his.ledgerOf', { name: labour.name })}
        </h1>
        <div className="w-8" />
      </div>

      <div className="flex-1 px-4 space-y-3.5">
        <div className="rounded-2xl border border-slate-100 bg-white p-4 shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-lg font-bold text-slate-900">{labour.name}</p>
              <p className="text-xs text-slate-500">{formatINR(labour.dailyWage)} {t('common.perDay')}</p>
            </div>
            <div className="text-right">
              <span className="text-[13px] text-slate-400">{t('rep.due')}</span>
              <p className="text-lg font-black text-[#16a34a]">{formatINR(s?.balance || 0)}</p>
            </div>
          </div>
          <p className="mt-2.5 border-t border-slate-100 pt-2 text-center text-[12px] font-medium text-slate-500">
            {t('his.formula')}
          </p>
        </div>

        <div className="grid grid-cols-2 gap-2.5">
          <button
            type="button"
            onClick={() => open('advance', labourId)}
            className="flex h-11 items-center justify-center gap-1.5 rounded-xl bg-amber-500 text-[14px] font-bold text-white shadow-sm"
          >
            <BriefcaseBusiness className="size-4" /> {t('tx.addAdvance')}
          </button>
          <button
            type="button"
            onClick={() => open('payment', labourId)}
            className="flex h-11 items-center justify-center gap-1.5 rounded-xl bg-[#16a34a] text-[14px] font-bold text-white shadow-sm"
          >
            <Banknote className="size-4" /> {t('tx.addPayment')}
          </button>
        </div>

        <div className="rounded-2xl border border-slate-100 bg-white shadow-sm overflow-hidden divide-y divide-slate-100">
          {entries.length === 0 ? (
            <div className="p-6 text-center text-xs text-slate-500">{t('his.noEntries')}</div>
          ) : (
            entries.map((e) => (
              <div key={e.id} className="p-3.5 flex items-center justify-between">
                <div>
                  <span className="text-xs font-bold uppercase text-slate-400">{t(`type.${e.kind}`)}</span>
                  <p className="text-xs text-slate-500">{formatDate(e.date)}</p>
                </div>
                <div className="flex items-center gap-3">
                  <span
                    className={`text-sm font-bold ${
                      e.kind === 'wages' ? 'text-green-700' : e.kind === 'advance' ? 'text-amber-600' : 'text-slate-800'
                    }`}
                  >
                    {e.kind === 'wages' ? '+' : '−'} {formatINR(e.amount)}
                  </span>
                  {e.kind !== 'wages' && (
                    <button
                      type="button"
                      onClick={() => removeTxn(e)}
                      className="p-1 text-slate-300 hover:text-red-500"
                    >
                      <Trash2 className="size-4" />
                    </button>
                  )}
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  )
}
