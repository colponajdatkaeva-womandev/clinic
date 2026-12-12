import { useMemo, useState } from 'react';
import { Car, Compass, Mail, MapPin, Navigation, Phone } from 'lucide-react';
import { CLINIC_INFO, CONTACT_LINKS, telHref } from '../data/clinicData';
import { SocialLinks } from './SocialLinks';
import { Lang, TRANSLATIONS } from '../data/translations';

type MapMode = 'place' | 'satellite' | 'directions';

const CLINIC_QUERY = 'проспект Чингиза Айтматова 42, Бишкек, Кыргызстан';
const DEFAULT_ORIGIN = 'Площадь Ала-Тоо, Бишкек, Кыргызстан';

interface ClinicMapSectionProps {
  lang: Lang;
}

export function ClinicMapSection({ lang }: ClinicMapSectionProps) {
  const t = TRANSLATIONS[lang].map;
  const [mapMode, setMapMode] = useState<MapMode>('place');
  const [originInput, setOriginInput] = useState('Площадь Ала-Тоо, Бишкек');
  const [activeOrigin, setActiveOrigin] = useState(DEFAULT_ORIGIN);

  const apiKey = (import.meta.env.VITE_GOOGLE_MAPS_API_KEY as string | undefined)?.trim();

  const embedUrl = useMemo(() => {
    if (apiKey) {
      if (mapMode === 'directions') {
        const params = new URLSearchParams({
          key: apiKey,
          origin: activeOrigin || DEFAULT_ORIGIN,
          destination: CLINIC_QUERY,
          mode: 'driving',
          language: lang,
          region: 'KG',
          solution_id: 'gmp_mcp_codeassist_v1_aistudio',
        });
        return `https://www.google.com/maps/embed/v1/directions?${params.toString()}`;
      }

      const params = new URLSearchParams({
        key: apiKey,
        q: CLINIC_QUERY,
        zoom: '16',
        maptype: mapMode === 'satellite' ? 'satellite' : 'roadmap',
        language: lang,
        region: 'KG',
        solution_id: 'gmp_mcp_codeassist_v1_aistudio',
      });
      return `https://www.google.com/maps/embed/v1/place?${params.toString()}`;
    }

    if (mapMode === 'directions') {
      const params = new URLSearchParams({
        saddr: activeOrigin || DEFAULT_ORIGIN,
        daddr: CLINIC_QUERY,
        hl: lang,
        ie: 'UTF8',
        output: 'embed',
      });
      return `https://maps.google.com/maps?${params.toString()}`;
    }

    const params = new URLSearchParams({
      q: CLINIC_QUERY,
      t: mapMode === 'satellite' ? 'k' : 'm',
      z: '16',
      hl: lang,
      ie: 'UTF8',
      iwloc: '',
      output: 'embed',
    });
    return `https://maps.google.com/maps?${params.toString()}`;
  }, [apiKey, mapMode, activeOrigin, lang]);

  const handleRouteSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = originInput.trim();
    if (!trimmed) return;
    setActiveOrigin(
      trimmed.toLowerCase().includes('бишкек') || trimmed.toLowerCase().includes('bishkek')
        ? trimmed
        : `${trimmed}, Бишкек, Кыргызстан`
    );
    setMapMode('directions');
  };

  return (
    <section
      id="contacts"
      className="py-16 sm:py-24 bg-[#f5f9fa] border-t border-[#d4e3e6]"
    >
      <div id="map" className="max-w-[1280px] mx-auto px-4 sm:px-8">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-8">
          <div className="max-w-2xl">
            <p className="text-xs font-medium tracking-wide text-[#0d6e66] mb-3">
              {t.kicker}
            </p>
            <h2 className="font-display text-3xl sm:text-4xl font-semibold tracking-tight text-[#062128] text-balance">
              {t.heading}
            </h2>
          </div>

          <div
            role="tablist"
            aria-label={t.heading}
            className="flex items-center gap-1.5 p-1 bg-[#e8f1f3] rounded-xl self-start lg:self-auto"
          >
            <button
              type="button"
              role="tab"
              aria-selected={mapMode === 'place'}
              onClick={() => setMapMode('place')}
              className={`px-3.5 py-2 text-xs sm:text-sm font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                mapMode === 'place'
                  ? 'bg-[#09303a] text-white'
                  : 'text-[#3b575f] hover:text-[#062128]'
              }`}
            >
              {t.tabPlace}
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={mapMode === 'satellite'}
              onClick={() => setMapMode('satellite')}
              className={`px-3.5 py-2 text-xs sm:text-sm font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                mapMode === 'satellite'
                  ? 'bg-[#09303a] text-white'
                  : 'text-[#3b575f] hover:text-[#062128]'
              }`}
            >
              {t.tabSatellite}
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={mapMode === 'directions'}
              onClick={() => setMapMode('directions')}
              className={`px-3.5 py-2 text-xs sm:text-sm font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                mapMode === 'directions'
                  ? 'bg-[#09303a] text-white'
                  : 'text-[#3b575f] hover:text-[#062128]'
              }`}
            >
              {t.tabDirections}
            </button>
          </div>
        </div>

        {mapMode === 'directions' && (
          <form
            onSubmit={handleRouteSubmit}
            className="mb-6 bg-white border border-[#d4e3e6] rounded-xl p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center gap-3"
          >
            <div className="flex items-center gap-2 text-xs sm:text-sm font-medium text-[#062128] shrink-0">
              <Navigation className="w-4 h-4 text-[#0d6e66]" />
              <span>{t.originLabel}</span>
            </div>
            <input
              type="text"
              value={originInput}
              onChange={(e) => setOriginInput(e.target.value)}
              placeholder={t.originPlaceholder}
              aria-label={t.originLabel}
              className="flex-1 px-3.5 py-2 text-sm bg-[#f5f9fa] border border-[#d4e3e6] rounded-lg text-[#062128] focus:outline-none focus:border-[#0d6e66]"
            />
            <button
              type="submit"
              className="px-5 py-2 text-sm font-semibold text-white bg-[#0d6e66] hover:bg-[#09303a] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              {t.updateRoute}
            </button>
          </form>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          {/* Google Maps Iframe */}
          <div className="lg:col-span-8 min-h-[380px] h-[420px] sm:h-[480px] rounded-xl overflow-hidden border border-[#d4e3e6] bg-[#e8f1f3]">
            <iframe
              title={t.iframeTitle}
              src={embedUrl}
              width="100%"
              height="100%"
              loading="lazy"
              allowFullScreen
              referrerPolicy="strict-origin-when-cross-origin"
              className="w-full h-full border-0"
            />
          </div>

          {/* Arrival Details Card */}
          <div className="lg:col-span-4 bg-white border border-[#d4e3e6] rounded-xl p-6 sm:p-8 flex flex-col justify-between gap-6">
            <div className="space-y-5">
              <div>
                <div className="text-xs font-medium text-[#0d6e66] mb-1">
                  {t.addressLabel}
                </div>
                <h3 className="font-display text-2xl font-semibold text-[#062128]">
                  {CLINIC_INFO.address[lang]}
                </h3>
              </div>

              <div className="space-y-4 pt-4 border-t border-[#e8f1f3] text-sm text-[#3b575f]">
                <div className="flex items-start gap-3">
                  <Car className="w-4 h-4 text-[#0d6e66] shrink-0 mt-1" />
                  <div>
                    <div className="font-semibold text-[#062128]">
                      {t.parkingTitle}
                    </div>
                    <p className="text-xs text-[#49636a] mt-0.5 leading-relaxed">
                      {t.parkingDesc}
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <Compass className="w-4 h-4 text-[#0d6e66] shrink-0 mt-1" />
                  <div>
                    <div className="font-semibold text-[#062128]">
                      {t.landmarksTitle}
                    </div>
                    <p className="text-xs text-[#49636a] mt-0.5 leading-relaxed">
                      {t.landmarksDesc}
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <MapPin className="w-4 h-4 text-[#0d6e66] shrink-0 mt-1" />
                  <div>
                    <div className="font-semibold text-[#062128]">
                      {t.entranceTitle}
                    </div>
                    <p className="text-xs text-[#49636a] mt-0.5 leading-relaxed">
                      {t.entranceDesc}
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <Phone className="w-4 h-4 text-[#0d6e66] shrink-0 mt-1" />
                  <div className="text-xs text-[#49636a] space-y-0.5">
                    <a
                      href={telHref(CLINIC_INFO.phoneMain)}
                      className="block font-mono font-semibold text-[#062128] tabular-nums hover:text-[#0d6e66] transition-colors"
                    >
                      {CLINIC_INFO.phoneMain}
                    </a>
                    <a
                      href={CONTACT_LINKS.whatsapp}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="block font-mono tabular-nums hover:text-[#0d6e66] transition-colors"
                    >
                      {CLINIC_INFO.phoneMobile} · WhatsApp
                    </a>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <Mail className="w-4 h-4 text-[#0d6e66] shrink-0 mt-1" />
                  <a
                    href={CONTACT_LINKS.email}
                    className="text-xs font-medium text-[#062128] hover:text-[#0d6e66] transition-colors"
                  >
                    {CLINIC_INFO.email}
                  </a>
                </div>

                <SocialLinks variant="light" />
              </div>
            </div>

            <div className="pt-5 border-t border-[#e8f1f3] flex flex-col gap-2.5">
              <a
                href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
                  CLINIC_QUERY
                )}`}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full py-2.5 px-4 text-center text-sm font-semibold text-white bg-[#09303a] hover:bg-[#0d6e66] rounded-lg transition-colors"
              >
                {t.openGoogleMaps}
              </a>
              <div className="text-center text-xs text-[#49636a] tabular-nums">
                {t.receptionPhonePrefix} {CLINIC_INFO.phoneMain}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
