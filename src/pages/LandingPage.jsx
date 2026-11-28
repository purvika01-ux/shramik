import { ArrowRight } from 'lucide-react'
import { WorkerLogo } from '../components/Illustrations'
import MobileStatusBar from '../components/MobileStatusBar'
import { useLang } from '../i18n/LanguageContext'

/**
 * Landing Page - Matching reference image with clean notification bar spacing,
 * crisp HD illustration (no dots/bars), and adjusted font sizes.
 */
export default function LandingPage({ goTo }) {
  const { t } = useLang()
  const login = () => goTo('login')
  const register = () => goTo('register')

  return (
    <div className="mx-auto flex min-h-[100svh] w-full max-w-md flex-col justify-between bg-white text-slate-900 shadow-xl sm:my-4 sm:min-h-[844px] sm:rounded-[36px] sm:border sm:border-slate-200 overflow-hidden">
      {/* Notification bar space at top (clean, exact height preserved) */}
      <MobileStatusBar />

      {/* Main content */}
      <div className="flex flex-1 flex-col px-6 pt-1">
        {/* Logo and Brand with slightly increased font sizes */}
        <div className="flex items-center gap-3.5">
          <WorkerLogo className="size-13 shrink-0" />
          <div className="min-w-0 leading-tight">
            <h2 className="text-[27px] font-extrabold tracking-tight text-[#15803d]">
              Shramik<span className="text-[#16a34a]">Khata</span>
            </h2>
            <p className="text-[14.5px] font-semibold text-slate-600">
              Digital Labour Register
            </p>
          </div>
        </div>

        {/* Hero headline with slightly increased font sizes */}
        <div className="mt-7">
          <h1 className="text-[37px] font-black leading-[1.14] tracking-tight text-slate-900">
            Manage Your
            <br />
            <span className="text-[#16a34a]">Labour Workforce</span>
            <br />
            Easily
          </h1>
          <p className="mt-3 text-[16.5px] leading-relaxed text-slate-600 font-medium">
            Track attendance, calculate wages and keep your records safe.
          </p>
        </div>

        {/* Enhanced high-resolution labour illustration without dots */}
        <div className="relative -mx-6 mt-2 min-h-[220px] flex-1 overflow-hidden">
          <img
            src="/landing-hero.webp"
            alt="Contractor with a clipboard talking to a worker at a building site"
            width="1086"
            height="1448"
            className="absolute inset-0 h-full w-full select-none object-cover object-[50%_37%]"
            draggable="false"
          />
        </div>
      </div>

      {/* Bottom CTA Buttons */}
      <div className="relative z-20 px-6 pb-8 pt-3">
        <button
          type="button"
          onClick={register}
          className="flex h-13.5 w-full items-center justify-center gap-2 rounded-full bg-[#16a34a] text-[17px] font-bold text-white shadow-md shadow-green-700/20 transition-transform active:scale-[0.98] hover:bg-[#15803d]"
        >
          <span>Get Started</span>
          <ArrowRight className="size-5" />
        </button>

        <button
          type="button"
          onClick={login}
          className="mt-3 flex h-10 w-full items-center justify-center text-[16px] font-bold text-slate-700 transition-colors hover:text-slate-900 active:opacity-75"
        >
          Login
        </button>
      </div>
    </div>
  )
}
