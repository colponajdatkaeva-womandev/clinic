// Telegram notifications for the clinic: new bookings, pharmacy reservations,
// QR payments (receipt sent to WhatsApp) and successful card payments.
//
// Env:
//   TELEGRAM_BOT_TOKEN – token from @BotFather
//   TELEGRAM_CHAT_ID   – chat id(s) that receive notifications, comma-separated
//                        (a person, a group or a channel the bot is a member of)

import {
  CABINETS,
  PHARMACY_ITEMS,
  TIME_SLOTS,
  formatSom,
} from '../src/data/clinicData.js';
import { cleanText, validContact, type HandlerResult } from './payments.js';
import { appendRows, orderRows } from './sheets.js';
import { saveOrder } from './store.js';

const MAX_QTY = 20;

function esc(value: unknown): string {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

export function telegramConfigured(): boolean {
  return Boolean(process.env.TELEGRAM_BOT_TOKEN?.trim() && process.env.TELEGRAM_CHAT_ID?.trim());
}

export async function sendTelegram(html: string, replyMarkup?: unknown): Promise<boolean> {
  const token = process.env.TELEGRAM_BOT_TOKEN?.trim();
  const chats = (process.env.TELEGRAM_CHAT_ID || '')
    .split(',')
    .map((s) => s.trim())
    .filter((s) => /^-?\d+$|^@[A-Za-z0-9_]{5,}$/.test(s));
  if (!token || chats.length === 0) {
    console.warn('Telegram is not configured: notification skipped.');
    return false;
  }
  const results = await Promise.allSettled(
    chats.map(async (chat_id) => {
      const res = await fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          chat_id,
          text: html.slice(0, 4000),
          parse_mode: 'HTML',
          disable_web_page_preview: true,
          ...(replyMarkup ? { reply_markup: replyMarkup } : {}),
        }),
      });
      if (!res.ok) {
        const body = await res.text().catch(() => '');
        throw new Error(`Telegram ${res.status} for chat ${chat_id}: ${body.slice(0, 200)}`);
      }
    })
  );
  let ok = false;
  for (const r of results) {
    if (r.status === 'fulfilled') ok = true;
    else console.error(r.reason);
  }
  return ok;
}

// Kyrgyz numbers are often typed locally (0555 123 456 or 555 123 456).
function whatsappNumber(phone: string): string | null {
  let d = phone.replace(/\D/g, '');
  if (d.length === 10 && d.startsWith('0')) d = '996' + d.slice(1);
  else if (d.length === 9) d = '996' + d;
  return d.length >= 11 ? d : null;
}

// CRM in Telegram: each order message ends with a status line and has buttons
// that change it (handled by api/telegram-webhook.ts).
export const STATUS_PREFIX = '📌 Статус:';

export const STATUS_BUTTONS = {
  booking: [
    ['b_ok', '✅ Подтверждено'],
    ['b_came', '🏥 Пришёл'],
    ['b_no', '🚫 Не пришёл'],
    ['b_cancel', '❌ Отменено'],
  ],
  pharmacy: [
    ['p_ready', '📦 Собран'],
    ['p_given', '✅ Выдан'],
    ['p_cancel', '❌ Отменён'],
  ],
} as const;

export function statusLabel(code: string): string | null {
  for (const list of Object.values(STATUS_BUTTONS)) {
    for (const [c, label] of list) if (c === code) return label;
  }
  return null;
}

export function orderKeyboard(kind: 'booking' | 'pharmacy') {
  const buttons = STATUS_BUTTONS[kind].map(([code, label]) => ({
    text: label,
    callback_data: `st:${code}`,
  }));
  const rows = [];
  for (let i = 0; i < buttons.length; i += 2) rows.push(buttons.slice(i, i + 2));
  return { inline_keyboard: rows };
}

export interface OrderInfo {
  kind: 'booking' | 'pharmacy';
  code: string;
  name: string;
  phone: string;
  email?: string | null;
  comment?: string;
  // booking
  cabinetId?: string;
  serviceId?: string;
  date?: string;
  time?: string;
  // pharmacy: "id:qty,id:qty"
  items?: string;
  amountSom: number;
}

const PAYMENT_LABEL = {
  clinic: '🏥 Оплата в клинике',
  pharmacy: '🏥 Оплата в аптеке при получении',
  qr: '📱 Оплачено по QR (Элдик Банк) — чек придёт в WhatsApp, проверьте поступление',
  card: '💳 Оплачено картой онлайн (Stripe, тест)',
} as const;

export function formatOrderMessage(
  o: OrderInfo,
  payment: keyof typeof PAYMENT_LABEL
): string {
  const lines: string[] = [];
  if (o.kind === 'booking') {
    const cabinet = CABINETS.find((c) => c.id === o.cabinetId);
    const service = cabinet?.services.find((s) => s.id === o.serviceId);
    lines.push(`🗓 <b>Новая запись на приём</b> · <code>${esc(o.code)}</code>`);
    lines.push(`<b>Услуга:</b> ${esc(service?.name.ru ?? o.serviceId)}`);
    if (cabinet) lines.push(`<b>Кабинет:</b> ${esc(cabinet.title.ru)} · ${esc(cabinet.floorRoom.ru)}`);
    lines.push(`<b>Дата и время:</b> ${esc(o.date)} ${esc(o.time)}`);
  } else {
    lines.push(`💊 <b>Новый заказ в аптеке</b> · <code>${esc(o.code)}</code>`);
    for (const pair of (o.items || '').split(',').filter(Boolean)) {
      const [id, qty] = pair.split(':');
      const item = PHARMACY_ITEMS.find((p) => p.id === id);
      const rx = item?.prescriptionRequired ? ' (Rx — нужен рецепт)' : '';
      lines.push(`• ${esc(item?.name.ru ?? id)} × ${esc(qty)}${rx}`);
    }
  }
  lines.push(`<b>Сумма:</b> ${esc(formatSom(o.amountSom, 'ru'))}`);
  lines.push(PAYMENT_LABEL[payment]);
  lines.push('');
  lines.push(`👤 ${esc(o.name)}`);
  const wa = whatsappNumber(o.phone);
  lines.push(`📞 ${esc(o.phone)}${wa ? ` · <a href="https://wa.me/${wa}">WhatsApp</a>` : ''}`);
  if (o.email) lines.push(`✉️ ${esc(o.email)}`);
  if (o.comment) lines.push(`💬 ${esc(o.comment)}`);
  lines.push('');
  lines.push(`${STATUS_PREFIX} Новая`);
  return lines.join('\n');
}

// POST /api/notify – sent by the site for bookings / reservations that are
// paid at the clinic or by QR (card payments are reported from Stripe).
export async function handleNotify(input: any): Promise<HandlerResult> {
  const contact = validContact(input?.name, input?.phone);
  if ('error' in contact) return { status: 400, body: { error: contact.error } };

  const code = cleanText(input?.code, 10);
  const payment = input?.payment === 'qr' ? 'qr' : 'clinic';
  let info: OrderInfo;

  if (input?.kind === 'booking') {
    if (!/^AM-\d{4}$/.test(code)) return { status: 400, body: { error: 'Invalid code.' } };
    const cabinet = CABINETS.find((c) => c.id === input.cabinetId);
    const service = cabinet?.services.find((s) => s.id === input.serviceId);
    const date = cleanText(input.date, 10);
    const time = cleanText(input.time, 5);
    if (!cabinet || !service) return { status: 400, body: { error: 'Unknown service.' } };
    if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || !TIME_SLOTS.includes(time)) {
      return { status: 400, body: { error: 'Invalid date or time.' } };
    }
    info = {
      kind: 'booking',
      code,
      ...contact,
      comment: cleanText(input.comment, 400),
      cabinetId: cabinet.id,
      serviceId: service.id,
      date,
      time,
      amountSom: service.priceSom,
    };
  } else if (input?.kind === 'pharmacy') {
    if (!/^RX-\d{4}$/.test(code)) return { status: 400, body: { error: 'Invalid code.' } };
    const raw: unknown[] = Array.isArray(input.items) ? input.items.slice(0, 30) : [];
    const picked: string[] = [];
    let total = 0;
    for (const r of raw as { id?: unknown; qty?: unknown }[]) {
      const item = PHARMACY_ITEMS.find((p) => p.id === r?.id);
      const qty = Math.floor(Number(r?.qty));
      if (!item || !Number.isFinite(qty) || qty < 1 || qty > MAX_QTY) {
        return { status: 400, body: { error: 'Invalid cart item.' } };
      }
      picked.push(`${item.id}:${qty}`);
      total += item.priceSom * qty;
    }
    if (picked.length === 0) return { status: 400, body: { error: 'Cart is empty.' } };
    info = { kind: 'pharmacy', code, ...contact, items: picked.join(','), amountSom: total };
  } else {
    return { status: 400, body: { error: 'Unknown kind.' } };
  }

  const label = payment === 'qr' ? 'qr' : info.kind === 'pharmacy' ? 'pharmacy' : 'clinic';
  const [tg, sheet] = await Promise.allSettled([
    sendTelegram(formatOrderMessage(info, label), orderKeyboard(info.kind)),
    appendRows(orderRows(info, label)),
    saveOrder(info, label),
  ]);
  const sent = tg.status === 'fulfilled' && tg.value;
  const saved = sheet.status === 'fulfilled' && sheet.value;
  console.log(
    `Notify ${info.kind} ${info.code}: telegram ${sent ? 'sent' : 'NOT sent'}, sheet ${saved ? 'saved' : 'NOT saved'}`
  );
  return { status: 200, body: { ok: true, notified: sent } };
}
