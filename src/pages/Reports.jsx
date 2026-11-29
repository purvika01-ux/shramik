import { useEffect, useMemo, useState } from 'react'
import { ChevronLeft, ChevronRight, Download, ChevronDown, CheckCircle2, FileText, Loader2, Printer, ReceiptText, Users, Calendar } from 'lucide-react'
import MobileStatusBar from '../components/MobileStatusBar'
import { useAuth } from '../context/AuthContext'
import { downloadSalarySlip } from '../utils/salarySlip'
import api, { errorMessage } from '../api/axios'
import { useData } from '../context/DataContext'
import { useLang } from '../i18n/LanguageContext'
import { TRANSLATIONS } from '../i18n/translations'
import { useToast } from '../components/Toast'
import { attendanceHistory, describeEntry, sortTxnsDesc } from '../utils/calculations'
import { formatINR, formatINRPlain } from '../utils/currency'
import { currentMonthKey, formatDate, monthLabel, monthRange, todayISO } from '../utils/dateUtils'
import { DayBadge, DESKTOP_FRAME, DesktopHeader } from '../components/ui'

const enT = (key, vars) => {
  let s = TRANSLATIONS.en[key] ?? key
  if (vars) for (const [k, v] of Object.entries(vars)) s = s.replaceAll(`{${k}}`, v)
  return s
}

/** Report Clipboard Illustration matching Screen 8 of reference image */
function ReportReadyGraphic({ t }) {
  return (
    <div className="flex flex-col items-center justify-center pt-8 pb-2">
      <div className="relative">
        <svg className="h-28 w-24" viewBox="0 0 80 96" fill="none">
          {/* Paper sheet */}
          <rect x="6" y="8" width="68" height="84" rx="8" fill="#f8fafc" stroke="#cbd5e1" strokeWidth="2.5" />
          {/* Lines on sheet */}
          <rect x="16" y="24" width="48" height="4" rx="2" fill="#94a3b8" />
          <rect x="16" y="34" width="36" height="3" rx="1.5" fill="#cbd5e1" />
          <rect x="16" y="42" width="48" height="3" rx="1.5" fill="#cbd5e1" />
          <rect x="16" y="50" width="28" height="3" rx="1.5" fill="#cbd5e1" />
          <rect x="16" y="58" width="44" height="3" rx="1.5" fill="#cbd5e1" />
          {/* Top binder clip */}
          <rect x="28" y="4" width="24" height="8" rx="2" fill="#64748b" />
        </svg>

        {/* Green Checkmark Badge */}
        <div className="absolute -bottom-1 -right-2 flex size-8 items-center justify-center rounded-full bg-[#16a34a] text-white shadow-md ring-4 ring-white">
          <CheckCircle2 className="size-5" strokeWidth={3} />
        </div>
      </div>
      <p className="mt-3.5 text-[15.5px] font-bold text-slate-700">
        {t('rep.ready')}
      </p>
    </div>
  )
}

/**
 * Reports Screen - Exactly matches Screen 8 of reference image
 */
export default function Reports({ navigate }) {
  const { data, labourById } = useData()
  const { t, monthName } = useLang()
  const toast = useToast()
  const { user } = useAuth()
  const [month, setMonth] = useState(currentMonthKey())
  const [labourId, setLabourId] = useState('all')
  const range = monthRange(month)

  // Generate 24 previous months list so contractor can easily select past months
  const availableMonths = useMemo(() => {
    const list = []
    const [currY, currM] = currentMonthKey().split('-').map(Number)
    for (let i = 0; i < 24; i++) {
      let m = currM - i
      let y = currY
      while (m <= 0) {
        m += 12
        y -= 1
      }
      const key = `${y}-${String(m).padStart(2, '0')}`
      list.push({ key, label: monthName(key) })
    }
    return list
  }, [monthName])
  const monthIndex = availableMonths.findIndex((m) => m.key === month)

  const [report, setReport] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    let cancelled = false
    setLoading(true)
    setError('')
    const labourerId = labourId === 'all' ? 'all' : labourById[labourId]?._id
    api
      .get('/reports/monthly', { params: { month, labourerId } })
      .then((res) => {
        if (cancelled) return
        const rows = res.data.rows.map((r) => ({ ...r, labour: labourById[r.code] })).filter((r) => r.labour)
        setReport({ rows, totals: res.data.totals })
      })
      .catch((err) => !cancelled && setError(errorMessage(err)))
      .finally(() => !cancelled && setLoading(false))
    return () => {
      cancelled = true
    }
  }, [month, labourId, labourById])

  const single = labourId !== 'all' ? labourById[labourId] : null
  const singleDays = useMemo(() => (single ? attendanceHistory(data, labourId, range) : []), [data, labourId, single, range.from, range.to])
  const singleTxns = useMemo(
    () => (single ? sortTxnsDesc(data.transactions.filter((x) => x.labourId === labourId && x.date >= range.from && x.date <= range.to)) : []),
    [data.transactions, labourId, single, range.from, range.to]
  )

  const downloadPdf = async () => {
    if (!report?.rows.length) return toast.error(t('rep.nothing') || 'No report data found to export')
    try {
      const [{ jsPDF }, { default: autoTable }] = await Promise.all([import('jspdf'), import('jspdf-autotable')])
      const doc = new jsPDF({ orientation: 'landscape', unit: 'mm', format: 'a4' })
      const pdfTitle = `${single ? single.name : 'All Labourers'} - ${monthLabel(month)}`
      doc.setFontSize(16)
      doc.text('ShramikKhata - Digital Labour Register', 14, 15)
      doc.setFontSize(11)
      doc.setTextColor(90)
      doc.text(`Monthly Report: ${pdfTitle}`, 14, 22)
      doc.text(
        `Generated on ${formatDate(todayISO())} | Extra hours paid at hourly rate`,
        14,
        28
      )
      const tt = report.totals
      const money = [7, 8, 9, 10, 11]
      autoTable(doc, {
        startY: 34,
        head: [['ID', 'Name', 'Full Day', 'Half Day', 'By Hours', 'Absent', 'Extra Hrs', 'Prev. Balance', 'Wages', 'Advances', 'Payments', 'Balance Due']],
        body: report.rows.map((r) => [
          r.labour.id,
          r.labour.name,
          r.full,
          r.half,
          r.hourly,
          r.absent,
          r.extraHours,
          formatINRPlain(r.opening),
          formatINRPlain(r.wages),
          formatINRPlain(r.advances),
          formatINRPlain(r.payments),
          formatINRPlain(r.closing),
        ]),
        foot: [['', 'TOTAL', tt.full, tt.half, tt.hourly, tt.absent, tt.extraHours, formatINRPlain(tt.opening), formatINRPlain(tt.wages), formatINRPlain(tt.advances), formatINRPlain(tt.payments), formatINRPlain(tt.closing)]],
        styles: { fontSize: 9 },
        headStyles: { fillColor: [15, 23, 42] },
        footStyles: { fillColor: [241, 245, 249], textColor: [15, 23, 42], fontStyle: 'bold' },
        columnStyles: Object.fromEntries(money.map((i) => [i, { halign: 'right' }])),
      })
      const file = `Report-${single ? single.id : 'All'}-${month}.pdf`
      doc.save(file)
      toast.success(t('rep.pdfDone', { file }) || `Downloaded ${file}`)
    } catch (err) {
      console.error(err)
      toast.error(t('rep.pdfFail') || 'Failed to generate PDF')
    }
  }

  const downloadSlip = async () => {
    if (!single) return toast.error(t('rep.slipPick') || 'Please pick a specific labourer to download salary slip')
    const row = report?.rows[0]
    if (!row) return toast.error(t('rep.nothing') || 'No report data for this labourer')
    try {
      const file = await downloadSalarySlip({ labour: single, row, month, contractorName: user.name, hoursPerDay: data.settings?.hoursPerDay || 8 })
      toast.success(t('rep.pdfDone', { file }) || `Downloaded ${file}`)
    } catch (err) {
      console.error(err)
      toast.error(t('rep.pdfFail') || 'Failed to generate salary slip')
    }
  }

  const tt = report?.totals || { full: 0, half: 0, absent: 0, extraHours: 0 }

  return (
    <div className={`mx-auto flex min-h-[100svh] w-full max-w-md flex-col bg-[#f8faf9] text-slate-900 shadow-xl sm:my-4 sm:min-h-[844px] sm:rounded-[36px] sm:border sm:border-slate-200 overflow-hidden relative pb-10 ${DESKTOP_FRAME} print:m-0 print:min-h-0 print:max-w-none print:rounded-none print:border-0 print:bg-white print:p-0 print:shadow-none`}>
      {/* Top Status Bar */}
      <MobileStatusBar className="lg:hidden print:hidden" />

      <DesktopReports
        month={month}
        setMonth={setMonth}
        availableMonths={availableMonths}
        labourId={labourId}
        setLabourId={setLabourId}
        loading={loading}
        error={error}
        report={report}
        single={single}
        singleDays={singleDays}
        singleTxns={singleTxns}
        downloadPdf={downloadPdf}
        downloadSlip={downloadSlip}
      />

      {/* Header: Back (<) | Reports */}
      <div className="flex items-center justify-between px-5 pt-1 pb-2 lg:hidden print:hidden">
        <button
          type="button"
          onClick={() => navigate('/dashboard')}
          className="-ml-2 flex size-10 items-center justify-center rounded-full text-slate-800 transition active:scale-95 hover:bg-slate-100"
          aria-label={t('common.back')}
        >
          <ChevronLeft className="size-6" strokeWidth={2.5} />
        </button>

        <h1 className="text-[20px] font-black tracking-tight text-slate-900">
          {t('nav.reports') || 'Reports'}
        </h1>

        <div className="w-8" />
      </div>

      {/* Main Content shifted downward to reduce empty bottom gap */}
      <div className="flex-1 px-4 pt-6 space-y-5 lg:hidden print:hidden">
        {/* Month selector: arrows step one month, the dropdown jumps to any of the last 24 months */}
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => monthIndex < availableMonths.length - 1 && setMonth(availableMonths[monthIndex + 1].key)}
            disabled={monthIndex >= availableMonths.length - 1}
            className="flex size-13 shrink-0 items-center justify-center rounded-2xl border border-slate-200 bg-white text-slate-700 shadow-sm shadow-slate-100 transition active:scale-95 hover:bg-slate-50 disabled:opacity-40"
            aria-label={t('rep.prevMonth')}
            title={t('rep.prevMonth')}
          >
            <ChevronLeft className="size-5.5" strokeWidth={2.5} />
          </button>
          <div className="relative flex h-13 min-w-0 flex-1 items-center rounded-2xl border border-slate-200 bg-white px-4 shadow-sm shadow-slate-100 transition hover:bg-slate-50">
            <Calendar className="size-5 text-slate-500 mr-2.5 shrink-0" />
            <select
              value={month}
              onChange={(e) => setMonth(e.target.value)}
              className="h-full w-full min-w-0 bg-transparent text-[16.5px] font-extrabold text-slate-900 outline-none cursor-pointer appearance-none pr-7"
              aria-label={t('rep.month')}
            >
              {availableMonths.map((m) => (
                <option key={m.key} value={m.key}>
                  {m.label}
                </option>
              ))}
            </select>
            <ChevronDown className="size-5 text-slate-400 absolute right-3.5 pointer-events-none" />
          </div>
          <button
            type="button"
            onClick={() => monthIndex > 0 && setMonth(availableMonths[monthIndex - 1].key)}
            disabled={monthIndex <= 0}
            className="flex size-13 shrink-0 items-center justify-center rounded-2xl border border-slate-200 bg-white text-slate-700 shadow-sm shadow-slate-100 transition active:scale-95 hover:bg-slate-50 disabled:opacity-40"
            aria-label={t('rep.nextMonth')}
            title={t('rep.nextMonth')}
          >
            <ChevronRight className="size-5.5" strokeWidth={2.5} />
          </button>
        </div>

        {/* Labourer filter selector with increased font size */}
        <div className="relative">
          <select
            value={labourId}
            onChange={(e) => setLabourId(e.target.value)}
            className="h-13 w-full rounded-2xl border border-slate-200 bg-white px-4 text-[17px] font-bold text-slate-800 outline-none shadow-sm shadow-slate-100 cursor-pointer appearance-none pr-9"
          >
            <option value="all">{t('rep.allSummary')}</option>
            {[...data.labourers].sort((a, b) => a.name.localeCompare(b.name)).map((l) => (
              <option key={l.id} value={l.id}>
                {l.name} ({l.id})
              </option>
            ))}
          </select>
          <ChevronDown className="size-5 text-slate-400 absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none" />
        </div>

        {loading ? (
          <div className="flex h-64 items-center justify-center">
            <Loader2 className="size-8 animate-spin text-[#16a34a]" />
          </div>
        ) : error ? (
          <div className="p-4 text-center text-sm text-red-600 bg-red-50 rounded-xl">{error}</div>
        ) : (
          <>
            {/* 3 Summary Cards in a row: Full Day | Half Day | Absent */}
            <div className="grid grid-cols-3 gap-3 text-center">
              {/* Full Day */}
              <div className="rounded-2xl bg-[#e8f7ee] p-4 shadow-sm shadow-green-100/50">
                <span className="block text-[24px] font-black text-[#16a34a]">
                  {tt.full}
                </span>
                <span className="text-[13px] font-bold text-slate-600">
                  {t('rep.present') || 'Full Day'}
                </span>
              </div>

              {/* Half Day */}
              <div className="rounded-2xl bg-[#fff4e8] p-4 shadow-sm shadow-orange-100/50">
                <span className="block text-[24px] font-black text-amber-600">
                  {tt.half}
                </span>
                <span className="text-[13px] font-bold text-slate-600">
                  {t('rep.half') || 'Half Day'}
                </span>
              </div>

              {/* Absent */}
              <div className="rounded-2xl bg-[#fee2e2] p-4 shadow-sm shadow-red-100/50">
                <span className="block text-[24px] font-black text-[#ef4444]">
                  {tt.absent}
                </span>
                <span className="text-[13px] font-bold text-slate-600">
                  {t('rep.absent') || 'Absent'}
                </span>
              </div>
            </div>

            {/* Extra Hours Banner Card */}
            <div className="rounded-2xl bg-[#e8f7ee] p-5 text-center shadow-sm shadow-green-100/40">
              <span className="text-[14px] font-semibold text-slate-600 block">
                {t('rep.extra') || 'Extra Hours'}
              </span>
              <span className="text-[24px] font-black text-[#16a34a] mt-0.5 block">
                {t('common.hrs', { n: tt.extraHours || 0 })}
              </span>
            </div>

            {/* Download PDF Pill Button */}
            <button
              type="button"
              onClick={downloadPdf}
              className="flex h-13.5 w-full items-center justify-center gap-2 rounded-full bg-[#16a34a] text-[16.5px] font-bold text-white shadow-md shadow-green-700/20 transition-transform active:scale-[0.98] hover:bg-[#15803d]"
            >
              <Download className="size-5" />
              <span>{t('rep.pdf') || 'Download PDF'}</span>
            </button>

            {/* Additional Slip button for single labourer */}
            {single && (
              <button
                type="button"
                onClick={downloadSlip}
                className="flex h-12 w-full items-center justify-center gap-2 rounded-full border-2 border-[#16a34a] bg-white text-[15px] font-bold text-[#16a34a] shadow-sm transition hover:bg-green-50 active:scale-98"
              >
                <ReceiptText className="size-4.5" />
                <span>{t('rep.slip') || 'Download Salary Slip'}</span>
              </button>
            )}

            {/* Graphic Illustration at bottom */}
            <ReportReadyGraphic t={t} />
          </>
        )}
      </div>
    </div>
  )
}

/** Laptop / desktop reports: filters, print / PDF, totals, money breakdown and a labourer-wise table */
function DesktopReports({ month, setMonth, availableMonths, labourId, setLabourId, loading, error, report, single, singleDays, singleTxns, downloadPdf, downloadSlip }) {
  const { data } = useData()
  const { t, monthName } = useLang()
  const tt = report?.totals || { full: 0, half: 0, hourly: 0, absent: 0, extraHours: 0, opening: 0, wages: 0, advances: 0, payments: 0, closing: 0 }
  const rows = report?.rows || []

  const select =
    'h-13 w-full cursor-pointer appearance-none rounded-xl border border-slate-200 bg-white px-4 pr-10 text-[16px] font-semibold text-slate-900 outline-none transition focus:border-[#16a34a] focus:ring-2 focus:ring-green-500/20'

  const COUNTS = [
    { label: t('rep.present'), value: tt.full, cls: 'bg-green-50 text-green-700' },
    { label: t('rep.half'), value: tt.half, cls: 'bg-amber-50 text-amber-700' },
    { label: t('rep.hourly'), value: tt.hourly || 0, cls: 'bg-blue-50 text-blue-700' },
    { label: t('rep.absent'), value: tt.absent, cls: 'bg-red-50 text-red-600' },
  ]

  return (
    <div className="hidden lg:block print:block">
      <div className="print:hidden">
        <DesktopHeader title={t('nav.reports')} subtitle={t('rep.subtitle')} />
      </div>

      {/* Filters */}
      <div className="grid grid-cols-2 gap-5 rounded-2xl border border-slate-200/70 bg-white p-6 shadow-sm print:hidden">
        <label className="block">
          <span className="mb-2 block text-[15px] font-bold text-slate-700">{t('rep.month')}</span>
          <span className="relative block">
            <select value={month} onChange={(e) => setMonth(e.target.value)} className={select}>
              {availableMonths.map((m) => (
                <option key={m.key} value={m.key}>{m.label}</option>
              ))}
            </select>
            <Calendar className="pointer-events-none absolute right-4 top-1/2 size-5 -translate-y-1/2 text-slate-500" />
          </span>
        </label>
        <label className="block">
          <span className="mb-2 block text-[15px] font-bold text-slate-700">{t('rep.labourer')}</span>
          <span className="relative block">
            <select value={labourId} onChange={(e) => setLabourId(e.target.value)} className={select}>
              <option value="all">{t('rep.all')}</option>
              {[...data.labourers].sort((a, b) => a.name.localeCompare(b.name)).map((l) => (
                <option key={l.id} value={l.id}>{l.name} ({l.id})</option>
              ))}
            </select>
            <ChevronDown className="pointer-events-none absolute right-4 top-1/2 size-5 -translate-y-1/2 text-slate-500" />
          </span>
        </label>
      </div>

      {/* Print / PDF / Slip */}
      <div className={`mt-5 grid gap-5 print:hidden ${single ? 'grid-cols-3' : 'grid-cols-2'}`}>
        <button
          type="button"
          onClick={() => window.print()}
          className="flex h-24 flex-col items-center justify-center gap-1.5 rounded-2xl border border-slate-200 bg-white text-[17px] font-bold text-slate-800 shadow-sm transition hover:bg-slate-50 active:scale-[0.99]"
        >
          <Printer className="size-6" /> {t('rep.print')}
        </button>
        <button
          type="button"
          onClick={downloadPdf}
          className="flex h-24 flex-col items-center justify-center gap-1.5 rounded-2xl bg-[#16a34a] text-[17px] font-bold text-white shadow-md shadow-green-700/20 transition hover:bg-[#15803d] active:scale-[0.99]"
        >
          <Download className="size-6" /> {t('rep.pdf')}
        </button>
        {single && (
          <button
            type="button"
            onClick={downloadSlip}
            className="flex h-24 flex-col items-center justify-center gap-1.5 rounded-2xl border-2 border-[#16a34a] bg-white text-[17px] font-bold text-[#16a34a] shadow-sm transition hover:bg-green-50 active:scale-[0.99]"
          >
            <ReceiptText className="size-6" /> {t('rep.slip')}
          </button>
        )}
      </div>
      <p className="mt-2.5 text-[13px] font-medium text-slate-500 print:hidden">{t('rep.pdfNote')}</p>

      <h2 className="mt-7 text-[22px] font-extrabold text-slate-900">
        {single ? single.name : t('rep.all')} – {monthName(month)}
      </h2>

      {loading ? (
        <div className="flex h-64 items-center justify-center">
          <Loader2 className="size-8 animate-spin text-[#16a34a]" />
        </div>
      ) : error ? (
        <div className="mt-4 rounded-xl bg-red-50 p-4 text-center text-sm text-red-600">{error}</div>
      ) : (
        <>
          <div className="mt-4 grid grid-cols-4 gap-5">
            {COUNTS.map(({ label, value, cls }) => (
              <div key={label} className={`rounded-2xl p-5 text-center ${cls}`}>
                <span className="block text-[30px] font-black leading-tight">{value}</span>
                <span className="text-[15px] font-bold">{label}</span>
              </div>
            ))}
          </div>

          <div className="mt-5 rounded-2xl border border-slate-200/70 bg-white px-6 py-4 text-[16px] text-slate-600 shadow-sm">
            {t('rep.extra')}: <span className="font-bold text-slate-900">{t('common.hrs', { n: tt.extraHours || 0 })}</span>
          </div>

          {/* Money breakdown */}
          <div className="mt-5 divide-y divide-slate-100 overflow-hidden rounded-2xl border border-slate-200/70 bg-white text-[16px] shadow-sm">
            <div className="flex items-center justify-between px-6 py-4">
              <span className="text-slate-600">{t('rep.prev')}</span>
              <span className="font-bold text-slate-900">{formatINR(tt.opening || 0)}</span>
            </div>
            <div className="flex items-center justify-between px-6 py-4">
              <span className="text-slate-600">+ {t('rep.wages')}</span>
              <span className="font-bold text-green-700">{formatINR(tt.wages || 0)}</span>
            </div>
            <div className="flex items-center justify-between px-6 py-4">
              <span className="text-slate-600">− {t('rep.advances')}</span>
              <span className="font-bold text-orange-600">{formatINR(tt.advances || 0)}</span>
            </div>
            <div className="flex items-center justify-between px-6 py-4">
              <span className="text-slate-600">− {t('rep.payments')}</span>
              <span className="font-bold text-slate-900">{formatINR(tt.payments || 0)}</span>
            </div>
            <div className="flex items-center justify-between bg-slate-50 px-6 py-4">
              <span className="font-bold text-slate-900">{t('rep.due')}</span>
              <span className="text-[20px] font-black text-slate-900">{formatINR(tt.closing || 0)}</span>
            </div>
          </div>
          <p className="mt-2.5 text-[13px] font-medium text-slate-500">{t('rep.formula')}</p>

          {rows.length === 0 ? (
            <div className="mt-6 rounded-2xl border border-slate-200/70 bg-white p-10 text-center shadow-sm">
              <FileText className="mx-auto size-10 text-slate-300" />
              <p className="mt-3 font-bold text-slate-800">{t('rep.none')}</p>
              <p className="mt-1 text-sm text-slate-500">{t('rep.noneMsg')}</p>
            </div>
          ) : single ? (
            <div className="mt-6 grid grid-cols-2 items-start gap-6">
              <section className="overflow-hidden rounded-2xl border border-slate-200/70 bg-white shadow-sm">
                <h3 className="border-b border-slate-100 px-6 py-4 text-[17px] font-extrabold text-slate-900">{t('rep.dayWise')}</h3>
                {singleDays.length === 0 ? (
                  <p className="p-6 text-center text-sm text-slate-500">{t('prof.noHistory')}</p>
                ) : (
                  <ul className="divide-y divide-slate-100 text-[15px]">
                    {singleDays.map((h) => (
                      <li key={h.date} className="flex items-center justify-between px-6 py-3">
                        <span className="text-slate-700">{formatDate(h.date)}</span>
                        <span className="flex items-center gap-3">
                          <DayBadge entry={h.rec} />
                          <span className="w-20 text-right font-bold text-slate-900">{formatINR(h.earned)}</span>
                        </span>
                      </li>
                    ))}
                  </ul>
                )}
              </section>
              <section className="overflow-hidden rounded-2xl border border-slate-200/70 bg-white shadow-sm">
                <h3 className="border-b border-slate-100 px-6 py-4 text-[17px] font-extrabold text-slate-900">{t('rep.txns')}</h3>
                {singleTxns.length === 0 ? (
                  <p className="p-6 text-center text-sm text-slate-500">{t('tx.noneMsg')}</p>
                ) : (
                  <ul className="divide-y divide-slate-100 text-[15px]">
                    {singleTxns.map((x) => (
                      <li key={x.id} className="flex items-center justify-between px-6 py-3">
                        <span>
                          <span className="block font-bold text-slate-900">{t(`type.${x.type}`)}</span>
                          <span className="text-[13px] text-slate-500">{formatDate(x.date)}</span>
                        </span>
                        <span className={`font-black ${x.type === 'payment' ? 'text-slate-900' : 'text-orange-600'}`}>− {formatINR(x.amount)}</span>
                      </li>
                    ))}
                  </ul>
                )}
              </section>
            </div>
          ) : (
            <section className="mt-6 overflow-hidden rounded-2xl border border-slate-200/70 bg-white shadow-sm">
              <h3 className="border-b border-slate-100 px-6 py-4 text-[17px] font-extrabold text-slate-900">{t('web.perLabourer')}</h3>
              <div className="overflow-x-auto">
                <table className="w-full text-[14.5px]">
                  <thead className="bg-slate-50 text-left text-[12.5px] font-bold uppercase tracking-wide text-slate-500">
                    <tr>
                      <th className="px-6 py-3">{t('rep.labourer')}</th>
                      <th className="px-3 py-3 text-center">{t('rep.present')}</th>
                      <th className="px-3 py-3 text-center">{t('rep.half')}</th>
                      <th className="px-3 py-3 text-center">{t('rep.absent')}</th>
                      <th className="px-3 py-3 text-right">{t('rep.prev')}</th>
                      <th className="px-3 py-3 text-right">{t('rep.wages')}</th>
                      <th className="px-3 py-3 text-right">{t('rep.advances')}</th>
                      <th className="px-3 py-3 text-right">{t('rep.payments')}</th>
                      <th className="px-6 py-3 text-right">{t('rep.due')}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {rows.map((r) => (
                      <tr key={r.labour.id} className="hover:bg-slate-50/70">
                        <td className="px-6 py-3">
                          <button type="button" onClick={() => setLabourId(r.labour.id)} className="text-left print:pointer-events-none">
                            <span className="block font-bold text-slate-900 hover:text-green-700">{r.labour.name}</span>
                            <span className="text-[12.5px] text-slate-500">{r.labour.id}</span>
                          </button>
                        </td>
                        <td className="px-3 py-3 text-center font-semibold text-green-700">{r.full}</td>
                        <td className="px-3 py-3 text-center font-semibold text-amber-700">{r.half}</td>
                        <td className="px-3 py-3 text-center font-semibold text-red-600">{r.absent}</td>
                        <td className="px-3 py-3 text-right text-slate-700">{formatINR(r.opening)}</td>
                        <td className="px-3 py-3 text-right font-semibold text-green-700">{formatINR(r.wages)}</td>
                        <td className="px-3 py-3 text-right text-orange-600">{formatINR(r.advances)}</td>
                        <td className="px-3 py-3 text-right text-slate-700">{formatINR(r.payments)}</td>
                        <td className="px-6 py-3 text-right font-black text-slate-900">{formatINR(r.closing)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>
          )}
        </>
      )}
    </div>
  )
}
