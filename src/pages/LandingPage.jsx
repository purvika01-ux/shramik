import { ArrowRight } from 'lucide-react'
import { WorkerLogo } from '../components/Illustrations'
import MobileStatusBar from '../components/MobileStatusBar'
import DesktopLanding from '../components/DesktopLanding'
import { useLang } from '../i18n/LanguageContext'
import { LANGUAGES } from '../i18n/translations'

/**
 * Landing Page - Matching reference image with clean notification bar spacing,
 * crisp HD illustration (no dots/bars), and adjusted font sizes.
 */
export default function LandingPage({ goTo }) {
  const { t, lang, setLang } = useLang()
  const login = () => goTo('login')
  const register = () => goTo('register')

  return (
    <>
    {/* Laptop / desktop landing page */}
    <DesktopLanding goTo={goTo} />

    {/* Phone landing page (unchanged) */}
    <div className="mx-auto flex min-h-[100svh] w-full max-w-md flex-col justify-between bg-white text-slate-900 shadow-xl sm:my-2 sm:min-h-[868px] sm:rounded-[36px] sm:border sm:border-slate-200 overflow-hidden lg:hidden">
      {/* Notification bar space at top (clean, exact height preserved) */}
      <MobileStatusBar />

      {/* Main content */}
      <div className="flex flex-1 flex-col px-6 pt-1">
        {/* Logo and Brand with slightly increased font sizes */}
        <div className="flex items-center gap-2.5">
          <WorkerLogo className="size-11 shrink-0" />
          <div className="min-w-0 flex-1 leading-tight">
            <h2 className="text-[24px] font-extrabold tracking-tight text-[#15803d]">
              Shramik<span className="text-[#16a34a]">Khata</span>
            </h2>
            <p className="text-[14px] font-semibold text-slate-600">{t('app.subtitle')}</p>
          </div>

          {/* Language switch so the page can be read in Hindi or Punjabi before signing up */}
          <div className="flex shrink-0 self-start rounded-full border border-slate-200 bg-slate-50 p-0.5" role="radiogroup" aria-label={t('set.language')}>
            {LANGUAGES.map((l) => {
              const active = lang === l.code
              return (
                <button
                  key={l.code}
                  type="button"
                  role="radio"
                  aria-checked={active}
                  onClick={() => setLang(l.code)}
                  title={l.label}
                  className={`h-7.5 min-w-7.5 rounded-full px-1.5 text-[13.5px] font-bold transition active:scale-95 ${
                    active ? 'bg-[#16a34a] text-white shadow-xs' : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {l.short}
                </button>
              )
            })}
          </div>
        </div>

        {/* Hero headline with slightly increased font sizes */}
        <div className="mt-6">
          <h1 className="text-[37px] font-black leading-[1.14] tracking-tight text-slate-900">
            {t('land.heroA')}
            <br />
            <span className="text-[#16a34a]">{t('land.heroB')}</span>
            <br />
            {t('land.heroC')}
          </h1>
          <p className="mt-3 text-[16.5px] leading-relaxed text-slate-600 font-medium">
            {t('land.heroText')}
          </p>
        </div>

        {/* Enhanced high-resolution labour illustration without dots */}
        <div className="relative -mx-6 mt-1 min-h-[220px] flex-1 overflow-hidden">
          <img
            src="/landing-hero.webp"
            alt="Contractor with a clipboard talking to a worker at a building site"
            width="1086"
            height="1448"
            className="absolute left-0 top-0 -mt-[21.6%] h-auto w-full max-w-none select-none sm:-mt-[22.1%]"
            // The top ~22% of the picture is empty sky: skip it (percent margins follow the width), keep the crane tip, and let the box cut only below the hands
            draggable="false"
          />
        </div>
      </div>

      {/* Bottom CTA Buttons */}
      <div className="relative z-20 px-6 pb-6 pt-2">
        <button
          type="button"
          onClick={register}
          className="flex h-13.5 w-full items-center justify-center gap-2 rounded-full bg-[#16a34a] text-[17px] font-bold text-white shadow-md shadow-green-700/20 transition-transform active:scale-[0.98] hover:bg-[#15803d]"
        >
          <span>{t('land.getStarted')}</span>
          <ArrowRight className="size-5" />
        </button>

        <button
          type="button"
          onClick={login}
          className="mt-2 flex h-10 w-full items-center justify-center text-[16px] font-bold text-slate-700 transition-colors hover:text-slate-900 active:opacity-75"
        >
          {t('auth.login')}
        </button>
      </div>
    </div>
    </>
  )
}
