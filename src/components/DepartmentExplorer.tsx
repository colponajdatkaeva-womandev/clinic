import { ArrowUpRight, Clock, MapPin, ShieldCheck } from 'lucide-react';
import { CABINETS, CabinetId, ClinicCabinet, formatSom } from '../data/clinicData';
import { Lang, TRANSLATIONS } from '../data/translations';
import { ClinicImage } from './ClinicImage';

interface DepartmentExplorerProps {
  lang: Lang;
  activeCabinetId: CabinetId;
  onSelectCabinet: (id: CabinetId) => void;
  onBookService: (cabinetId: CabinetId, serviceId: string) => void;
}

export function DepartmentExplorer({
  lang,
  activeCabinetId,
  onSelectCabinet,
  onBookService,
}: DepartmentExplorerProps) {
  const t = TRANSLATIONS[lang].departments;
  const activeCabinet: ClinicCabinet =
    CABINETS.find((c) => c.id === activeCabinetId) ?? CABINETS[0];

  const handleCardInspect = (id: CabinetId) => {
    onSelectCabinet(id);
    const el = document.getElementById('services');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <>
      {/* Section 1: Asymmetric Bento Overview of all 6 Clinic Spaces */}
      <section id="cabinets" className="py-16 sm:py-24 border-t border-[#d4e3e6] bg-[#f5f9fa]">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-8">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-12">
            <div className="max-w-2xl">
              <p className="text-xs font-medium tracking-wide text-[#0d6e66] mb-3">
                {t.kicker}
              </p>
              <h2 className="font-display text-3xl sm:text-4xl font-semibold tracking-tight text-[#062128] text-balance">
                {t.heading}
              </h2>
            </div>
            <p className="text-sm sm:text-base text-[#49636a] max-w-md leading-relaxed">
              {t.lead}
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {CABINETS.map((cabinet, idx) => {
              const isSelected = cabinet.id === activeCabinetId;
              const isWide = idx === 0 || idx === 5;
              return (
                <article
                  key={cabinet.id}
                  className={`group bg-white border rounded-xl overflow-hidden flex flex-col transition-colors duration-150 ${
                    isWide ? 'lg:col-span-2' : 'lg:col-span-1'
                  } ${
                    isSelected
                      ? 'border-[#0d6e66] ring-1 ring-[#0d6e66]/20'
                      : 'border-[#d4e3e6] hover:border-[#0d6e66]/60'
                  }`}
                >
                  <div
                    className={`relative overflow-hidden bg-[#e8f1f3] ${
                      isWide ? 'aspect-[16/9] lg:aspect-[21/10]' : 'aspect-[4/3]'
                    }`}
                  >
                    <ClinicImage
                      src={cabinet.image}
                      alt={cabinet.imageAlt[lang]}
                      title={cabinet.shortTitle[lang]}
                      className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.02]"
                    />
                  </div>

                  <div className="p-6 flex-1 flex flex-col justify-between gap-5">
                    <div>
                      <div className="flex items-center gap-2 text-xs text-[#49636a] mb-2">
                        <span className="font-mono tabular-nums text-[#0d6e66] font-medium">
                          {cabinet.indexLabel}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span>{cabinet.floorRoom[lang]}</span>
                      </div>
                      <h3 className="font-display text-xl sm:text-2xl font-semibold text-[#062128] mb-2">
                        {cabinet.title[lang]}
                      </h3>
                      <p className="text-sm text-[#49636a] leading-relaxed">
                        {cabinet.subtitle[lang]}
                      </p>
                    </div>

                    <div className="pt-4 border-t border-[#e8f1f3] flex items-center justify-between gap-4">
                      <span className="text-xs text-[#49636a] tabular-nums">
                        {cabinet.hours}
                      </span>
                      <button
                        type="button"
                        onClick={() => handleCardInspect(cabinet.id)}
                        className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#09303a] hover:text-[#0d6e66] transition-colors cursor-pointer whitespace-nowrap shrink-0"
                      >
                        <span>{t.openCabinet}</span>
                        <ArrowUpRight className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      {/* Section 2: Interactive Cabinet Inspector & Service Price Matrix */}
      <section id="services" className="py-16 sm:py-24 bg-white border-t border-[#d4e3e6]">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-8">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-8">
            <div>
              <p className="text-xs font-medium tracking-wide text-[#0d6e66] mb-3">
                {t.detailKicker}
              </p>
              <h2 className="font-display text-3xl sm:text-4xl font-semibold tracking-tight text-[#062128] text-balance">
                {t.detailHeading}
              </h2>
            </div>
          </div>

          {/* Interactive segmented controls */}
          <div
            role="tablist"
            aria-label={t.detailHeading}
            className="flex items-center gap-1.5 p-1.5 bg-[#e8f1f3] rounded-xl overflow-x-auto mb-10"
          >
            {CABINETS.map((cabinet) => {
              const active = cabinet.id === activeCabinet.id;
              return (
                <button
                  key={cabinet.id}
                  role="tab"
                  type="button"
                  aria-selected={active}
                  onClick={() => onSelectCabinet(cabinet.id)}
                  className={`px-4 py-2.5 text-sm font-medium rounded-lg transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer ${
                    active
                      ? 'bg-[#09303a] text-white'
                      : 'text-[#3b575f] hover:text-[#062128] hover:bg-white/70'
                  }`}
                >
                  {cabinet.indexLabel}. {cabinet.shortTitle[lang]}
                </button>
              );
            })}
          </div>

          {/* Inspector Split Layout */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-stretch">
            <div className="lg:col-span-5 flex flex-col bg-[#f5f9fa] border border-[#d4e3e6] rounded-xl overflow-hidden">
              <div className="aspect-[4/3] w-full bg-[#e8f1f3] overflow-hidden">
                <ClinicImage
                  src={activeCabinet.image}
                  alt={activeCabinet.imageAlt[lang]}
                  title={activeCabinet.shortTitle[lang]}
                  className="w-full h-full object-cover"
                />
              </div>

              <div className="p-6 sm:p-8 flex-1 flex flex-col justify-between gap-6">
                <div className="space-y-4">
                  <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-[#49636a]">
                    <span className="inline-flex items-center gap-1.5">
                      <MapPin className="w-3.5 h-3.5 text-[#0d6e66]" />
                      {activeCabinet.floorRoom[lang]}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span className="inline-flex items-center gap-1.5 tabular-nums">
                      <Clock className="w-3.5 h-3.5 text-[#0d6e66]" />
                      {activeCabinet.hours}
                    </span>
                  </div>

                  <h3 className="font-display text-2xl font-semibold text-[#062128]">
                    {activeCabinet.title[lang]}
                  </h3>

                  <p className="text-sm sm:text-base text-[#3b575f] leading-relaxed">
                    {activeCabinet.description[lang]}
                  </p>
                </div>

                <div className="pt-5 border-t border-[#d4e3e6] space-y-3 text-xs sm:text-sm text-[#3b575f]">
                  <div className="flex items-start gap-2.5">
                    <ShieldCheck className="w-4 h-4 text-[#0d6e66] shrink-0 mt-0.5" />
                    <div>
                      <span className="font-semibold text-[#062128]">
                        {t.equipmentLabel}{' '}
                      </span>
                      <span>{activeCabinet.equipment[lang]}</span>
                    </div>
                  </div>
                  <p className="text-xs text-[#49636a] leading-relaxed">
                    <span className="font-semibold text-[#062128]">{t.prepLabel} </span>
                    {activeCabinet.preparation[lang]}
                  </p>
                </div>
              </div>
            </div>

            <div className="lg:col-span-7 flex flex-col justify-between bg-white border border-[#d4e3e6] rounded-xl p-6 sm:p-8">
              <div>
                <div className="flex items-center justify-between gap-4 pb-5 border-b border-[#e8f1f3]">
                  <div>
                    <h4 className="font-display text-xl sm:text-2xl font-semibold text-[#062128]">
                      {t.servicesHeading}
                    </h4>
                    <p className="text-xs sm:text-sm text-[#49636a] mt-1">
                      {t.servicesSub}
                    </p>
                  </div>
                  <span className="font-mono text-xs text-[#0d6e66] tabular-nums whitespace-nowrap shrink-0">
                    {t.serviceCount(activeCabinet.services.length)}
                  </span>
                </div>

                <div className="divide-y divide-[#e8f1f3]">
                  {activeCabinet.services.map((service) => (
                    <div
                      key={service.id}
                      className="py-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                    >
                      <div className="space-y-1 max-w-lg">
                        <div className="text-base font-semibold text-[#062128]">
                          {service.name[lang]}
                        </div>
                        <div className="flex items-center gap-2 text-xs text-[#49636a]">
                          <span className="tabular-nums">{service.duration[lang]}</span>
                          <span aria-hidden="true">·</span>
                          <span>{service.note[lang]}</span>
                        </div>
                      </div>

                      <div className="flex items-center justify-between sm:justify-end gap-5 shrink-0">
                        <span className="font-mono text-base font-medium text-[#062128] tabular-nums whitespace-nowrap">
                          {formatSom(service.priceSom, lang)}
                        </span>
                        <button
                          type="button"
                          onClick={() => onBookService(activeCabinet.id, service.id)}
                          className="px-4 py-2 text-xs sm:text-sm font-semibold text-[#09303a] bg-[#e8f1f3] hover:bg-[#09303a] hover:text-white rounded-lg transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer"
                        >
                          {t.bookBtn}
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="mt-6 pt-5 border-t border-[#e8f1f3] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <p className="text-xs sm:text-sm text-[#49636a]">{t.helpText}</p>
                <button
                  type="button"
                  onClick={() =>
                    onBookService(activeCabinet.id, activeCabinet.services[0]?.id ?? '')
                  }
                  className="px-5 py-2.5 text-sm font-semibold text-white bg-[#0d6e66] hover:bg-[#09303a] rounded-lg transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer"
                >
                  {t.bookCabinetBtn}
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
