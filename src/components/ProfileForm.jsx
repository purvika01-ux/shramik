import { useEffect, useState } from 'react'
import Modal from './Modal'
import { Button, Field, Input } from './ui'
import { useAuth } from '../context/AuthContext'
import { useLang } from '../i18n/LanguageContext'
import { useToast } from './Toast'
import { errorMessage } from '../api/axios'

/** Contractor edits their own name, email and mobile number */
export default function ProfileForm({ open, onClose }) {
  const { user, updateProfile } = useAuth()
  const { t } = useLang()
  const toast = useToast()
  const [form, setForm] = useState({ name: '', email: '', mobile: '' })
  const [errors, setErrors] = useState({})
  const [saving, setSaving] = useState(false)

  // Fill the form with the current details each time it opens
  useEffect(() => {
    if (open) {
      setForm({ name: user.name, email: user.email, mobile: user.mobile || '' })
      setErrors({})
    }
  }, [open, user])

  const set = (key) => (e) => setForm((f) => ({ ...f, [key]: e.target.value }))

  const validate = () => {
    const e = {}
    if (!form.name.trim()) e.name = t('cprof.err.name')
    if (!/^\S+@\S+\.\S+$/.test(form.email.trim())) e.email = t('cprof.err.email')
    if (!/^[6-9]\d{9}$/.test(form.mobile)) e.mobile = t('cprof.err.mobile')
    return e
  }

  const submit = async (ev) => {
    ev?.preventDefault()
    const e = validate()
    setErrors(e)
    if (Object.keys(e).length) return

    setSaving(true)
    try {
      await updateProfile({ name: form.name.trim(), email: form.email.trim(), mobile: form.mobile })
      toast.success(t('cprof.saved'))
      onClose()
    } catch (err) {
      toast.error(errorMessage(err))
    } finally {
      setSaving(false)
    }
  }

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={t('cprof.edit')}
      footer={
        <>
          <Button variant="secondary" size="lg" className="flex-1" onClick={onClose}>{t('common.cancel')}</Button>
          <Button size="lg" className="flex-1" onClick={submit} disabled={saving}>{saving ? t('auth.wait') : t('cprof.save')}</Button>
        </>
      }
    >
      <form onSubmit={submit} className="space-y-4" noValidate>
        <Field label={t('cprof.name')} required error={errors.name}>
          <Input value={form.name} onChange={set('name')} error={errors.name} maxLength={60} autoComplete="name" />
        </Field>
        <Field label={t('cprof.email')} required error={errors.email} hint={t('cprof.emailHint')}>
          <Input type="email" inputMode="email" value={form.email} onChange={set('email')} error={errors.email} autoComplete="email" />
        </Field>
        <Field label={t('cprof.mobile')} required error={errors.mobile}>
          <Input
            type="tel"
            inputMode="numeric"
            value={form.mobile}
            onChange={(e) => setForm((f) => ({ ...f, mobile: e.target.value.replace(/\D/g, '').slice(0, 10) }))}
            placeholder="98XXXXXXXX"
            error={errors.mobile}
          />
        </Field>
        {/* lets Enter submit the form */}
        <button type="submit" className="hidden" />
      </form>
    </Modal>
  )
}
