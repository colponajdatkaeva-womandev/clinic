// Simple CRM in Google Sheets. The site sends each event to a Google Apps
// Script web app (see docs/google-sheets-crm.gs) that appends a row to the
// matching tab: "Записи", "Аптека", "Оплаты", "Чат-бот".
//
// Env:
//   GOOGLE_SHEETS_WEBHOOK_URL – the Apps Script web app URL (…/exec)
//   GOOGLE_SHEETS_SECRET      – the same secret as SECRET in the script

import { CABINETS, PHARMACY_ITEMS } from '../src/data/clinicData.js';
import type { OrderInfo } from './telegram.js';

export type SheetName = 'Записи' | 'Аптека' | 'Оплаты' | 'Чат-бот';
type Row = Record<string, string | number>;

export function sheetsConfigured(): boolean {
  return Boolean(
    process.env.GOOGLE_SHEETS_WEBHOOK_URL?.trim() && process.env.GOOGLE_SHEETS_SECRET?.trim()
  );
}

export function nowBishkek(): string {
  return new Date().toLocaleString('ru-RU', {
    timeZone: 'Asia/Bishkek',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export async function appendRows(rows: { sheet: SheetName; record: Row }[]): Promise<boolean> {
  const url = process.env.GOOGLE_SHEETS_WEBHOOK_URL?.trim();
  const secret = process.env.GOOGLE_SHEETS_SECRET?.trim();
  if (!url || !secret || rows.length === 0) return false;
  if (!/^https:\/\/script\.google(usercontent)?\.com\//.test(url)) {
    console.error('GOOGLE_SHEETS_WEBHOOK_URL must be an Apps Script web app URL.');
    return false;
  }
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), 8000);
  try {
    const res = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      body: JSON.stringify({ secret, rows }),
      redirect: 'follow',
      signal: ctrl.signal,
    });
    const text = await res.text().catch(() => '');
    let ok = res.ok;
    try {
      ok = ok && JSON.parse(text).ok === true;
    } catch {
      ok = false;
    }
    if (!ok) console.error(`Google Sheets error ${res.status}: ${text.slice(0, 200)}`);
    return ok;
  } catch (err) {
    console.error('Google Sheets request failed:', err);
    return false;
  } finally {
    clearTimeout(timer);
  }
}

const PAYMENT_TEXT = {
  clinic: 'В клинике',
  pharmacy: 'В аптеке при получении',
  qr: 'QR (Элдик Банк)',
  card: 'Карта (Stripe)',
} as const;

const STATUS_TEXT = {
  clinic: 'Новая',
  pharmacy: 'Новая',
  qr: 'Проверить поступление',
  card: 'Оплачено',
} as const;

// Rows for a booking or pharmacy order (plus a payment row when paid online).
export function orderRows(
  o: OrderInfo,
  payment: keyof typeof PAYMENT_TEXT,
  extra: { stripeId?: string } = {}
): { sheet: SheetName; record: Row }[] {
  const when = nowBishkek();
  const rows: { sheet: SheetName; record: Row }[] = [];
  let what = '';

  if (o.kind === 'booking') {
    const cabinet = CABINETS.find((c) => c.id === o.cabinetId);
    const service = cabinet?.services.find((s) => s.id === o.serviceId);
    what = service?.name.ru ?? o.serviceId ?? '';
    rows.push({
      sheet: 'Записи',
      record: {
        'Создано': when,
        'Код': o.code,
        'Пациент': o.name,
        'Телефон': o.phone,
        'Email': o.email ?? '',
        'Услуга': what,
        'Кабинет': cabinet ? `${cabinet.title.ru} · ${cabinet.floorRoom.ru}` : '',
        'Дата приёма': o.date ?? '',
        'Время': o.time ?? '',
        'Сумма, сом': o.amountSom,
        'Оплата': PAYMENT_TEXT[payment],
        'Комментарий': o.comment ?? '',
        'Статус': STATUS_TEXT[payment],
      },
    });
  } else {
    const items = (o.items || '')
      .split(',')
      .filter(Boolean)
      .map((pair) => {
        const [id, qty] = pair.split(':');
        const item = PHARMACY_ITEMS.find((p) => p.id === id);
        return `${item?.name.ru ?? id} × ${qty}${item?.prescriptionRequired ? ' (Rx)' : ''}`;
      });
    what = items.join('; ');
    rows.push({
      sheet: 'Аптека',
      record: {
        'Создано': when,
        'Код': o.code,
        'Покупатель': o.name,
        'Телефон': o.phone,
        'Email': o.email ?? '',
        'Состав': what,
        'Рецепт нужен': items.some((i) => i.endsWith('(Rx)')) ? 'Да' : 'Нет',
        'Сумма, сом': o.amountSom,
        'Оплата': PAYMENT_TEXT[payment],
        'Статус': STATUS_TEXT[payment],
      },
    });
  }

  if (payment === 'card' || payment === 'qr') {
    rows.push({
      sheet: 'Оплаты',
      record: {
        'Создано': when,
        'Код': o.code,
        'Тип': o.kind === 'booking' ? 'Запись' : 'Аптека',
        'За что': what,
        'Пациент': o.name,
        'Телефон': o.phone,
        'Сумма, сом': o.amountSom,
        'Способ': PAYMENT_TEXT[payment],
        'Статус': payment === 'card' ? 'Оплачено (тест)' : 'Чек в WhatsApp — проверить',
        'Stripe ID': extra.stripeId ?? '',
      },
    });
  }
  return rows;
}

const PHONE_RE = /(?:\+?996|0)?[\s(-]*\d{3}[\s)-]*\d{2,3}[\s-]*\d{2,3}[\s-]*\d{0,3}/;

export function chatRow(question: string, reply: string, lang: string): {
  sheet: SheetName;
  record: Row;
} {
  const phone = question.match(PHONE_RE)?.[0]?.trim() ?? '';
  return {
    sheet: 'Чат-бот',
    record: {
      'Создано': nowBishkek(),
      'Язык': lang,
      'Вопрос': question.slice(0, 1000),
      'Ответ бота': reply.slice(0, 1500),
      'Телефон из сообщения': phone.replace(/\D/g, '').length >= 9 ? phone : '',
      'Статус': '',
    },
  };
}
