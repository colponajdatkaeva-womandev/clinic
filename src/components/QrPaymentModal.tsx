import { useEffect } from 'react';
import { CheckCircle2, QrCode, X } from 'lucide-react';
import { CLINIC_INFO, formatSom, whatsappMessageLink } from '../data/clinicData';
import { Lang } from '../data/translations';
import { WhatsAppIcon } from './SocialLinks';

const TEXT = {
  ru: {
    title: 'Оплата по QR-коду',
    step1: 'Откройте приложение любого банка Кыргызстана и отсканируйте QR-код.',
    step2: 'Введите сумму к оплате и подтвердите перевод.',
    step3: 'Сделайте скриншот чека и отправьте его нам в WhatsApp — кнопка ниже.',
    amount: 'Сумма к оплате',
    recipient: 'Получатель',
    order: 'Номер',
    sendReceipt: 'Я оплатил(а) — отправить чек в WhatsApp',
    note: 'В WhatsApp откроется сообщение с данными заказа. Прикрепите к нему скриншот чека и отправьте. Администратор подтвердит оплату.',
    close: 'Закрыть',
    mobileHint: 'На телефоне: сохраните QR-код (долгое нажатие) и загрузите его в банковское приложение.',
  },
  ky: {
    title: 'QR-код аркылуу төлөө',
    step1: 'Кыргызстандын каалаган банкынын тиркемесин ачып, QR-кодду сканерлеңиз.',
    step2: 'Төлөм суммасын киргизип, которууну ырастаңыз.',
    step3: 'Чектин скриншотун алып, бизге WhatsApp аркылуу жөнөтүңүз — төмөнкү баскыч.',
    amount: 'Төлөм суммасы',
    recipient: 'Алуучу',
    order: 'Номер',
    sendReceipt: 'Төлөдүм — чекти WhatsApp аркылуу жөнөтүү',
    note: 'WhatsApp-та заказдын маалыматы менен билдирүү ачылат. Ага чектин скриншотун тиркеп жөнөтүңүз. Администратор төлөмдү ырастайт.',
    close: 'Жабуу',
    mobileHint: 'Телефондо: QR-кодду сактап (узак басуу), банк тиркемесине жүктөңүз.',
  },
  en: {
    title: 'Pay by QR code',
    step1: 'Open any Kyrgyz banking app and scan the QR code.',
    step2: 'Enter the amount due and confirm the transfer.',
    step3: 'Take a screenshot of the receipt and send it to us on WhatsApp using the button below.',
    amount: 'Amount due',
    recipient: 'Recipient',
    order: 'Reference',
    sendReceipt: 'I have paid — send receipt on WhatsApp',
    note: 'WhatsApp will open with your order details. Attach the receipt screenshot and send it. Our administrator will confirm the payment.',
    close: 'Close',
    mobileHint: 'On a phone: save the QR code (long press) and upload it in your banking app.',
  },
} as const;

interface QrPaymentModalProps {
  lang: Lang;
  open: boolean;
  amountSom: number;
  code: string;
  // Lines describing the order, included in the WhatsApp message.
  details: string[];
  onClose: () => void;
  // Called after the patient taps "send receipt".
  onReceiptSent: () => void;
}

export function QrPaymentModal({
  lang,
  open,
  amountSom,
  code,
  details,
  onClose,
  onReceiptSent,
}: QrPaymentModalProps) {
  const t = TEXT[lang];

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null;

  const message = [
    lang === 'en'
      ? `Hello! I paid by QR code. Receipt attached.`
      : lang === 'ky'
        ? `Саламатсызбы! QR-код аркылуу төлөдүм. Чекти тиркейм.`
        : `Здравствуйте! Я оплатил(а) по QR-коду. Чек прикрепляю.`,
    `${t.order}: ${code}`,
    ...details,
    `${t.amount}: ${formatSom(amountSom, lang)}`,
  ].join('\n');

  return (
    <div
      className="fixed inset-0 z-[60] flex items-center justify-center bg-[#062128]/70 p-4"
      role="dialog"
      aria-modal="true"
      aria-label={t.title}
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-md max-h-[92vh] overflow-y-auto rounded-2xl bg-white p-5 sm:p-6 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={onClose}
          aria-label={t.close}
          className="absolute right-3 top-3 rounded-full p-1.5 text-[#49636a] hover:bg-[#e8f1f3] cursor-pointer"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="flex items-center gap-2 text-[#062128]">
          <QrCode className="w-5 h-5 text-[#0d6e66]" />
          <h3 className="text-lg font-semibold">{t.title}</h3>
        </div>

        <div className="mt-4 grid grid-cols-2 gap-3 rounded-xl bg-[#f2f8f9] p-3 text-xs">
          <div>
            <div className="text-[#49636a]">{t.amount}</div>
            <div className="mt-0.5 font-mono text-lg font-semibold text-[#062128] tabular-nums">
              {formatSom(amountSom, lang)}
            </div>
          </div>
          <div>
            <div className="text-[#49636a]">{t.order}</div>
            <div className="mt-0.5 font-mono text-lg font-semibold text-[#062128]">{code}</div>
          </div>
          <div className="col-span-2">
            <div className="text-[#49636a]">{t.recipient}</div>
            <div className="mt-0.5 font-medium text-[#062128]">
              {CLINIC_INFO.qrPayment.bank} · {CLINIC_INFO.qrPayment.phone}
            </div>
          </div>
        </div>

        <img
          src={CLINIC_INFO.qrPayment.image}
          alt={`${t.title}: ${CLINIC_INFO.qrPayment.bank} ${CLINIC_INFO.qrPayment.phone}`}
          className="mx-auto mt-4 w-full max-w-[280px] rounded-lg border border-[#e8f1f3]"
        />
        <p className="mt-2 text-center text-[11px] text-[#49636a]">{t.mobileHint}</p>

        <ol className="mt-4 space-y-2 text-sm text-[#3b575f]">
          {[t.step1, t.step2, t.step3].map((step, i) => (
            <li key={i} className="flex gap-2">
              <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#0d6e66] text-[11px] font-semibold text-white">
                {i + 1}
              </span>
              <span>{step}</span>
            </li>
          ))}
        </ol>

        <a
          href={whatsappMessageLink(message)}
          target="_blank"
          rel="noopener noreferrer"
          onClick={onReceiptSent}
          className="mt-5 flex w-full items-center justify-center gap-2 rounded-lg bg-[#25D366] px-4 py-3 text-sm font-semibold text-[#062128] hover:bg-[#1fb857] transition-colors"
        >
          <WhatsAppIcon className="w-5 h-5" />
          {t.sendReceipt}
        </a>
        <p className="mt-2 flex gap-1.5 text-[11px] leading-relaxed text-[#49636a]">
          <CheckCircle2 className="w-3.5 h-3.5 shrink-0 mt-0.5 text-[#0d6e66]" />
          {t.note}
        </p>
      </div>
    </div>
  );
}
