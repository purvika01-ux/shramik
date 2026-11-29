import { memo, useState } from 'react'
import { Minus, Plus } from 'lucide-react'
import { formatINR } from '../utils/currency'
import { hourlyRate, recordWage } from '../utils/calculations'
import { useLang } from '../i18n/LanguageContext'

export function Stepper({ value, onChange, min = 0, max = 24 }) {
  const set = (v) => {
    const n = Math.round(Math.min(max, Math.max(min, Number(v) || 0)) * 2) / 2
    onChange(n)
  }
  return (
    <div className="flex items-center gap-1.5" role="group">
      <button
        type="button"
        onClick={() => set(value - 1)}
        disabled={value <= min}
        className="flex size-8 shrink-0 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-700 active:bg-slate-100 disabled:opacity-40"
      >
        <Minus className="size-4" />
      </button>
      <input
        type="number"
        inputMode="decimal"
        min={min}
        max={max}
        step="0.5"
        value={value}
        onFocus={(e) => e.target.select()}
        onChange={(e) => set(e.target.value)}
        className="h-8 w-12 rounded-lg border border-slate-200 bg-white text-center text-sm font-bold text-slate-900 outline-none focus:border-[#16a34a]"
      />
      <button
        type="button"
        onClick={() => set(value + 1)}
        disabled={value >= max}
        className="flex size-8 shrink-0 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-700 active:bg-slate-100 disabled:opacity-40"
      >
        <Plus className="size-4" />
      </button>
    </div>
  )
}

const TYPES = [
  { value: 'P', label: 'type.full', activeCls: 'bg-[#16a34a] text-white border-[#16a34a]' },
  { value: 'H', label: 'type.half', activeCls: 'bg-amber-500 text-white border-amber-500' },
  { value: 'T', label: 'type.hours', activeCls: 'bg-blue-600 text-white border-blue-600' },
]

/**
 * Single worker attendance row matching Screen 6 of reference image:
 * [Initials Circle] [Name]                   [ (P) ] [ (A) ]
 */
const AttendanceRow = memo(function AttendanceRow({ labour, entry, wage, hpd, onChange }) {
  const { t } = useLang()
  const [expanded, setExpanded] = useState(false)
  const status = entry?.status
  const isPresent = status === 'P' || status === 'H' || status === 'T'
  const isAbsent = status === 'A'
  const id = labour.id
  const rate = hourlyRate(wage, hpd)
  const earned = entry ? recordWage({ ...entry, wage, hpd }) : 0

  const initials = labour.name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0].toUpperCase())
    .join('')

  const handlePClick = () => {
    if (isPresent) {
      // Toggle off
      onChange(id, null)
      setExpanded(false)
    } else {
      // Set to Present (Full Day by default) and open the day-type options
      onChange(id, { status: 'P', extraHours: 0 })
      setExpanded(true)
    }
  }

  const handleAClick = () => {
    setExpanded(false)
    if (isAbsent) {
      onChange(id, null)
    } else {
      onChange(id, { status: 'A' })
    }
  }

  return (
    <div className="border-b border-slate-100 px-3.5 py-3 last:border-b-0 lg:px-6 lg:py-4">
      <div className="flex items-center justify-between gap-2">
        {/* Left: Initials + Name (when present, tapping here shows/hides the day-type options) */}
        <div
          className={`flex items-center gap-3 min-w-0 ${isPresent ? 'cursor-pointer' : ''}`}
          onClick={isPresent ? () => setExpanded((v) => !v) : undefined}
        >
          <div className="flex size-10 shrink-0 items-center justify-center rounded-full bg-slate-100 text-[13px] font-bold text-slate-700">
            {initials}
          </div>
          <div className="min-w-0">
            <p className="truncate text-[16px] font-bold text-slate-900 leading-tight">
              {labour.name}
            </p>
            {isPresent && (
              <p className="text-[12px] font-semibold text-[#16a34a] mt-0.5">
                {status === 'P' ? (entry.extraHours > 0 ? t('att.fullPlus', { n: entry.extraHours }) : t('type.full')) : status === 'H' ? t('type.half') : t('common.hrs', { n: entry.hours || 0 })} ({formatINR(earned)})
              </p>
            )}
            {isAbsent && (
              <p className="text-[12px] font-semibold text-rose-500 mt-0.5">
                {t('att.absent')}
              </p>
            )}
          </div>
        </div>

        {/* Right: Quick Action Toggles (P and A circles) */}
        <div className="flex items-center gap-2.5 shrink-0 lg:gap-3">
          {/* Laptop: wage info next to the buttons */}
          <span className="mr-3 hidden text-right text-[13px] font-medium leading-tight text-slate-500 lg:block">
            <span className="block text-[15px] font-bold text-slate-800">{formatINR(wage)}{t('common.perDay')}</span>
            {formatINR(rate)}/hr
          </span>
          {/* P Button */}
          <button
            type="button"
            onClick={handlePClick}
            className={`flex size-9 items-center justify-center rounded-full text-sm font-bold transition active:scale-90 lg:size-11 lg:text-base ${
              isPresent
                ? 'bg-[#16a34a] text-white shadow-sm'
                : 'border-2 border-slate-300 text-slate-400 hover:border-[#16a34a] hover:text-[#16a34a]'
            }`}
            aria-label={t('att.markP')}
          >
            P
          </button>

          {/* A Button */}
          <button
            type="button"
            onClick={handleAClick}
            className={`flex size-9 items-center justify-center rounded-full text-sm font-bold transition active:scale-90 lg:size-11 lg:text-base ${
              isAbsent
                ? 'bg-[#ef4444] text-white shadow-sm'
                : 'border-2 border-slate-300 text-slate-400 hover:border-red-400 hover:text-red-400'
            }`}
            aria-label={t('att.markA')}
          >
            A
          </button>

        </div>
      </div>

      {/* Expanded sub-options if present: Full Day / Half Day / By Hours + Extra Hours */}
      {isPresent && expanded && (
        <div className="mt-3 rounded-xl bg-slate-50 p-2.5 lg:ml-13 lg:max-w-xl lg:p-3">
          <div className="grid grid-cols-3 gap-1.5">
            {TYPES.map((ty) => {
              const active = status === ty.value
              return (
                <button
                  key={ty.value}
                  type="button"
                  onClick={() =>
                    onChange(
                      id,
                      ty.value === 'P'
                        ? { status: 'P', extraHours: entry.extraHours || 0 }
                        : ty.value === 'T'
                        ? { status: 'T', hours: entry.hours || Math.min(4, hpd) }
                        : { status: 'H' }
                    )
                  }
                  className={`h-9 rounded-lg border text-[13px] font-bold transition ${
                    active ? ty.activeCls : 'border-slate-200 bg-white text-slate-700'
                  }`}
                >
                  {t(ty.label)}
                </button>
              )
            })}
          </div>

          {status === 'P' && (
            <div className="mt-2.5 flex items-center justify-between text-[13px] font-semibold text-slate-700">
              <span>{t('att.extraAmt', { amt: formatINR((entry.extraHours || 0) * rate) })}</span>
              <Stepper
                value={entry.extraHours || 0}
                min={0}
                max={16}
                onChange={(v) => onChange(id, { status: 'P', extraHours: v })}
              />
            </div>
          )}

          {status === 'T' && (
            <div className="mt-2.5 flex items-center justify-between text-[13px] font-semibold text-slate-700">
              <span>{t('att.hoursWorkedShort')}</span>
              <Stepper
                value={entry.hours || 0}
                min={0}
                max={24}
                onChange={(v) => onChange(id, { status: 'T', hours: v })}
              />
            </div>
          )}
        </div>
      )}
    </div>
  )
})

export default function AttendanceList({ labourers, draft, wageInfo, onChange }) {
  return (
    <div className="divide-y divide-slate-100">
      {labourers.map((l) => (
        <AttendanceRow
          key={l.id}
          labour={l}
          entry={draft[l.id]}
          wage={wageInfo[l.id]?.wage}
          hpd={wageInfo[l.id]?.hpd}
          onChange={onChange}
        />
      ))}
    </div>
  )
}
