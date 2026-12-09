// Email notifications via Resend (https://resend.com) after a successful
// Stripe payment: a receipt to the patient (email entered on the Stripe page)
// and a notice to the clinic (CLINIC_NOTIFY_EMAIL).
//
// Env:
//   RESEND_API_KEY       – required, starts with re_
//   CLINIC_NOTIFY_EMAIL  – clinic inbox for notices (comma-separated for several)
//   EMAIL_FROM           – sender, e.g. "Aethera Med <noreply@your-domain.kg>".
//                          Defaults to Resend's test sender onboarding@resend.dev,
//                          which can only deliver to your own Resend account email.

import {
  CABINETS,
  CLINIC_INFO,
  PHARMACY_ITEMS,
  formatSom,
} from '../src/data/clinicData.js';

const RESEND_API = 'https://api.resend.com/emails';
const DEFAULT_FROM = 'Aethera Med <onboarding@resend.dev>';

export interface PaidSession {
  id: string;
  amountTotalSom: number | null;
  customerEmail: string | null;
  metadata: Record<string, string>;
}

function esc(value: unknown): string {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function isEmail(value: unknown): value is string {
  return typeof value === 'string' && /^[^\s@<>]+@[^\s@<>]+\.[^\s@<>]+$/.test(value);
}

type MailLang = 'ru' | 'en';

interface Line {
  label: string;
  value: string;
}

function describe(session: PaidSession, lang: MailLang) {
  const m = session.metadata;
  const L = lang === 'en';
  const total = formatSom(session.amountTotalSom ?? 0, lang);
  const lines: Line[] = [];
  let title: string;

  if (m.kind === 'pharmacy') {
    title = L ? 'Pharmacy order paid' : 'Заказ в аптеке оплачен';
    const items = (m.items || '')
      .split(',')
      .filter(Boolean)
      .map((pair) => {
        const [id, qty] = pair.split(':');
        const item = PHARMACY_ITEMS.find((p) => p.id === id);
        return `${item ? item.name[lang] : id} × ${qty}`;
      });
    lines.push({ label: L ? 'Order code' : 'Код заказа', value: m.code });
    lines.push({ label: L ? 'Items' : 'Состав', value: items.join('<br>') });
    lines.push({
      label: L ? 'Pickup' : 'Выдача',
      value: L
        ? 'Clinic pharmacy, 1st floor, East Wing'
        : 'Аптека клиники, 1-й этаж, восточное крыло',
    });
  } else {
    title = L ? 'Appointment paid' : 'Запись оплачена';
    const cabinet = CABINETS.find((c) => c.id === m.cabinetId);
    const service = cabinet?.services.find((s) => s.id === m.serviceId);
    lines.push({ label: L ? 'Ticket' : 'Талон', value: m.code });
    lines.push({
      label: L ? 'Service' : 'Услуга',
      value: service ? service.name[lang] : m.serviceId,
    });
    if (cabinet) {
      lines.push({
        label: L ? 'Room' : 'Кабинет',
        value: `${cabinet.title[lang]} · ${cabinet.floorRoom[lang]}`,
      });
    }
    lines.push({ label: L ? 'Date & time' : 'Дата и время', value: `${m.date} ${m.time}` });
    if (cabinet) {
      lines.push({ label: L ? 'Preparation' : 'Подготовка', value: cabinet.preparation[lang] });
    }
  }
  lines.push({ label: L ? 'Paid' : 'Оплачено', value: total });
  return { title, lines };
}

function table(lines: Line[], extra: Line[] = []): string {
  return [...lines, ...extra]
    .map(
      (l) =>
        `<tr><td style="padding:6px 12px 6px 0;color:#49636a;vertical-align:top;white-space:nowrap">${esc(
          l.label
        )}</td><td style="padding:6px 0;color:#062128;font-weight:600">${
          // values built from our own data may contain <br>; patient input is escaped below
          l.value
        }</td></tr>`
    )
    .join('');
}

function layout(heading: string, intro: string, rows: string, footer: string): string {
  return `<!doctype html><html><body style="margin:0;background:#f5f9fa;font-family:Arial,Helvetica,sans-serif">
<div style="max-width:560px;margin:0 auto;padding:24px">
<div style="background:#09303a;color:#fff;padding:20px 24px;border-radius:12px 12px 0 0;font-size:18px;font-weight:bold">Aethera Med</div>
<div style="background:#fff;border:1px solid #d4e3e6;border-top:0;padding:24px;border-radius:0 0 12px 12px">
<h1 style="margin:0 0 8px;font-size:20px;color:#062128">${esc(heading)}</h1>
<p style="margin:0 0 16px;color:#3b575f;font-size:14px;line-height:1.5">${intro}</p>
<table style="border-collapse:collapse;font-size:14px;width:100%">${rows}</table>
<p style="margin:20px 0 0;color:#49636a;font-size:12px;line-height:1.5">${footer}</p>
</div></div></body></html>`;
}

function patientEmail(session: PaidSession) {
  const lang: MailLang = session.metadata.lang === 'en' ? 'en' : 'ru';
  const L = lang === 'en';
  const { title, lines } = describe(session, lang);
  const safeLines = lines.map((l) =>
    l.label === (L ? 'Items' : 'Состав') ? l : { ...l, value: esc(l.value) }
  );
  const name = esc(session.metadata.patientName);
  const intro = L
    ? `${name}, thank you! Your payment has been received.`
    : `${name}, спасибо! Ваша оплата получена.`;
  const footer = `${esc(CLINIC_INFO.address[lang])} · ${esc(CLINIC_INFO.phoneMain)}<br>${
    L
      ? 'Test payment (Stripe sandbox): no real money was charged.'
      : 'Тестовый платёж (Stripe sandbox): реальные деньги не списывались.'
  }`;
  return {
    subject: `${title} — ${session.metadata.code} · Aethera Med`,
    html: layout(title, intro, table(safeLines), footer),
  };
}

function clinicEmail(session: PaidSession) {
  const m = session.metadata;
  const { title, lines } = describe(session, 'ru');
  const safeLines = lines.map((l) => (l.label === 'Состав' ? l : { ...l, value: esc(l.value) }));
  const extra: Line[] = [
    { label: 'Пациент', value: esc(m.patientName) },
    { label: 'Телефон', value: esc(m.phone) },
    { label: 'Email', value: esc(session.customerEmail || '—') },
  ];
  if (m.comment) extra.push({ label: 'Комментарий', value: esc(m.comment) });
  extra.push({ label: 'Stripe', value: esc(session.id) });
  const kindLabel = m.kind === 'pharmacy' ? 'заказ в аптеке' : 'запись на приём';
  return {
    subject: `Новая онлайн-оплата: ${kindLabel} ${m.code}`,
    html: layout(
      `Новая онлайн-оплата: ${kindLabel}`,
      'Пациент оплатил онлайн на сайте.',
      table(safeLines, extra),
      'Тестовый платёж (Stripe sandbox).'
    ),
  };
}

async function sendOne(
  key: string,
  idempotencyKey: string,
  to: string[],
  mail: { subject: string; html: string },
  replyTo?: string
): Promise<void> {
  const res = await fetch(RESEND_API, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${key}`,
      'Content-Type': 'application/json',
      'Idempotency-Key': idempotencyKey,
    },
    body: JSON.stringify({
      from: process.env.EMAIL_FROM?.trim() || DEFAULT_FROM,
      to,
      subject: mail.subject,
      html: mail.html,
      ...(replyTo ? { reply_to: replyTo } : {}),
    }),
  });
  // 409 = the same email is already being sent / was sent (webhook and
  // redirect both trigger it); that is fine.
  if (!res.ok && res.status !== 409) {
    const text = await res.text().catch(() => '');
    console.error(`Resend error ${res.status} for ${idempotencyKey}: ${text.slice(0, 300)}`);
  }
}

// Sends both emails once per Stripe session (Resend idempotency keys).
export async function sendPaymentEmails(session: PaidSession): Promise<void> {
  const key = process.env.RESEND_API_KEY?.trim();
  if (!key) {
    console.warn('RESEND_API_KEY is not set: payment emails are skipped.');
    return;
  }

  const tasks: Promise<void>[] = [];

  if (isEmail(session.customerEmail)) {
    tasks.push(
      sendOne(key, `payment/${session.id}/patient`, [session.customerEmail], patientEmail(session))
    );
  }

  const clinicTo = (process.env.CLINIC_NOTIFY_EMAIL || '')
    .split(',')
    .map((s) => s.trim())
    .filter(isEmail);
  if (clinicTo.length > 0) {
    tasks.push(
      sendOne(
        key,
        `payment/${session.id}/clinic`,
        clinicTo,
        clinicEmail(session),
        isEmail(session.customerEmail) ? session.customerEmail : undefined
      )
    );
  }

  await Promise.allSettled(tasks);
}
