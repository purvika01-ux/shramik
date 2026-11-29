import { ArrowRight, CalendarCheck, CheckCircle2, ChevronDown, FileText, IndianRupee, Languages, ReceiptText, ShieldCheck, Users } from 'lucide-react'
import { WorkerLogo } from './Illustrations'
import { useLang } from '../i18n/LanguageContext'
import { LANGUAGES } from '../i18n/translations'

/** Brand name in two greens, same as the phone screens */
export function BrandName({ className = '' }) {
  return (
    <span className={`font-extrabold tracking-tight text-[#15803d] ${className}`}>
      Shramik<span className="text-[#16a34a]">Khata</span>
    </span>
  )
}

/** EN | हि | ਪੰ pill used on the public laptop pages */
export function LangPills() {
  const { t, lang, setLang } = useLang()
  return (
    <div className="flex rounded-full border border-slate-200 bg-slate-50 p-1" role="radiogroup" aria-label={t('set.language')}>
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
            className={`h-8 rounded-full px-3 text-[14px] font-bold transition ${active ? 'bg-[#16a34a] text-white shadow-xs' : 'text-slate-600 hover:text-slate-900'}`}
          >
            {l.label}
          </button>
        )
      })}
    </div>
  )
}

/**
 * Landing page for laptop / desktop screens (lg and up).
 * Phones keep the existing one-screen landing page.
 */
export default function DesktopLanding({ goTo }) {
  const { t, lang } = useLang()
  const login = () => goTo('login')
  const register = () => goTo('register')
  const scrollTo = (id) => document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' })

  const FEATURES = [
    { icon: Users, title: t('land.f.labour'), text: t('land.f.labourText'), cls: 'bg-green-50 text-green-700' },
    { icon: CalendarCheck, title: t('land.f.attendance'), text: t('land.f.attendanceText'), cls: 'bg-sky-50 text-sky-700' },
    { icon: IndianRupee, title: t('land.f.hisab'), text: t('land.f.hisabText'), cls: 'bg-orange-50 text-orange-600' },
    { icon: FileText, title: t('land.f.reports'), text: t('land.f.reportsText'), cls: 'bg-purple-50 text-purple-700' },
    { icon: ReceiptText, title: t('land.f.slip'), text: t('land.f.slipText'), cls: 'bg-amber-50 text-amber-700' },
    { icon: Languages, title: t('land.f.language'), text: t('land.f.languageText'), cls: 'bg-teal-50 text-teal-700' },
  ]
  const STEPS = [
    { title: t('land.step1'), text: t('land.step1Text') },
    { title: t('land.step2'), text: t('land.step2Text') },
    { title: t('land.step3'), text: t('land.step3Text') },
  ]

  return (
    <div className="hidden min-h-screen bg-white text-slate-900 lg:block">
      {/* Top bar */}
      <header className="sticky top-0 z-40 border-b border-slate-100 bg-white/90 backdrop-blur">
        <div className="mx-auto flex h-20 max-w-7xl items-center gap-8 px-10">
          <button type="button" onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })} className="flex items-center gap-3">
            <WorkerLogo className="size-11" />
            <span className="text-left leading-tight">
              <BrandName className="block text-[22px]" />
              <span className="block text-[13px] font-semibold text-slate-500">{t('app.subtitle')}</span>
            </span>
          </button>

          <nav className="ml-4 flex items-center gap-3 text-[15px] font-semibold text-slate-600 xl:ml-8 xl:gap-5">
            {[
              ['about', t('web.about')],
              ['features', t('web.features')],
              ['how', t('land.howTitle')],
              ['faq', t('web.faq')],
            ].map(([id, label]) => (
              <button key={id} type="button" onClick={() => scrollTo(id)} className="whitespace-nowrap rounded-lg px-3 py-2 transition hover:bg-slate-50 hover:text-slate-900">
                {label}
              </button>
            ))}
          </nav>

          <div className="ml-auto flex items-center gap-3">
            <LangPills />
            <button type="button" onClick={login} className="h-11 rounded-xl px-5 text-[15px] font-bold text-slate-700 transition hover:bg-slate-100">
              {t('auth.login')}
            </button>
            <button
              type="button"
              onClick={register}
              className="h-11 rounded-xl bg-[#16a34a] px-6 text-[15px] font-bold text-white shadow-sm shadow-green-700/20 transition hover:bg-[#15803d]"
            >
              {t('web.signup')}
            </button>
          </div>
        </div>
      </header>

      {/* Hero */}
      <section className="relative overflow-hidden">
        <div className="pointer-events-none absolute -right-40 -top-40 size-[640px] rounded-full bg-green-100/60 blur-3xl" />
        <div className="pointer-events-none absolute -left-32 bottom-0 size-[420px] rounded-full bg-amber-50 blur-3xl" />
        <div className="relative mx-auto grid max-w-7xl grid-cols-[1.05fr_1fr] items-center gap-12 px-10 pb-10 pt-10 xl:gap-16">
          <div>
            <span className="inline-flex items-center gap-2 rounded-full bg-green-50 px-4 py-1.5 text-[14px] font-bold text-green-700 ring-1 ring-green-200">
              <span className="size-2 rounded-full bg-[#16a34a]" /> {t('web.heroTag')}
            </span>
            {/* One phrase per line; Hindi / Punjabi need more line height so the matras are not cut */}
            <h1
              className={`mt-6 font-black text-slate-900 ${
                lang === 'en' ? 'text-[54px] leading-[1.1] tracking-tight xl:text-[62px]' : 'text-[50px] leading-[1.35] xl:text-[58px]'
              }`}
            >
              <span className="block">{t('web.hero1')}</span>
              <span className="block text-[#16a34a]">{t('web.hero2')}</span>
              <span className="block">{t('web.hero3')}</span>
            </h1>
            <p className="mt-6 max-w-xl text-[18px] font-medium leading-relaxed text-slate-600">{t('land.subtitle')}</p>

            <div className="mt-9 flex items-center gap-4">
              <button
                type="button"
                onClick={register}
                className="flex h-14 items-center gap-2 rounded-full bg-[#16a34a] px-8 text-[17px] font-bold text-white shadow-lg shadow-green-700/25 transition hover:bg-[#15803d] active:scale-[0.98]"
              >
                {t('land.getStarted')} <ArrowRight className="size-5" />
              </button>
              <button
                type="button"
                onClick={login}
                className="flex h-14 items-center rounded-full border-2 border-slate-200 bg-white px-8 text-[17px] font-bold text-slate-800 transition hover:border-slate-300 hover:bg-slate-50"
              >
                {t('land.haveAccount')}
              </button>
            </div>

            <ul className="mt-10 flex flex-wrap gap-x-7 gap-y-3 text-[15px] font-semibold text-slate-700">
              {[t('land.point1'), t('land.point2'), t('land.point3')].map((p) => (
                <li key={p} className="flex items-center gap-2">
                  <CheckCircle2 className="size-5 text-[#16a34a]" /> {p}
                </li>
              ))}
            </ul>
          </div>

          {/* Picture */}
          <div className="relative">
            <div className="relative mx-auto aspect-[4/4.4] max-w-[540px] overflow-hidden rounded-[40px] bg-gradient-to-b from-green-50 to-white ring-1 ring-green-100">
              <img
                src="/landing-hero.webp"
                alt="Contractor with a clipboard talking to a worker at a building site"
                width="1086"
                height="1448"
                className="absolute inset-x-0 bottom-0 h-auto w-full select-none"
                draggable="false"
              />
            </div>
          </div>
        </div>
      </section>

      {/* About */}
      <section id="about" className="scroll-mt-20 pb-16 pt-12">
        <div className="mx-auto grid max-w-7xl grid-cols-2 items-center gap-14 px-10">
          <div>
            <span className="text-[14px] font-bold uppercase tracking-wider text-[#16a34a]">{t('web.about')}</span>
            <h2 className="mt-2 text-[38px] font-black leading-tight tracking-tight text-slate-900">{t('web.aboutTitle')}</h2>
            <p className="mt-5 text-[17px] leading-relaxed text-slate-600">{t('web.aboutText1')}</p>
            <p className="mt-4 text-[17px] leading-relaxed text-slate-600">{t('web.aboutText2')}</p>
          </div>
          <div className="grid grid-cols-2 gap-5">
            {[
              { icon: CalendarCheck, text: t('web.aboutCard1'), cls: 'bg-green-50 text-green-700' },
              { icon: IndianRupee, text: t('web.aboutCard2'), cls: 'bg-orange-50 text-orange-600' },
              { icon: FileText, text: t('web.aboutCard3'), cls: 'bg-purple-50 text-purple-700' },
              { icon: ShieldCheck, text: t('web.aboutCard4'), cls: 'bg-sky-50 text-sky-700' },
            ].map(({ icon: Icon, text, cls }) => (
              <div key={text} className="rounded-3xl border border-slate-200/70 bg-white p-6 shadow-sm">
                <span className={`grid size-12 place-items-center rounded-2xl ${cls}`}>
                  <Icon className="size-6" />
                </span>
                <p className="mt-4 text-[17px] font-extrabold leading-snug text-slate-900">{text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Features */}
      <section id="features" className="scroll-mt-20 bg-slate-50 pb-20 pt-14">
        <div className="mx-auto max-w-7xl px-10">
          <div className="mx-auto max-w-2xl text-center">
            <h2 className="text-[38px] font-black leading-tight tracking-tight text-slate-900">{t('land.featuresTitle')}</h2>
            <p className="mt-4 text-[17px] leading-relaxed text-slate-600">{t('land.featuresSubtitle')}</p>
          </div>
          <div className="mt-14 grid grid-cols-3 gap-6">
            {FEATURES.map(({ icon: Icon, title, text, cls }) => (
              <div key={title} className="rounded-3xl border border-slate-200/70 bg-white p-7 shadow-sm transition hover:-translate-y-1 hover:shadow-lg">
                <span className={`grid size-13 place-items-center rounded-2xl ${cls}`}>
                  <Icon className="size-6.5" />
                </span>
                <h3 className="mt-5 text-[20px] font-extrabold text-slate-900">{title}</h3>
                <p className="mt-2 text-[15.5px] leading-relaxed text-slate-600">{text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* How it works */}
      <section id="how" className="scroll-mt-20 pb-16 pt-14">
        <div className="mx-auto max-w-7xl px-10">
          <h2 className="text-center text-[38px] font-black tracking-tight text-slate-900">{t('land.howTitle')}</h2>
          <ol className="relative mt-14 grid grid-cols-3 gap-8">
            <div className="pointer-events-none absolute left-[16%] right-[16%] top-8 border-t-2 border-dashed border-green-200" />
            {STEPS.map((s, i) => (
              <li key={s.title} className="relative text-center">
                <span className="mx-auto grid size-16 place-items-center rounded-full bg-[#16a34a] text-[24px] font-black text-white shadow-lg shadow-green-700/25 ring-8 ring-white">
                  {i + 1}
                </span>
                <h3 className="mt-6 text-[20px] font-extrabold text-slate-900">{s.title}</h3>
                <p className="mx-auto mt-2 max-w-xs text-[15.5px] leading-relaxed text-slate-600">{s.text}</p>
              </li>
            ))}
          </ol>
          <p className="mx-auto mt-14 flex max-w-2xl items-center justify-center gap-2.5 rounded-2xl bg-green-50 px-6 py-4 text-center text-[15px] font-semibold text-green-900 ring-1 ring-green-100">
            <ShieldCheck className="size-5 shrink-0 text-green-700" /> {t('land.secure')}
          </p>
        </div>
      </section>

      {/* FAQs */}
      <section id="faq" className="scroll-mt-20 bg-slate-50 pb-16 pt-14">
        <div className="mx-auto max-w-3xl px-10">
          <h2 className="text-center text-[38px] font-black tracking-tight text-slate-900">{t('web.faqTitle')}</h2>
          <div className="mt-10 space-y-3">
            {[1, 2, 3, 4, 5, 6].map((n) => (
              <details key={n} className="group rounded-2xl border border-slate-200/70 bg-white shadow-sm open:shadow-md">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 px-6 py-5 text-[17px] font-bold text-slate-900 [&::-webkit-details-marker]:hidden">
                  {t(`web.faqQ${n}`)}
                  <ChevronDown className="size-5 shrink-0 text-slate-400 transition group-open:rotate-180" />
                </summary>
                <p className="px-6 pb-5 text-[15.5px] leading-relaxed text-slate-600">{t(`web.faqA${n}`)}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      {/* Call to action */}
      <section className="px-10 py-16">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-10 rounded-[36px] bg-gradient-to-br from-[#16a34a] to-[#15803d] px-14 py-14 text-white shadow-xl shadow-green-800/20">
          <div>
            <h2 className="text-[34px] font-black leading-tight tracking-tight">{t('land.ctaTitle')}</h2>
            <p className="mt-3 text-[17px] text-green-50">{t('land.ctaText')}</p>
          </div>
          <div className="flex shrink-0 items-center gap-3">
            <button type="button" onClick={register} className="flex h-14 items-center gap-2 rounded-full bg-white px-8 text-[17px] font-bold text-green-700 transition hover:bg-green-50">
              {t('land.cta')} <ArrowRight className="size-5" />
            </button>
            <button type="button" onClick={login} className="h-14 rounded-full border-2 border-white/40 px-7 text-[17px] font-bold text-white transition hover:bg-white/10">
              {t('auth.login')}
            </button>
          </div>
        </div>
      </section>

      <footer className="border-t border-slate-100">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-10 py-8 text-[14px] text-slate-500">
          <span className="flex items-center gap-2.5">
            <WorkerLogo className="size-8" />
            <BrandName className="text-[17px]" />
            <span className="ml-2">{t('web.footer')}</span>
          </span>
          <span>© {new Date().getFullYear()} ShramikKhata</span>
        </div>
      </footer>
    </div>
  )
}
