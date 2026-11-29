import { useState } from 'react'
import { CheckCircle2, ChevronLeft, Lock, Mail, MailCheck, Phone, User, UserPlus } from 'lucide-react'
import { BrandName, LangPills } from '../components/DesktopLanding'
import { WorkerLogo, Skyline } from '../components/Illustrations'
import MobileStatusBar from '../components/MobileStatusBar'
import { PasswordInput } from '../components/ui'
import { useAuth } from '../context/AuthContext'
import { useLang } from '../i18n/LanguageContext'
import api, { errorMessage } from '../api/axios'

const MOBILE_RE = /^[6-9]\d{9}$/

/**
 * Mobile-first Frame for Auth screens:
 * - Top notification bar spacing preserved
 * - Logo and brand slightly bigger with increased font sizes
 * - Content shifted downwards to eliminate excessive bottom gap
 * - Mint skyline illustration grounding the bottom
 */
function AuthLayout({ onBack, title, subtitle, children }) {
  const { t } = useLang()
  return (
    <div className="mx-auto flex min-h-[100svh] w-full max-w-md flex-col justify-between bg-white text-slate-900 shadow-xl sm:my-4 sm:min-h-[844px] sm:rounded-[36px] sm:border sm:border-slate-200 overflow-hidden relative lg:my-0 lg:h-screen lg:min-h-0 lg:max-w-none lg:flex-row lg:rounded-none lg:border-0 lg:shadow-none">
      {/* Laptop: brand picture panel on the left */}
      <AuthSidePanel />

      <div className="flex flex-1 flex-col justify-between lg:relative lg:items-center lg:justify-start lg:overflow-y-auto lg:px-10 lg:pb-28 lg:pt-12">
      {/* Laptop: language switch at the top right */}
      <div className="absolute right-8 top-6 hidden lg:block">
        <LangPills />
      </div>

      {/* Top Notification Bar Space */}
      <MobileStatusBar className="lg:hidden" />

      {/* Main container */}
      <div className="flex flex-1 flex-col px-6 pt-2 pb-2 lg:my-auto lg:w-full lg:max-w-[460px] lg:flex-none lg:px-0 lg:py-0">
        {/* Top bar with back button */}
        <div className="flex items-center">
          <button
            type="button"
            onClick={onBack}
            className="-ml-2 flex size-11 items-center justify-center rounded-full text-slate-800 transition-colors hover:bg-slate-100 active:scale-95"
            aria-label={t('common.back')}
          >
            <ChevronLeft className="size-6" strokeWidth={2.5} />
          </button>
        </div>

        {/* Centered Logo with bigger icon and increased font size */}
        <div className="mt-3 flex flex-col items-center text-center lg:hidden">
          <WorkerLogo className="size-16" />
          <h2 className="mt-2 text-[28px] font-extrabold tracking-tight text-[#15803d] leading-tight">
            Shramik<span className="text-[#16a34a]">Khata</span>
          </h2>
          <p className="mt-0.5 text-[15px] font-semibold text-slate-600">
            {t('app.subtitle')}
          </p>
        </div>

        {/* Title & Subtitle shifted slightly below */}
        <div className="mt-7 text-left lg:mt-3">
          <h1 className="lg:text-[34px] text-[27px] font-extrabold tracking-tight text-slate-900 leading-tight">
            {title}
          </h1>
          <p className="mt-1 text-[15px] font-medium text-slate-500">
            {subtitle}
          </p>
        </div>

        {/* Form and action elements */}
        <div className="mt-6 flex-1 lg:flex-none">
          {children}
        </div>
      </div>

      {/* Skyline watermark graphic at bottom */}
      <div className="pointer-events-none relative w-full pt-3 lg:hidden">
        <Skyline className="h-24 w-full opacity-60" />
      </div>
      </div>
    </div>
  )
}

/** Left half of the login / sign-up screen on laptops */
function AuthSidePanel() {
  const { t } = useLang()
  return (
    <div className="relative hidden w-[46%] shrink-0 flex-col overflow-hidden bg-gradient-to-br from-[#16a34a] via-[#15803d] to-[#166534] px-12 pb-10 pt-10 text-white lg:flex xl:px-16">
      <div className="pointer-events-none absolute -right-24 -top-24 size-96 rounded-full bg-white/10 blur-2xl" />
      <a href="#/" className="relative flex items-center gap-3">
        <span className="grid size-13 place-items-center rounded-2xl bg-white shadow-lg">
          <WorkerLogo className="size-10" />
        </span>
        <span className="leading-tight">
          <span className="block text-[24px] font-extrabold tracking-tight">ShramikKhata</span>
          <span className="block text-[14px] font-semibold text-green-100">{t('app.subtitle')}</span>
        </span>
      </a>

      {/* Text block sits in the middle of the panel (brand stays at the top) */}
      <div className="relative my-auto pb-16">
        <h2 className="max-w-lg text-[40px] font-black leading-[1.2] tracking-tight xl:text-[46px]">{t('land.title')}</h2>
        <p className="mt-5 max-w-md text-[18px] leading-relaxed text-green-50">{t('web.authSide')}</p>
        <ul className="mt-9 space-y-4 text-[17px] font-semibold">
          {[t('land.point1'), t('land.point2'), t('land.point3')].map((p) => (
            <li key={p} className="flex items-center gap-3">
              <span className="grid size-9 shrink-0 place-items-center rounded-full bg-white/15">
                <CheckCircle2 className="size-5 text-green-100" />
              </span>
              {p}
            </li>
          ))}
        </ul>
      </div>
    </div>
  )
}

function ErrorText({ children }) {
  if (!children) return null
  return (
    <p className="rounded-xl bg-red-50 px-3.5 py-2.5 text-sm font-semibold text-red-600" role="alert">
      {children}
    </p>
  )
}

/**
 * Login and Register Pages (matching Screen 2 and Screen 3 in reference image)
 */
export default function AuthPage({ mode, goTo }) {
  const { login, register } = useAuth()
  const { t } = useLang()
  const [form, setForm] = useState({ name: '', email: '', mobile: '', password: '' })
  const [remember, setRemember] = useState(true)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const isRegister = mode === 'register'

  const set = (key) => (e) => setForm((f) => ({ ...f, [key]: e.target.value }))
  const setMobile = (e) => setForm((f) => ({ ...f, mobile: e.target.value.replace(/\D/g, '').slice(0, 10) }))

  const switchMode = () => {
    goTo(isRegister ? 'login' : 'register')
    setError('')
  }

  const submit = async (e) => {
    e.preventDefault()
    setError('')
    if (isRegister && !form.name.trim()) return setError(t('auth.err.name'))
    if (!form.email.trim()) return setError(t('fp.err.email'))
    if (isRegister && !MOBILE_RE.test(form.mobile)) return setError(t('auth.err.mobile'))
    if (!form.password) return setError(t('auth.err.pwd'))
    if (isRegister && form.password.length < 6) return setError(t('auth.err.password'))

    setLoading(true)
    try {
      if (isRegister) await register(form.name.trim(), form.email.trim(), form.mobile, form.password)
      else await login(form.email.trim(), form.password, remember)
    } catch (err) {
      setError(errorMessage(err))
      setLoading(false)
    }
  }

  return (
    <AuthLayout
      onBack={() => goTo('home')}
      title={isRegister ? t('auth.createTitle') : t('auth.welcome')}
      subtitle={isRegister ? t('auth.registerAs') : t('auth.loginContinue')}
    >
      <form onSubmit={submit} className="space-y-4" noValidate>
        {isRegister && (
          <div className="relative">
            <User className="pointer-events-none absolute left-4 top-1/2 size-5 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={form.name}
              onChange={set('name')}
              autoComplete="name"
              placeholder={t('auth.fullName')}
              className="h-13 w-full rounded-xl border border-slate-200 bg-white pl-12 pr-4 text-[15.5px] text-slate-900 placeholder:text-slate-400 outline-none transition focus:border-[#16a34a] focus:ring-2 focus:ring-green-500/20"
            />
          </div>
        )}

        {/* Email */}
        <div className="relative">
          <Mail className="pointer-events-none absolute left-4 top-1/2 size-5 -translate-y-1/2 text-slate-400" />
          <input
            type="email"
            inputMode="email"
            value={form.email}
            onChange={set('email')}
            autoComplete="email"
            placeholder={t('auth.emailAddress')}
            className="h-13 w-full rounded-xl border border-slate-200 bg-white pl-12 pr-4 text-[15.5px] text-slate-900 placeholder:text-slate-400 outline-none transition focus:border-[#16a34a] focus:ring-2 focus:ring-green-500/20"
          />
        </div>

        {/* Mobile Number */}
        {isRegister && (
          <div className="relative">
            <Phone className="pointer-events-none absolute left-4 top-1/2 size-5 -translate-y-1/2 text-slate-400" />
            <input
              type="tel"
              inputMode="numeric"
              value={form.mobile}
              onChange={setMobile}
              autoComplete="tel-national"
              placeholder={t('auth.mobile')}
              className="h-13 w-full rounded-xl border border-slate-200 bg-white pl-12 pr-4 text-[15.5px] text-slate-900 placeholder:text-slate-400 outline-none transition focus:border-[#16a34a] focus:ring-2 focus:ring-green-500/20"
            />
          </div>
        )}

        {/* Password */}
        <PasswordInput
          icon={Lock}
          value={form.password}
          onChange={set('password')}
          autoComplete={isRegister ? 'new-password' : 'current-password'}
          placeholder={t('auth.password')}
          className="h-13 text-[15.5px] border-slate-200 focus:border-[#16a34a]"
        />

        {/* Remember me & Forgot Password (Login screen only) */}
        {!isRegister && (
          <div className="flex items-center justify-between pt-1 text-[14.5px]">
            <label className="flex cursor-pointer items-center gap-2.5 select-none text-slate-700">
              <input
                type="checkbox"
                checked={remember}
                onChange={(e) => setRemember(e.target.checked)}
                className="size-4.5 rounded border-slate-300 accent-[#16a34a]"
              />
              <span className="font-semibold text-slate-800">{t('auth.remember')}</span>
            </label>
            <button
              type="button"
              onClick={() => goTo('forgot-password')}
              className="font-bold text-[#16a34a] hover:underline"
            >
              {t('auth.forgot')}
            </button>
          </div>
        )}

        <ErrorText>{error}</ErrorText>

        {/* Submit Button */}
        <button
          type="submit"
          disabled={loading}
          className="mt-3 flex h-13 w-full items-center justify-center rounded-full bg-[#16a34a] text-[16.5px] font-bold text-white shadow-md shadow-green-700/20 transition-transform active:scale-[0.98] hover:bg-[#15803d] disabled:opacity-60"
        >
          {loading ? t('auth.wait') : isRegister ? t('auth.register') : t('auth.login')}
        </button>
      </form>

      {/* Footer Switch Links */}
      {isRegister ? (
        <p className="mt-6 text-center text-[15px] font-medium text-slate-600">
          {t('auth.haveAccount')}{' '}
          <button
            type="button"
            onClick={switchMode}
            className="font-bold text-[#16a34a] hover:underline ml-1"
          >
            {t('auth.login')}
          </button>
        </p>
      ) : (
        <div className="mt-5">
          <div className="my-5 grid grid-cols-[1fr_auto_1fr] items-center gap-3">
            <div className="h-px bg-slate-200" />
            <span className="text-center text-sm font-bold text-slate-400 uppercase">
              {t('common.or')}
            </span>
            <div className="h-px bg-slate-200" />
          </div>

          <button
            type="button"
            onClick={switchMode}
            className="flex h-13 w-full items-center justify-center gap-2 rounded-xl border border-slate-300 bg-white text-[15.5px] font-bold text-slate-800 transition active:scale-[0.98] hover:bg-slate-50"
          >
            <UserPlus className="size-5 text-slate-700" />
            <span>{t('auth.createNew')}</span>
          </button>
        </div>
      )}
    </AuthLayout>
  )
}

/** Step 1: ask for the email and send a reset link */
export function ForgotPassword({ goTo }) {
  const { t } = useLang()
  const [email, setEmail] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const [sent, setSent] = useState(false)

  const submit = async (e) => {
    e.preventDefault()
    setError('')
    if (!email.trim()) return setError(t('fp.err.email'))
    setLoading(true)
    try {
      await api.post('/auth/forgot-password', { email: email.trim() })
      setSent(true)
    } catch (err) {
      setError(errorMessage(err))
    } finally {
      setLoading(false)
    }
  }

  return (
    <AuthLayout
      onBack={() => goTo('login')}
      title={t('fp.title')}
      subtitle={t('fp.hint')}
    >
      {sent ? (
        <div className="mt-4 space-y-4">
          <div className="flex gap-3 rounded-2xl bg-green-50 p-4 text-[14.5px] text-green-900 ring-1 ring-green-100" role="status">
            <MailCheck className="size-6 shrink-0 text-green-600" />
            <p>{t('fp.sent')}</p>
          </div>
          <button
            type="button"
            className="flex h-13 w-full items-center justify-center rounded-full bg-[#16a34a] text-[16px] font-bold text-white hover:bg-[#15803d]"
            onClick={() => goTo('login')}
          >
            {t('fp.back')}
          </button>
        </div>
      ) : (
        <form onSubmit={submit} className="mt-4 space-y-4" noValidate>
          <div className="relative">
            <Mail className="pointer-events-none absolute left-4 top-1/2 size-5 -translate-y-1/2 text-slate-400" />
            <input
              type="email"
              inputMode="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              autoComplete="email"
              placeholder={t('auth.emailAddress')}
              className="h-13 w-full rounded-xl border border-slate-200 bg-white pl-12 pr-4 text-[15.5px] text-slate-900 placeholder:text-slate-400 outline-none transition focus:border-[#16a34a] focus:ring-2 focus:ring-green-500/20"
            />
          </div>
          <ErrorText>{error}</ErrorText>
          <button
            type="submit"
            disabled={loading}
            className="flex h-13 w-full items-center justify-center rounded-full bg-[#16a34a] text-[16px] font-bold text-white hover:bg-[#15803d] disabled:opacity-60"
          >
            {loading ? t('auth.wait') : t('fp.send')}
          </button>
          <button
            type="button"
            className="w-full text-center text-[15px] font-bold text-[#16a34a] hover:underline pt-2"
            onClick={() => goTo('login')}
          >
            {t('fp.back')}
          </button>
        </form>
      )}
    </AuthLayout>
  )
}

/** Step 2: enter the new password from the email link */
export function ResetPassword({ token, goTo }) {
  const { t } = useLang()
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const [done, setDone] = useState(false)

  const submit = async (e) => {
    e.preventDefault()
    setError('')
    if (password.length < 6) return setError(t('auth.err.password'))
    setLoading(true)
    try {
      await api.post('/auth/reset-password', { token, password })
      setDone(true)
    } catch (err) {
      setError(errorMessage(err))
    } finally {
      setLoading(false)
    }
  }

  return (
    <AuthLayout
      onBack={() => goTo('login')}
      title={t('rp.title')}
      subtitle={t('rp.hint')}
    >
      {done ? (
        <div className="mt-4 space-y-4">
          <p className="rounded-xl bg-green-50 p-4 text-[14.5px] text-green-900 ring-1 ring-green-100">
            {t('rp.done')}
          </p>
          <button
            type="button"
            className="flex h-13 w-full items-center justify-center rounded-full bg-[#16a34a] text-[16px] font-bold text-white hover:bg-[#15803d]"
            onClick={() => goTo('login')}
          >
            {t('auth.login')}
          </button>
        </div>
      ) : (
        <form onSubmit={submit} className="mt-4 space-y-4" noValidate>
          <PasswordInput
            icon={Lock}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            autoComplete="new-password"
            placeholder={t('rp.new')}
            className="h-13 text-[15.5px]"
          />
          <ErrorText>{error}</ErrorText>
          <button
            type="submit"
            disabled={loading}
            className="flex h-13 w-full items-center justify-center rounded-full bg-[#16a34a] text-[16px] font-bold text-white hover:bg-[#15803d] disabled:opacity-60"
          >
            {loading ? t('auth.wait') : t('rp.save')}
          </button>
        </form>
      )}
    </AuthLayout>
  )
}
