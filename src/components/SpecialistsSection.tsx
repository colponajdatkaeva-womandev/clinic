import { ArrowRight } from 'lucide-react';
import { CabinetId, SPECIALISTS } from '../data/clinicData';
import { Lang, TRANSLATIONS } from '../data/translations';

interface SpecialistsSectionProps {
  lang: Lang;
  onSelectSpecialistCabinet: (cabinetId: CabinetId) => void;
}

export function SpecialistsSection({
  lang,
  onSelectSpecialistCabinet,
}: SpecialistsSectionProps) {
  const t = TRANSLATIONS[lang].specialists;

  return (
    <section
      id="specialists"
      className="py-16 sm:py-24 bg-[#062128] text-white border-t border-[#0d4552]"
    >
      <div className="max-w-[1280px] mx-auto px-4 sm:px-8">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-12">
          <div className="max-w-2xl">
            <p className="text-xs font-medium tracking-wide text-[#7ed3c8] mb-3">
              {t.kicker}
            </p>
            <h2 className="font-display text-3xl sm:text-4xl font-semibold tracking-tight text-white text-balance">
              {t.heading}
            </h2>
          </div>
          <p className="text-sm sm:text-base text-[#b8d2d7] max-w-md leading-relaxed">
            {t.lead}
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {SPECIALISTS.map((doc, idx) => (
            <article
              key={doc.id}
              className="bg-[#09303a] border border-[#144c58] rounded-xl p-6 sm:p-8 flex flex-col justify-between gap-6"
            >
              <div>
                <div className="flex flex-wrap items-center gap-2 text-xs text-[#9ec4cb] mb-3">
                  <span className="font-mono tabular-nums text-[#7ed3c8]">
                    0{idx + 1}
                  </span>
                  <span aria-hidden="true">·</span>
                  <span className="tabular-nums">{doc.experience[lang]}</span>
                  <span aria-hidden="true">·</span>
                  <span>{doc.cabinetLabel[lang]}</span>
                </div>

                <h3 className="font-display text-xl sm:text-2xl font-semibold text-white mb-1.5">
                  {doc.name[lang]}
                </h3>
                <p className="text-sm font-medium text-[#7ed3c8] mb-4">
                  {doc.role[lang]}
                </p>
                <p className="text-sm text-[#cbe0e4] leading-relaxed">
                  {doc.focus[lang]}
                </p>
              </div>

              <div className="pt-5 border-t border-[#144c58] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <span className="text-xs text-[#9ec4cb]">
                  {t.languagesLabel} {doc.languages[lang]}
                </span>
                <button
                  type="button"
                  onClick={() => onSelectSpecialistCabinet(doc.cabinetId)}
                  className="inline-flex items-center gap-2 px-4 py-2 text-sm font-semibold text-[#062128] bg-[#dff0ee] hover:bg-white rounded-lg transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <span>{t.bookBtn}</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
