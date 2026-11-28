import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { ChevronLeft, ChevronRight, Calendar as CalendarIcon, ChevronDown, CheckCheck, Loader2 } from 'lucide-react'
import AttendanceList from '../components/AttendanceList'
import MobileStatusBar from '../components/MobileStatusBar'
import { useData } from '../context/DataContext'
import { useLang } from '../i18n/LanguageContext'
import { useConfirm } from '../components/ConfirmationDialog'
import { useToast } from '../components/Toast'
import { cleanEntry, recordWage, sameEntry } from '../utils/calculations'
import { roundMoney } from '../utils/currency'
import { addDays, formatDate, todayISO } from '../utils/dateUtils'

/**
 * Mark Attendance Screen - Exactly matches Screen 6 of reference image
 */
export default function Attendance({ navigate }) {
  const { data, saveAttendance } = useData()
  const { t } = useLang()
  const confirm = useConfirm()
  const toast = useToast()
  const today = todayISO()
  const [date, setDate] = useState(today)
  const [draft, setDraft] = useState({})
  const [saving, setSaving] = useState(false)
  const dateRef = useRef(null)
  const openPicker = () => {
    try {
      dateRef.current?.showPicker()
    } catch {
      dateRef.current?.focus()
    }
  }

  // Only active labourers can be marked
  const active = useMemo(
    () => data.labourers.filter((l) => l.status === 'active').sort((a, b) => a.name.localeCompare(b.name)),
    [data.labourers]
  )
  const saved = data.attendance[date]
  const hpdNow = data.settings?.hoursPerDay || 8

  // Saved entry of each active labourer for this date
  const savedMap = useMemo(() => {
    const m = {}
    for (const l of active) {
      const rec = saved?.records?.[l.id]
      if (rec) m[l.id] = cleanEntry(rec)
    }
    return m
  }, [saved, active])

  useEffect(() => {
    setDraft(savedMap)
  }, [savedMap])

  // Saved entries keep their own wage & hours-per-day; new ones use current values
  const wageInfo = useMemo(() => {
    const m = {}
    for (const l of active) {
      const rec = saved?.records?.[l.id]
      m[l.id] = { wage: rec?.wage ?? l.dailyWage, hpd: rec?.hpd ?? hpdNow }
    }
    return m
  }, [active, saved, hpdNow])

  const dirty = useMemo(
    () => active.some((l) => !sameEntry(draft[l.id], savedMap[l.id])),
    [active, draft, savedMap]
  )

  const stats = useMemo(() => {
    let present = 0
    let absent = 0
    let wages = 0
    for (const l of active) {
      const e = draft[l.id]
      if (!e) continue
      if (e.status === 'A') absent++
      else present++
      wages += recordWage({ ...e, ...wageInfo[l.id] })
    }
    return { total: active.length, present, absent, wages: roundMoney(wages) }
  }, [active, draft, wageInfo])

  const onChange = useCallback((id, entry) => {
    setDraft((d) => ({ ...d, [id]: entry }))
  }, [])

  const changeDate = async (next) => {
    if (!next || next === date) return
    if (next > today) return toast.error(t('att.future'))
    if (dirty) {
      const ok = await confirm({
        title: t('att.leaveTitle'),
        message: t('att.leaveMsg', { date: formatDate(date) }),
        confirmText: t('att.leaveYes'),
        danger: true,
      })
      if (!ok) return
    }
    setDate(next)
  }

  const markAllPresent = () => {
    setDraft((d) =>
      Object.fromEntries(
        active.map((l) => [l.id, d[l.id]?.status === 'P' ? d[l.id] : { status: 'P', extraHours: 0 }])
      )
    )
    toast.success(t('att.allMarked', { n: active.length }))
  }

  const save = async () => {
    const missing = active.find((l) => draft[l.id]?.status === 'T' && !(Number(draft[l.id].hours) > 0))
    if (missing) return toast.error(t('att.hoursRequired', { name: missing.name }))
    if (!dirty) return saved ? toast.success(t('att.upToDate')) : toast.error(t('att.nothingMarked'))

    const entries = {}
    for (const l of active) {
      if (sameEntry(draft[l.id], savedMap[l.id])) continue
      entries[l.id] = draft[l.id] || null
    }

    setSaving(true)
    try {
      const ok = await saveAttendance(date, entries)
      if (ok) {
        toast.success(t('att.savedOk'))
      }
    } catch (err) {
      toast.error(t('att.saveFail'))
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="mx-auto flex min-h-[100svh] w-full max-w-md flex-col bg-[#f8faf9] text-slate-900 shadow-xl sm:my-4 sm:min-h-[844px] sm:rounded-[36px] sm:border sm:border-slate-200 overflow-hidden relative pb-24">
      {/* Top Status Bar */}
      <MobileStatusBar />

      {/* Header: Back (<) | Mark Attendance */}
      <div className="flex items-center justify-between px-5 pt-1 pb-2">
        <button
          type="button"
          onClick={() => navigate('/dashboard')}
          className="-ml-2 flex size-10 items-center justify-center rounded-full text-slate-800 transition active:scale-95 hover:bg-slate-100"
          aria-label={t('common.back')}
        >
          <ChevronLeft className="size-6" strokeWidth={2.5} />
        </button>

        <h1 className="text-[19px] font-black tracking-tight text-slate-900">
          {t('att.title')}
        </h1>

        <button
          type="button"
          onClick={markAllPresent}
          className="text-[14px] font-bold text-[#16a34a] hover:underline"
          title={t('att.markAll')}
        >
          {t('att.markAllShort')}
        </button>
      </div>

      <div className="flex-1 px-4">
        {/* Date Selector Pill (matching image: [CalendarIcon] 26 Nov 2026 [v]) */}
        <div className="mt-2 flex items-center justify-center gap-2">
          <button
            type="button"
            onClick={() => changeDate(addDays(date, -1))}
            className="flex size-11 shrink-0 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-700 shadow-sm shadow-slate-100 transition active:scale-95 hover:bg-slate-50"
            aria-label={t('att.prevDay')}
            title={t('att.prevDay')}
          >
            <ChevronLeft className="size-5" strokeWidth={2.5} />
          </button>
          <div className="relative">
            <button
              type="button"
              onClick={openPicker}
              className="flex h-11 items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 shadow-sm shadow-slate-100 transition hover:bg-slate-50 active:scale-98"
              aria-label={t('att.selectDate')}
            >
              <CalendarIcon className="size-4 text-slate-600" />
              <span className="text-[14px] font-bold text-slate-800">
                {date === today ? `${t('common.today')}, ` : ''}{formatDate(date)}
              </span>
              <ChevronDown className="size-4 text-slate-400" />
            </button>
            <input
              ref={dateRef}
              type="date"
              value={date}
              max={today}
              onChange={(e) => e.target.value && changeDate(e.target.value)}
              className="pointer-events-none absolute inset-0 opacity-0"
              tabIndex={-1}
              aria-hidden="true"
            />
          </div>
          <button
            type="button"
            onClick={() => changeDate(addDays(date, 1))}
            disabled={date >= today}
            className="flex size-11 shrink-0 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-700 shadow-sm shadow-slate-100 transition active:scale-95 hover:bg-slate-50 disabled:opacity-40"
            aria-label={t('att.nextDay')}
            title={t('att.nextDay')}
          >
            <ChevronRight className="size-5" strokeWidth={2.5} />
          </button>
        </div>

        {/* 3 Summary Cards in a row: Total | Present | Absent */}
        <div className="mt-4 grid grid-cols-3 gap-2.5 text-center">
          {/* Total */}
          <div className="rounded-2xl border border-slate-100 bg-white p-3 shadow-sm shadow-slate-100">
            <span className="block text-[22px] font-black text-slate-900">
              {stats.total}
            </span>
            <span className="text-[14px] font-semibold text-slate-500">
              {t('common.total')}
            </span>
          </div>

          {/* Present */}
          <div className="rounded-2xl border border-green-100 bg-[#e8f7ee] p-3 shadow-sm shadow-green-100/50">
            <span className="block text-[22px] font-black text-[#16a34a]">
              {stats.present}
            </span>
            <span className="text-[14px] font-semibold text-[#16a34a]">
              {t('att.present')}
            </span>
          </div>

          {/* Absent */}
          <div className="rounded-2xl border border-red-100 bg-[#fee2e2] p-3 shadow-sm shadow-red-100/50">
            <span className="block text-[22px] font-black text-[#ef4444]">
              {stats.absent}
            </span>
            <span className="text-[14px] font-semibold text-[#ef4444]">
              {t('att.absent')}
            </span>
          </div>
        </div>

        {/* Attendance Workers List */}
        <div className="mt-4 rounded-2xl border border-slate-100 bg-white shadow-sm shadow-slate-100 overflow-hidden">
          {active.length === 0 ? (
            <div className="p-8 text-center text-sm text-slate-500">
              {t('att.noActiveMsg')}
            </div>
          ) : (
            <AttendanceList
              labourers={active}
              draft={draft}
              wageInfo={wageInfo}
              onChange={onChange}
            />
          )}
        </div>
      </div>

      {/* Sticky Bottom Save Button */}
      <div className="fixed inset-x-0 bottom-0 z-30 mx-auto max-w-md bg-gradient-to-t from-white via-white/95 to-transparent px-4 pb-6 pt-3">
        <button
          type="button"
          onClick={save}
          disabled={saving}
          className="flex h-13 w-full items-center justify-center gap-2 rounded-full bg-[#16a34a] text-[16px] font-bold text-white shadow-lg shadow-green-700/25 transition-transform active:scale-[0.98] hover:bg-[#15803d] disabled:opacity-60"
        >
          {saving ? (
            <>
              <Loader2 className="size-5 animate-spin" />
              <span>{t('att.saving')}</span>
            </>
          ) : (
            <span>{t('att.save')}</span>
          )}
        </button>
      </div>
    </div>
  )
}
