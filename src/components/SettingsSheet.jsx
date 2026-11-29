import { useEffect, useRef, useState } from 'react'
import { Download, Upload, LogOut, KeyRound } from 'lucide-react'
import ChangePasswordForm from './ChangePasswordForm'
import { useAuth } from '../context/AuthContext'
import Modal from './Modal'
import { Button } from './ui'
import { LanguageSwitch } from './Header'
import { Stepper } from './AttendanceList'
import { useData } from '../context/DataContext'
import { useLang } from '../i18n/LanguageContext'
import { useConfirm } from './ConfirmationDialog'
import { useToast } from './Toast'
import { makeBackup, readBackup } from '../utils/backup'
import { formatDateTime, todayISO } from '../utils/dateUtils'

const LAST_BACKUP_KEY = 'sahil-contractor:last-backup'

export default function SettingsSheet({ open, onClose }) {
  const { data, updateHoursPerDay, restoreData } = useData()
  const { t } = useLang()
  const { logout } = useAuth()
  const confirm = useConfirm()
  const toast = useToast()
  const [hours, setHours] = useState(data.settings.hoursPerDay)
  const fileRef = useRef(null)
  const [passwordOpen, setPasswordOpen] = useState(false)
  const [lastBackup, setLastBackup] = useState(() => {
    try {
      return localStorage.getItem(LAST_BACKUP_KEY)
    } catch {
      return null
    }
  })

  useEffect(() => {
    if (open) setHours(data.settings.hoursPerDay)
  }, [open, data.settings.hoursPerDay])

  const saveHours = async () => {
    if (!(hours >= 1 && hours <= 24)) return toast.error(t('set.hoursErr'))
    if (!(await updateHoursPerDay(hours))) return
    toast.success(t('set.hoursSaved', { n: hours }))
  }

  const confirmLogout = async () => {
    const ok = await confirm({ title: t('auth.logout'), message: t('auth.logoutMsg'), confirmText: t('auth.logout'), danger: true })
    if (ok) logout()
  }

  // ---------- Backup ----------
  const onDownload = () => {
    const file = `Labour-Register-Backup-${todayISO()}.json`
    try {
      const blob = new Blob([makeBackup(data)], { type: 'application/json' })
      const url = URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = file
      document.body.appendChild(a)
      a.click()
      a.remove()
      setTimeout(() => URL.revokeObjectURL(url), 2000)
      const stamp = formatDateTime(Date.now())
      try {
        localStorage.setItem(LAST_BACKUP_KEY, stamp)
      } catch {
        /* ignore */
      }
      setLastBackup(stamp)
      toast.success(t('set.downloaded', { file }))
    } catch (err) {
      console.error(err)
      toast.error(t('set.downloadFail'))
    }
  }

  const onPickFile = async (e) => {
    const file = e.target.files?.[0]
    e.target.value = '' // allow picking the same file again later
    if (!file) return
    if (file.size > 20 * 1024 * 1024) return toast.error(t('set.badFile'))
    const backup = readBackup(await file.text())
    if (!backup) return toast.error(t('set.badFile'))
    const d = backup.data
    const ok = await confirm({
      title: t('set.restoreTitle'),
      message: t('set.restoreMsg', {
        date: backup.exportedAt ? formatDateTime(Date.parse(backup.exportedAt)) : '—',
        n: d.labourers.length,
        d: Object.keys(d.attendance).length,
        t: d.transactions.length,
      }),
      confirmText: t('set.restoreYes'),
      danger: true,
    })
    if (!ok) return
    if (!(await restoreData(d))) return
    toast.success(t('set.restored'))
    onClose()
  }

  return (
    <Modal open={open} onClose={onClose} title={t('set.title')}>
      <div className="space-y-6">
        {/* 1. Language Option: Hindi, English, Punjabi */}
        <section className="rounded-2xl border border-slate-100 bg-slate-50/70 p-4">
          <h3 className="mb-2.5 text-base font-bold text-slate-800">{t('set.language')}</h3>
          <LanguageSwitch />
        </section>

        {/* 2. Working Hours */}
        <section className="rounded-2xl border border-slate-100 bg-slate-50/70 p-4">
          <h3 className="text-base font-bold text-slate-800">{t('set.hours')}</h3>
          <p className="mb-3 mt-0.5 text-xs leading-relaxed text-slate-500">{t('set.hoursHint')}</p>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <Stepper value={hours} min={1} max={24} label={t('set.hours')} t={t} onChange={setHours} />
            <Button variant="secondary" onClick={saveHours} disabled={hours === data.settings.hoursPerDay}>
              {t('set.saveHours')}
            </Button>
          </div>
        </section>

        {/* 3. Backup */}
        <section className="rounded-2xl bg-green-50/80 p-4 border border-green-100">
          <h3 className="text-base font-bold text-slate-800">{t('set.backup')}</h3>
          <p className="mb-3 mt-0.5 text-xs text-slate-600">{t('set.backupHint')}</p>
          <div className="grid gap-2.5">
            <Button icon={Download} onClick={onDownload}>{t('set.download')}</Button>
            <Button variant="secondary" icon={Upload} onClick={() => fileRef.current?.click()}>{t('set.restore')}</Button>
            <input ref={fileRef} type="file" accept=".json,application/json" className="hidden" onChange={onPickFile} data-testid="restore-input" />
          </div>
          {lastBackup && <p className="mt-2 text-xs text-slate-500">{t('set.lastBackup', { date: lastBackup })}</p>}
        </section>

        {/* 4. Security: change password */}
        <section className="rounded-2xl border border-slate-100 bg-slate-50/70 p-4">
          <h3 className="text-base font-bold text-slate-800">{t('set.security')}</h3>
          <p className="mb-3 mt-0.5 text-xs text-slate-500">{t('set.securityHint')}</p>
          <Button variant="secondary" icon={KeyRound} className="w-full" onClick={() => setPasswordOpen(true)}>
            {t('pw.title')}
          </Button>
          <ChangePasswordForm open={passwordOpen} onClose={() => setPasswordOpen(false)} />
        </section>

        {/* 5. Logout at the very bottom (asks first) */}
        <Button variant="dangerOutline" icon={LogOut} className="w-full" onClick={confirmLogout}>
          {t('auth.logout')}
        </Button>
      </div>
    </Modal>
  )
}
