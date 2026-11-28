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
    <div className="mx-auto flex min-h-[100svh] w-full max-w-md flex-col bg-[#f8faf9] text-slate-900 shadow-xl sm:my-4 sm:min-h-[844px] sm:rounded-[36px] sm:border sm:border-slate-200 overflow-hidden relative pb-10">
      {/* Top Status Bar */}
      <MobileStatusBar />

      {/* Header: Back (<) | Reports */}
      <div className="flex items-center justify-between px-5 pt-1 pb-2">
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
      <div className="flex-1 px-4 pt-6 space-y-5">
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
