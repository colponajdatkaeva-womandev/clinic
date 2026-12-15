import { useEffect, useMemo, useState } from 'react';
import {
  Calendar,
  CheckCircle2,
  Clock,
  CreditCard,
  QrCode,
  MapPin,
  Phone,
} from 'lucide-react';
import {
  CABINETS,
  CLINIC_INFO,
  CabinetId,
  TIME_SLOTS,
  formatSom,
} from '../data/clinicData';
import { Lang, TRANSLATIONS } from '../data/translations';
import { notifyClinic, startCheckout, useCheckoutReturn } from '../lib/payments';
import { CONTACT_LINKS, telHref } from '../data/clinicData';
import { WhatsAppIcon } from './SocialLinks';
import { QrPaymentModal } from './QrPaymentModal';

interface BookingSectionProps {
  lang: Lang;
  selectedCabinetId: CabinetId;
  selectedServiceId: string;
  onChangeCabinet: (id: CabinetId) => void;
  onChangeService: (serviceId: string) => void;
}

const KY_WEEKDAYS = ['Жш', 'Дш', 'Шш', 'Шр', 'Бш', 'Жм', 'Иш'];
const KY_MONTHS = [
  'янв',
  'фев',
  'мар',
  'апр',
  'май',
  'июн',
  'июл',
  'авг',
  'сен',
  'окт',
  'ноя',
  'дек',
];

function getUpcomingDays(lang: Lang): { iso: string; label: string }[] {
  const days: { iso: string; label: string }[] = [];
  const base = new Date();
  const todayLabel = TRANSLATIONS[lang].booking.todayPrefix;
  const locale = lang === 'en' ? 'en-US' : 'ru-RU';
  const formatter = new Intl.DateTimeFormat(locale, {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
  });

  for (let i = 0; i < 5; i++) {
    const d = new Date(base);
    d.setDate(base.getDate() + i);
    const iso = d.toISOString().split('T')[0];

    let formatted: string;
    if (lang === 'ky') {
      formatted = `${KY_WEEKDAYS[d.getDay()]}, ${d.getDate()}-${KY_MONTHS[d.getMonth()]}`;
    } else {
      formatted = formatter.format(d);
    }

    days.push({
      iso,
      label: i === 0 ? `${todayLabel}, ${formatted}` : formatted,
    });
  }
  return days;
}

export function BookingSection({
  lang,
  selectedCabinetId,
  selectedServiceId,
  onChangeCabinet,
  onChangeService,
}: BookingSectionProps) {
  const t = TRANSLATIONS[lang].booking;
  const days = useMemo(() => getUpcomingDays(lang), [lang]);
  const [selectedDate, setSelectedDate] = useState(days[0].iso);
  const [selectedTime, setSelectedTime] = useState(TIME_SLOTS[1]);
  const [patientName, setPatientName] = useState('');
  const [patientPhone, setPatientPhone] = useState('');
  const [comment, setComment] = useState('');
  const [error, setError] = useState('');
  const [confirmedTicket, setConfirmedTicket] = useState<{
    code: string;
    cabinetId: CabinetId;
    serviceId: string;
    dateIso: string;
    time: string;
    patientName: string;
    paidSom?: number;
    qrSom?: number;
  } | null>(null);
  const [qrCode, setQrCode] = useState<string | null>(null);
  const [paying, setPaying] = useState(false);
  const checkoutReturn = useCheckoutReturn('booking');

  useEffect(() => {
    if (!checkoutReturn) return;
    if (checkoutReturn.status === 'success') {
      const m = checkoutReturn.metadata;
      setConfirmedTicket({
        code: m.code || 'AM-0000',
        cabinetId: m.cabinetId as CabinetId,
        serviceId: m.serviceId,
        dateIso: m.date,
        time: m.time,
        patientName: m.patientName,
        paidSom: checkoutReturn.amountTotalSom ?? undefined,
      });
    } else {
      setError(checkoutReturn.status === 'cancel' ? t.payCancelled : t.payFailed);
    }
    document.getElementById('booking')?.scrollIntoView({ behavior: 'smooth' });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [checkoutReturn]);

  const activeCabinet =
    CABINETS.find((c) => c.id === selectedCabinetId) ?? CABINETS[1];
  const activeService =
    activeCabinet.services.find((s) => s.id === selectedServiceId) ??
    activeCabinet.services[0];

  const handleCabinetSwitch = (id: CabinetId) => {
    onChangeCabinet(id);
    const cab = CABINETS.find((c) => c.id === id);
    if (cab && cab.services[0]) {
      onChangeService(cab.services[0].id);
    }
    setConfirmedTicket(null);
  };

  const validateContact = (): boolean => {
    setError('');
    if (patientName.trim().length < 2) {
      setError(t.errName);
      return false;
    }
    const digits = patientPhone.replace(/\D/g, '');
    if (digits.length < 9) {
      setError(t.errPhone);
      return false;
    }
    return true;
  };

  const handlePayOnline = async () => {
    if (!validateContact()) return;
    setPaying(true);
    try {
      await startCheckout({
        kind: 'booking',
        cabinetId: activeCabinet.id,
        serviceId: activeService.id,
        date: selectedDate,
        time: selectedTime,
        name: patientName.trim(),
        phone: patientPhone.trim(),
        comment: comment.trim(),
        lang,
      });
    } catch (err) {
      console.error(err);
      setError(t.payFailed);
      setPaying(false);
    }
  };

  const handlePayQr = () => {
    if (!validateContact()) return;
    setQrCode(`AM-${Math.floor(1000 + Math.random() * 9000)}`);
  };

  const bookingPayload = () => ({
    kind: 'booking' as const,
    cabinetId: activeCabinet.id,
    serviceId: activeService.id,
    date: selectedDate,
    time: selectedTime,
    name: patientName.trim(),
    phone: patientPhone.trim(),
    comment: comment.trim(),
  });

  const handleQrReceiptSent = () => {
    if (!qrCode) return;
    notifyClinic({ ...bookingPayload(), payment: 'qr', code: qrCode });
    setConfirmedTicket({
      code: qrCode,
      cabinetId: activeCabinet.id,
      serviceId: activeService.id,
      dateIso: selectedDate,
      time: selectedTime,
      patientName: patientName.trim(),
      qrSom: activeService.priceSom,
    });
    setQrCode(null);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateContact()) return;

    const code = `AM-${Math.floor(1000 + Math.random() * 9000)}`;
    notifyClinic({ ...bookingPayload(), payment: 'clinic', code });
    setConfirmedTicket({
      code,
      cabinetId: activeCabinet.id,
      serviceId: activeService.id,
      dateIso: selectedDate,
      time: selectedTime,
      patientName: patientName.trim(),
    });
  };

  const confirmedCabinet = confirmedTicket
    ? CABINETS.find((c) => c.id === confirmedTicket.cabinetId) ?? activeCabinet
    : null;
  const confirmedService =
    confirmedTicket && confirmedCabinet
      ? confirmedCabinet.services.find((s) => s.id === confirmedTicket.serviceId) ??
        confirmedCabinet.services[0]
      : null;
  const confirmedDateLabel = confirmedTicket
    ? days.find((d) => d.iso === confirmedTicket.dateIso)?.label ??
      confirmedTicket.dateIso
    : '';

  return (
    <section id="booking" className="py-16 sm:py-24 bg-white border-t border-[#d4e3e6]">
      <div className="max-w-[1280px] mx-auto px-4 sm:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-stretch">
          {/* Left Reception Info Panel */}
          <div className="lg:col-span-5 bg-[#09303a] text-white rounded-xl p-8 sm:p-10 flex flex-col justify-between gap-8">
            <div>
              <p className="text-xs font-medium tracking-wide text-[#7ed3c8] mb-3">
                {t.kicker}
              </p>
              <h2 className="font-display text-3xl sm:text-4xl font-semibold tracking-tight text-white text-balance mb-4">
                {t.heading}
              </h2>
              <p className="text-sm sm:text-base text-[#cbe0e4] leading-relaxed">
                {t.description}
              </p>
            </div>

            <div className="space-y-4 pt-6 border-t border-[#164e5a] text-sm">
              <div className="flex items-start gap-3">
                <MapPin className="w-4 h-4 text-[#7ed3c8] shrink-0 mt-1" />
                <div>
                  <div className="font-semibold text-white">
                    {CLINIC_INFO.address[lang]}
                  </div>
                  <div className="text-xs text-[#9ec4cb] mt-0.5">
                    {t.parkingNote}
                  </div>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <Phone className="w-4 h-4 text-[#7ed3c8] shrink-0 mt-1" />
                <div>
                  <a
                    href={telHref(CLINIC_INFO.phoneMain)}
                    className="block font-mono font-medium text-white tabular-nums hover:text-[#7ed3c8] transition-colors"
                  >
                    {CLINIC_INFO.phoneMain}
                  </a>
                  <a
                    href={CONTACT_LINKS.whatsapp}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 font-mono text-xs text-[#9ec4cb] tabular-nums mt-0.5 hover:text-white transition-colors"
                  >
                    <WhatsAppIcon className="w-3.5 h-3.5" />
                    {CLINIC_INFO.phoneMobile} · {t.whatsappNote}
                  </a>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <Clock className="w-4 h-4 text-[#7ed3c8] shrink-0 mt-1" />
                <div className="text-[#cbe0e4] tabular-nums">
                  <div>{CLINIC_INFO.hoursWeekdays[lang]}</div>
                  <div className="text-xs text-[#9ec4cb] mt-0.5">
                    {CLINIC_INFO.hoursWeekend[lang]}
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Right Interactive Booking Form */}
          <div className="lg:col-span-7 bg-[#f5f9fa] border border-[#d4e3e6] rounded-xl p-6 sm:p-10">
            {confirmedTicket && confirmedCabinet && confirmedService ? (
              <div className="h-full flex flex-col justify-between gap-6">
                <div className="space-y-5">
                  <div className="inline-flex items-center gap-2 text-sm font-semibold text-[#0d6e66]">
                    <CheckCircle2 className="w-5 h-5" />
                    <span>{t.confirmedBadge}</span>
                  </div>

                  <div>
                    <p className="text-xs text-[#49636a]">{t.ticketLabel}</p>
                    <div className="font-mono text-3xl font-semibold text-[#062128] tabular-nums mt-1">
                      {confirmedTicket.code}
                    </div>
                  </div>

                  <dl className="grid grid-cols-1 sm:grid-cols-2 gap-4 py-5 border-y border-[#d4e3e6] text-sm">
                    <div>
                      <dt className="text-xs text-[#49636a]">{t.patientField}</dt>
                      <dd className="font-semibold text-[#062128] mt-1">
                        {confirmedTicket.patientName}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-xs text-[#49636a]">{t.cabinetField}</dt>
                      <dd className="font-semibold text-[#062128] mt-1">
                        {confirmedCabinet.title[lang]} ·{' '}
                        {confirmedCabinet.floorRoom[lang]}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-xs text-[#49636a]">{t.serviceField}</dt>
                      <dd className="font-semibold text-[#062128] mt-1">
                        {confirmedService.name[lang]}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-xs text-[#49636a]">{t.dateTimeField}</dt>
                      <dd className="font-semibold text-[#062128] tabular-nums mt-1">
                        {confirmedDateLabel}, {confirmedTicket.time}
                      </dd>
                    </div>
                  </dl>

                  <div className="bg-white border border-[#d4e3e6] rounded-lg p-4 text-xs sm:text-sm text-[#3b575f]">
                    <span className="font-semibold text-[#062128]">
                      {t.prepPrefix}{' '}
                    </span>
                    {confirmedCabinet.preparation[lang]}
                  </div>
                </div>

                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-2">
                  <span className="font-mono text-base font-semibold text-[#062128] tabular-nums">
                    {confirmedTicket.paidSom !== undefined
                      ? `${t.paidOnline} ${formatSom(confirmedTicket.paidSom, lang)}`
                      : confirmedTicket.qrSom !== undefined
                        ? `${t.qrPending} ${formatSom(confirmedTicket.qrSom, lang)}`
                        : `${t.payAtClinic} ${formatSom(confirmedService.priceSom, lang)}`}
                  </span>
                  <button
                    type="button"
                    onClick={() => setConfirmedTicket(null)}
                    className="px-5 py-2.5 text-sm font-semibold text-white bg-[#09303a] hover:bg-[#0d6e66] rounded-lg transition-colors cursor-pointer"
                  >
                    {t.bookAnother}
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-6">
                <div>
                  <label className="block text-xs font-semibold text-[#3b575f] mb-2">
                    {t.step1}
                  </label>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                    {CABINETS.map((cab) => {
                      const active = cab.id === activeCabinet.id;
                      return (
                        <button
                          key={cab.id}
                          type="button"
                          onClick={() => handleCabinetSwitch(cab.id)}
                          className={`px-3 py-2.5 text-xs sm:text-sm font-medium rounded-lg border text-left transition-colors cursor-pointer truncate ${
                            active
                              ? 'bg-[#09303a] text-white border-[#09303a]'
                              : 'bg-white text-[#0b2329] border-[#d4e3e6] hover:border-[#0d6e66]'
                          }`}
                        >
                          {cab.shortTitle[lang]}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="booking-service"
                    className="block text-xs font-semibold text-[#3b575f] mb-2"
                  >
                    {t.step2Prefix} «{activeCabinet.shortTitle[lang]}»
                  </label>
                  <select
                    id="booking-service"
                    value={activeService.id}
                    onChange={(e) => onChangeService(e.target.value)}
                    className="w-full px-3.5 py-2.5 text-sm bg-white border border-[#d4e3e6] rounded-lg text-[#062128] focus:outline-none focus:border-[#0d6e66]"
                  >
                    {activeCabinet.services.map((srv) => (
                      <option key={srv.id} value={srv.id}>
                        {srv.name[lang]} — {formatSom(srv.priceSom, lang)} (
                        {srv.duration[lang]})
                      </option>
                    ))}
                  </select>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label
                      htmlFor="booking-date"
                      className="block text-xs font-semibold text-[#3b575f] mb-2"
                    >
                      {t.step3}
                    </label>
                    <div className="relative">
                      <Calendar className="w-4 h-4 text-[#49636a] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                      <select
                        id="booking-date"
                        value={selectedDate}
                        onChange={(e) => setSelectedDate(e.target.value)}
                        className="w-full pl-9 pr-3 py-2.5 text-sm bg-white border border-[#d4e3e6] rounded-lg text-[#062128] focus:outline-none focus:border-[#0d6e66]"
                      >
                        {days.map((d) => (
                          <option key={d.iso} value={d.iso}>
                            {d.label}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div>
                    <span className="block text-xs font-semibold text-[#3b575f] mb-2">
                      {t.step4}
                    </span>
                    <div className="grid grid-cols-3 gap-1.5">
                      {TIME_SLOTS.map((slot) => (
                        <button
                          key={slot}
                          type="button"
                          onClick={() => setSelectedTime(slot)}
                          className={`py-2 text-xs font-mono font-medium rounded-lg border tabular-nums transition-colors cursor-pointer ${
                            selectedTime === slot
                              ? 'bg-[#0d6e66] text-white border-[#0d6e66]'
                              : 'bg-white text-[#0b2329] border-[#d4e3e6] hover:border-[#0d6e66]'
                          }`}
                        >
                          {slot}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label
                      htmlFor="patient-name"
                      className="block text-xs font-semibold text-[#3b575f] mb-1.5"
                    >
                      {t.nameLabel}
                    </label>
                    <input
                      id="patient-name"
                      type="text"
                      value={patientName}
                      onChange={(e) => setPatientName(e.target.value)}
                      placeholder={t.namePlaceholder}
                      className="w-full px-3.5 py-2.5 text-sm bg-white border border-[#d4e3e6] rounded-lg text-[#062128] focus:outline-none focus:border-[#0d6e66]"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="patient-phone"
                      className="block text-xs font-semibold text-[#3b575f] mb-1.5"
                    >
                      {t.phoneLabel}
                    </label>
                    <input
                      id="patient-phone"
                      type="tel"
                      value={patientPhone}
                      onChange={(e) => setPatientPhone(e.target.value)}
                      placeholder="+996 700 45-12-90"
                      className="w-full px-3.5 py-2.5 text-sm bg-white border border-[#d4e3e6] rounded-lg text-[#062128] focus:outline-none focus:border-[#0d6e66]"
                    />
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="patient-comment"
                    className="block text-xs font-semibold text-[#3b575f] mb-1.5"
                  >
                    {t.commentLabel}
                  </label>
                  <input
                    id="patient-comment"
                    type="text"
                    value={comment}
                    onChange={(e) => setComment(e.target.value)}
                    placeholder={t.commentPlaceholder}
                    className="w-full px-3.5 py-2.5 text-sm bg-white border border-[#d4e3e6] rounded-lg text-[#062128] focus:outline-none focus:border-[#0d6e66]"
                  />
                </div>

                {error && (
                  <p role="alert" className="text-xs font-medium text-[#9e2a2b]">
                    {error}
                  </p>
                )}

                <div className="pt-2 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div className="text-xs text-[#49636a]">
                    {t.servicePriceLabel}{' '}
                    <span className="font-mono font-semibold text-[#062128] tabular-nums">
                      {formatSom(activeService.priceSom, lang)}
                    </span>
                  </div>
                  <div className="flex flex-col sm:flex-row sm:flex-wrap sm:justify-end gap-2 shrink-0">
                    {activeService.priceSom > 0 && (
                      <button
                        type="button"
                        onClick={handlePayQr}
                        disabled={paying}
                        className="inline-flex items-center justify-center gap-2 px-5 py-3 text-sm font-semibold text-[#09303a] bg-white border border-[#09303a] hover:bg-[#e8f1f3] rounded-lg transition-colors cursor-pointer whitespace-nowrap disabled:opacity-60"
                      >
                        <QrCode className="w-4 h-4" />
                        {t.qrBtn}
                      </button>
                    )}
                    {activeService.priceSom > 0 && (
                      <button
                        type="button"
                        onClick={handlePayOnline}
                        disabled={paying}
                        className="inline-flex items-center justify-center gap-2 px-5 py-3 text-sm font-semibold text-[#09303a] bg-white border border-[#09303a] hover:bg-[#e8f1f3] rounded-lg transition-colors cursor-pointer whitespace-nowrap disabled:opacity-60 disabled:cursor-wait"
                      >
                        <CreditCard className="w-4 h-4" />
                        {paying ? t.redirecting : t.payOnlineBtn}
                      </button>
                    )}
                    <button
                      type="submit"
                      disabled={paying}
                      className="px-6 py-3 text-sm font-semibold text-white bg-[#0d6e66] hover:bg-[#09303a] rounded-lg transition-colors cursor-pointer whitespace-nowrap disabled:opacity-60"
                    >
                      {t.submitBtn}
                    </button>
                  </div>
                </div>
                {activeService.priceSom > 0 && (
                  <p className="text-[11px] text-[#49636a] leading-relaxed">
                    {t.testModeNote}
                  </p>
                )}
              </form>
            )}
          </div>
        </div>
      </div>
      <QrPaymentModal
        lang={lang}
        open={qrCode !== null}
        amountSom={activeService.priceSom}
        code={qrCode ?? ''}
        details={[
          `${activeService.name[lang]} — ${activeCabinet.title[lang]}`,
          `${selectedDate} ${selectedTime}`,
          `${patientName.trim()}, ${patientPhone.trim()}`,
        ]}
        onClose={() => setQrCode(null)}
        onReceiptSent={handleQrReceiptSent}
      />
    </section>
  );
}
