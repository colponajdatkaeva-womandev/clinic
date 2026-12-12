import { useEffect, useState } from 'react';
import { ArrowDownRight } from 'lucide-react';
import { Header } from './components/Header';
import { ClinicImage } from './components/ClinicImage';
import { DepartmentExplorer } from './components/DepartmentExplorer';
import { SpecialistsSection } from './components/SpecialistsSection';
import { PharmacySection } from './components/PharmacySection';
import { BookingSection } from './components/BookingSection';
import { ClinicMapSection } from './components/ClinicMapSection';
import { ClinicChatbot } from './components/ClinicChatbot';
import { CABINETS, CLINIC_INFO, CONTACT_LINKS, CabinetId, telHref } from './data/clinicData';
import { SocialLinks } from './components/SocialLinks';
import { TickerBar } from './components/TickerBar';
import { Lang, TRANSLATIONS } from './data/translations';

const LANG_OPTIONS: { code: Lang; label: string }[] = [
  { code: 'ru', label: 'Русский' },
  { code: 'ky', label: 'Кыргызча' },
  { code: 'en', label: 'English' },
];

export default function App() {
  const [lang, setLang] = useState<Lang>('ru');
  const [activeCabinetId, setActiveCabinetId] = useState<CabinetId>('echo');
  const [bookingCabinetId, setBookingCabinetId] = useState<CabinetId>('consulting');
  const [bookingServiceId, setBookingServiceId] = useState<string>('con-therapist');
  const [mapsQuotaExceeded, setMapsQuotaExceeded] = useState(false);

  const t = TRANSLATIONS[lang];

  useEffect(() => {
    document.documentElement.lang = lang;
    document.title = TRANSLATIONS[lang].pageTitle;
  }, [lang]);

  useEffect(() => {
    const handleQuotaExceeded = () => setMapsQuotaExceeded(true);
    window.addEventListener('gmp-quota-exceeded', handleQuotaExceeded);
    return () => {
      window.removeEventListener('gmp-quota-exceeded', handleQuotaExceeded);
    };
  }, []);

  const scrollToBooking = () => {
    const el = document.getElementById('booking');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const handleBookService = (cabinetId: CabinetId, serviceId: string) => {
    setBookingCabinetId(cabinetId);
    const cabinet = CABINETS.find((c) => c.id === cabinetId);
    const resolvedServiceId =
      serviceId || cabinet?.services[0]?.id || 'con-therapist';
    setBookingServiceId(resolvedServiceId);
    scrollToBooking();
  };

  const handleSelectSpecialistCabinet = (cabinetId: CabinetId) => {
    const cabinet = CABINETS.find((c) => c.id === cabinetId);
    setBookingCabinetId(cabinetId);
    if (cabinet?.services[0]) {
      setBookingServiceId(cabinet.services[0].id);
    }
    scrollToBooking();
  };

  return (
    <div id="top" className="min-h-screen flex flex-col bg-[#f5f9fa] text-[#0b2329]">
      {mapsQuotaExceeded && (
        <div className="bg-amber-50 border-b border-amber-200 text-amber-900 px-4 py-2.5 text-xs md:text-sm text-center sticky top-0 z-50 shadow-sm">
          <span>
            Google Maps Platform quota reached. If you are the app owner, visit{' '}
            <a
              href="https://developers.google.com/maps/ai/ai-studio?utm_campaign=gmp_mcp_codeassist_v1_aistudio#quota_exceeded_errors"
              target="_blank"
              rel="noopener noreferrer"
              className="underline font-semibold text-amber-950 hover:text-amber-800"
            >
              maps developer site
            </a>{' '}
            for instructions to update your account.
          </span>
        </div>
      )}
      <TickerBar lang={lang} />
      <Header lang={lang} onBookClick={scrollToBooking} />

      <main className="flex-1">
        {/* Hero Section */}
        <section className="py-10 sm:py-16 lg:py-20 bg-[#f5f9fa]">
          <div className="max-w-[1280px] mx-auto px-4 sm:px-8">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-stretch">
              {/* Proposition */}
              <div className="lg:col-span-5 flex flex-col justify-between gap-8 py-2">
                <div className="space-y-6">
                  {/* Language Switcher + Regional Context */}
                  <div className="flex flex-col gap-3">
                    <div
                      role="group"
                      aria-label="Выбор языка / Тил тандоо / Language"
                      className="inline-flex items-center gap-1 p-1 bg-[#e8f1f3] rounded-lg self-start"
                    >
                      {LANG_OPTIONS.map((opt) => (
                        <button
                          key={opt.code}
                          type="button"
                          onClick={() => setLang(opt.code)}
                          aria-pressed={lang === opt.code}
                          className={`px-3 py-1 text-xs font-medium rounded-md transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer ${
                            lang === opt.code
                              ? 'bg-[#09303a] text-white'
                              : 'text-[#3b575f] hover:text-[#062128]'
                          }`}
                        >
                          {opt.label}
                        </button>
                      ))}
                    </div>

                    <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs font-medium text-[#0d6e66]">
                      <span>{t.hero.city}</span>
                      <span aria-hidden="true">·</span>
                      <span>{t.hero.addressShort}</span>
                      <span aria-hidden="true">·</span>
                      <span>{CLINIC_INFO.license[lang]}</span>
                    </div>
                  </div>

                  <h1 className="font-display text-[clamp(2.25rem,3.6vw,3.4rem)] leading-[1.12] font-semibold tracking-tight text-[#062128] text-balance">
                    {t.hero.headline}
                  </h1>

                  <p className="text-base text-[#3b575f] leading-relaxed max-w-xl">
                    {t.hero.description}
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-5 pt-2">
                  <button
                    type="button"
                    onClick={scrollToBooking}
                    className="px-6 py-3.5 text-sm font-semibold text-white bg-[#09303a] hover:bg-[#0d6e66] rounded-lg transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0d6e66]"
                  >
                    {t.hero.primaryCta}
                  </button>
                  <a
                    href="#cabinets"
                    className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#09303a] hover:text-[#0d6e66] underline-offset-4 hover:underline transition-colors whitespace-nowrap shrink-0"
                  >
                    <span>{t.hero.secondaryCta}</span>
                    <ArrowDownRight className="w-4 h-4" />
                  </a>
                </div>
              </div>

              {/* Hero 16:9 Architectural Visual */}
              <div className="lg:col-span-7 rounded-xl overflow-hidden border border-[#d4e3e6] bg-[#09303a]">
                <ClinicImage
                  src="/src/assets/images/clinic_hero_reception_1796315772705.jpg"
                  alt={CABINETS[0].imageAlt[lang]}
                  title="Aethera Med"
                  className="w-full h-full min-h-[260px] lg:h-full object-cover"
                />
              </div>
            </div>

            {/* Full-width 4-column clinic strip below hero split */}
            <div className="mt-8 sm:mt-12 grid grid-cols-2 lg:grid-cols-4 border border-[#d4e3e6] bg-white rounded-xl divide-y sm:divide-y-0 sm:divide-x divide-[#e8f1f3]">
              <div className="p-5 sm:p-6">
                <div className="font-mono text-2xl font-semibold text-[#062128] tabular-nums">
                  {t.hero.kpi1Title}
                </div>
                <div className="text-xs sm:text-sm text-[#49636a] mt-1">
                  {t.hero.kpi1Sub}
                </div>
              </div>
              <div className="p-5 sm:p-6">
                <div className="font-mono text-2xl font-semibold text-[#062128] tabular-nums">
                  {t.hero.kpi2Title}
                </div>
                <div className="text-xs sm:text-sm text-[#49636a] mt-1">
                  {t.hero.kpi2Sub}
                </div>
              </div>
              <div className="p-5 sm:p-6">
                <div className="font-mono text-2xl font-semibold text-[#062128] tabular-nums">
                  GE Vivid E95
                </div>
                <div className="text-xs sm:text-sm text-[#49636a] mt-1">
                  {t.hero.kpi3Sub}
                </div>
              </div>
              <div className="p-5 sm:p-6">
                <div className="font-mono text-2xl font-semibold text-[#062128] tabular-nums">
                  08:00 – 20:00
                </div>
                <div className="text-xs sm:text-sm text-[#49636a] mt-1">
                  {t.hero.kpi4Sub}
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 6 Departments + Detailed Service Matrix */}
        <DepartmentExplorer
          lang={lang}
          activeCabinetId={activeCabinetId}
          onSelectCabinet={setActiveCabinetId}
          onBookService={handleBookService}
        />

        {/* Medical Specialists */}
        <SpecialistsSection
          lang={lang}
          onSelectSpecialistCabinet={handleSelectSpecialistCabinet}
        />

        {/* Clinic Pharmacy */}
        <PharmacySection lang={lang} />

        {/* Reception & Appointment Desk */}
        <BookingSection
          lang={lang}
          selectedCabinetId={bookingCabinetId}
          selectedServiceId={bookingServiceId}
          onChangeCabinet={setBookingCabinetId}
          onChangeService={setBookingServiceId}
        />

        {/* Embedded Google Maps Location & Directions */}
        <ClinicMapSection lang={lang} />
      </main>

      {/* Quiet Footer */}
      <footer className="bg-[#062128] text-[#b8d2d7] border-t border-[#144c58] py-12 sm:py-16">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-8">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-8 pb-10 border-b border-[#144c58]">
            <div className="md:col-span-5 space-y-4">
              <div className="font-display text-2xl font-semibold text-white">
                {CLINIC_INFO.brand}
              </div>
              <p className="text-sm text-[#9ec4cb] max-w-sm leading-relaxed">
                {t.footer.description}
              </p>
              <div
                role="group"
                aria-label="Language"
                className="inline-flex items-center gap-1 p-1 bg-[#09303a] border border-[#144c58] rounded-lg"
              >
                {LANG_OPTIONS.map((opt) => (
                  <button
                    key={opt.code}
                    type="button"
                    onClick={() => setLang(opt.code)}
                    className={`px-2.5 py-1 text-xs font-medium rounded transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      lang === opt.code
                        ? 'bg-[#dff0ee] text-[#062128]'
                        : 'text-[#9ec4cb] hover:text-white'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="md:col-span-4 space-y-2 text-sm">
              <div className="font-semibold text-white mb-2">
                {t.footer.contactsTitle}
              </div>
              <div>{CLINIC_INFO.address[lang]}</div>
              <a
                href={telHref(CLINIC_INFO.phoneMain)}
                className="block font-mono tabular-nums text-white hover:text-[#7ed3c8] transition-colors"
              >
                {CLINIC_INFO.phoneMain}
              </a>
              <a
                href={CONTACT_LINKS.whatsapp}
                target="_blank"
                rel="noopener noreferrer"
                className="block font-mono tabular-nums hover:text-white transition-colors"
              >
                {CLINIC_INFO.phoneMobile} · WhatsApp
              </a>
              <a href={CONTACT_LINKS.email} className="block hover:text-white transition-colors">
                {CLINIC_INFO.email}
              </a>
              <div className="pt-2">
                <SocialLinks variant="dark" />
              </div>
            </div>

            <div className="md:col-span-3 space-y-2 text-sm">
              <div className="font-semibold text-white mb-2">
                {t.footer.navTitle}
              </div>
              <ul className="space-y-1.5">
                <li>
                  <a href="#cabinets" className="hover:text-white transition-colors">
                    {t.footer.navCabinets}
                  </a>
                </li>
                <li>
                  <a href="#services" className="hover:text-white transition-colors">
                    {t.footer.navPrices}
                  </a>
                </li>
                <li>
                  <a href="#specialists" className="hover:text-white transition-colors">
                    {t.footer.navDoctors}
                  </a>
                </li>
                <li>
                  <a href="#pharmacy" className="hover:text-white transition-colors">
                    {t.footer.navPharmacy}
                  </a>
                </li>
                <li>
                  <a href="#booking" className="hover:text-white transition-colors">
                    {t.footer.navBooking}
                  </a>
                </li>
                <li>
                  <a href="#map" className="hover:text-white transition-colors">
                    {t.footer.navMap}
                  </a>
                </li>
              </ul>
            </div>
          </div>

          <div className="pt-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 text-xs text-[#7fa4ac]">
            <span>
              © {new Date().getFullYear()} {CLINIC_INFO.brand}. {t.footer.countryLine}
            </span>
            <span>{CLINIC_INFO.license[lang]}</span>
          </div>
        </div>
      </footer>

      <ClinicChatbot lang={lang} onOpenBooking={scrollToBooking} />
    </div>
  );
}
