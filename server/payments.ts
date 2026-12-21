// Stripe Checkout (sandbox / test mode) for online booking prepayment and
// pharmacy reservations. Shared by the Vercel functions in /api and by the
// local Express dev server (server.ts).
//
// Talks to the Stripe REST API with fetch, so no extra npm dependency is needed.
// Prices are always taken from src/data/clinicData.ts on the server; the
// browser only sends ids and quantities.

import {
  CABINETS,
  PHARMACY_ITEMS,
  TIME_SLOTS,
} from '../src/data/clinicData.js';
import { createHmac, timingSafeEqual } from 'node:crypto';
import { sendPaymentEmails, type PaidSession } from './email.js';
import {
  formatOrderMessage,
  orderKeyboard,
  sendTelegram,
  telegramConfigured,
  type OrderInfo,
} from './telegram.js';
import { appendRows, orderRows, sheetsConfigured } from './sheets.js';
import { saveOrder, storeConfigured } from './store.js';

type Lang = 'ru' | 'ky' | 'en';

export interface HandlerResult {
  status: number;
  body: Record<string, unknown>;
}

const STRIPE_API = 'https://api.stripe.com/v1';
const CURRENCY = 'kgs'; // KGS is a two-decimal currency in Stripe: 1 сом = 100
const MAX_QTY = 20;

function getSecretKey(): string | null {
  const key = process.env.STRIPE_SECRET_KEY?.trim();
  if (!key) return null;
  return key;
}

function isTestKey(key: string): boolean {
  return key.startsWith('sk_test_') || key.startsWith('rk_test_');
}

function normalizeLang(value: unknown): Lang {
  return value === 'en' || value === 'ky' ? value : 'ru';
}

// Stripe Checkout has no Kyrgyz locale; Russian is the closest fit.
function stripeLocale(lang: Lang): string {
  return lang === 'en' ? 'en' : 'ru';
}

export function cleanText(value: unknown, max: number): string {
  return typeof value === 'string' ? value.trim().slice(0, max) : '';
}

export function validContact(nameRaw: unknown, phoneRaw: unknown) {
  const name = cleanText(nameRaw, 120);
  const phone = cleanText(phoneRaw, 40);
  if (name.length < 2) return { error: 'Invalid name.' } as const;
  if (phone.replace(/\D/g, '').length < 9) return { error: 'Invalid phone.' } as const;
  return { name, phone } as const;
}

function randomCode(prefix: string): string {
  return `${prefix}-${Math.floor(1000 + Math.random() * 9000)}`;
}

// Flattens nested params into Stripe's form encoding: a[b][0][c]=...
function toForm(params: Record<string, unknown>): URLSearchParams {
  const form = new URLSearchParams();
  const walk = (prefix: string, value: unknown) => {
    if (value === undefined || value === null) return;
    if (Array.isArray(value)) {
      value.forEach((v, i) => walk(`${prefix}[${i}]`, v));
    } else if (typeof value === 'object') {
      for (const [k, v] of Object.entries(value as Record<string, unknown>)) {
        walk(prefix ? `${prefix}[${k}]` : k, v);
      }
    } else {
      form.append(prefix, String(value));
    }
  };
  walk('', params);
  return form;
}

async function stripeRequest(
  key: string,
  method: 'GET' | 'POST',
  path: string,
  params?: Record<string, unknown>
): Promise<{ ok: boolean; status: number; data: any }> {
  const res = await fetch(`${STRIPE_API}${path}`, {
    method,
    headers: {
      Authorization: `Bearer ${key}`,
      'Content-Type': 'application/x-www-form-urlencoded',
    },
    body: method === 'POST' && params ? toForm(params).toString() : undefined,
  });
  const data = await res.json().catch(() => ({}));
  return { ok: res.ok, status: res.status, data };
}

function configError(): HandlerResult | null {
  const key = getSecretKey();
  if (!key) {
    return {
      status: 500,
      body: { error: 'STRIPE_SECRET_KEY is not configured on the server.' },
    };
  }
  if (!isTestKey(key)) {
    return {
      status: 500,
      body: {
        error:
          'Only Stripe test-mode (sandbox) keys are allowed: STRIPE_SECRET_KEY must start with sk_test_.',
      },
    };
  }
  return null;
}

export async function createCheckoutSession(
  input: any,
  origin: string
): Promise<HandlerResult> {
  const cfg = configError();
  if (cfg) return cfg;
  const key = getSecretKey()!;

  const lang = normalizeLang(input?.lang);
  const contact = validContact(input?.name, input?.phone);
  if ('error' in contact) return { status: 400, body: { error: contact.error } };

  let lineItems: Record<string, unknown>[] = [];
  let metadata: Record<string, string> = {};
  let anchor = '';

  if (input?.kind === 'booking') {
    const cabinet = CABINETS.find((c) => c.id === input.cabinetId);
    const service = cabinet?.services.find((s) => s.id === input.serviceId);
    if (!cabinet || !service) {
      return { status: 400, body: { error: 'Unknown service.' } };
    }
    if (service.priceSom <= 0) {
      return { status: 400, body: { error: 'This service is free.' } };
    }
    const date = cleanText(input.date, 10);
    if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) {
      return { status: 400, body: { error: 'Invalid date.' } };
    }
    const time = cleanText(input.time, 5);
    if (!TIME_SLOTS.includes(time)) {
      return { status: 400, body: { error: 'Invalid time slot.' } };
    }

    lineItems = [
      {
        quantity: 1,
        price_data: {
          currency: CURRENCY,
          unit_amount: service.priceSom * 100,
          product_data: {
            name: service.name[lang],
            description: `${cabinet.title[lang]} · ${cabinet.floorRoom[lang]} · ${date} ${time}`,
          },
        },
      },
    ];
    metadata = {
      kind: 'booking',
      code: randomCode('AM'),
      cabinetId: cabinet.id,
      serviceId: service.id,
      date,
      time,
      patientName: contact.name,
      phone: contact.phone,
      comment: cleanText(input.comment, 400),
      lang,
    };
    anchor = 'booking';
  } else if (input?.kind === 'pharmacy') {
    const rawItems: unknown[] = Array.isArray(input.items) ? input.items.slice(0, 30) : [];
    const picked: { id: string; qty: number }[] = [];
    for (const raw of rawItems) {
      const r = raw as { id?: unknown; qty?: unknown };
      const item = PHARMACY_ITEMS.find((p) => p.id === r?.id);
      const qty = Math.floor(Number(r?.qty));
      if (!item || !Number.isFinite(qty) || qty < 1 || qty > MAX_QTY) {
        return { status: 400, body: { error: 'Invalid cart item.' } };
      }
      picked.push({ id: item.id, qty });
      lineItems.push({
        quantity: qty,
        price_data: {
          currency: CURRENCY,
          unit_amount: item.priceSom * 100,
          product_data: {
            name: item.name[lang],
            description: `${item.form[lang]} · ${item.manufacturer[lang]}`,
          },
        },
      });
    }
    if (picked.length === 0) {
      return { status: 400, body: { error: 'Cart is empty.' } };
    }
    metadata = {
      kind: 'pharmacy',
      code: randomCode('RX'),
      items: picked.map((p) => `${p.id}:${p.qty}`).join(',').slice(0, 500),
      patientName: contact.name,
      phone: contact.phone,
      lang,
    };
    anchor = 'pharmacy';
  } else {
    return { status: 400, body: { error: 'Unknown checkout kind.' } };
  }

  const base = origin.replace(/\/+$/, '');
  const result = await stripeRequest(key, 'POST', '/checkout/sessions', {
    mode: 'payment',
    locale: stripeLocale(lang),
    line_items: lineItems,
    metadata,
    payment_intent_data: { metadata },
    success_url: `${base}/?checkout=success&session_id={CHECKOUT_SESSION_ID}#${anchor}`,
    cancel_url: `${base}/?checkout=cancel&kind=${anchor}#${anchor}`,
  });

  if (!result.ok || typeof result.data?.url !== 'string') {
    console.error('Stripe checkout error:', result.status, result.data?.error);
    return {
      status: 502,
      body: { error: result.data?.error?.message || 'Stripe request failed.' },
    };
  }

  return { status: 200, body: { url: result.data.url } };
}

export async function getCheckoutSession(id: unknown): Promise<HandlerResult> {
  const cfg = configError();
  if (cfg) return cfg;
  const key = getSecretKey()!;

  if (typeof id !== 'string' || !/^cs_test_[A-Za-z0-9_]+$/.test(id)) {
    return { status: 400, body: { error: 'Invalid session id.' } };
  }

  const result = await stripeRequest(key, 'GET', `/checkout/sessions/${id}`);
  if (!result.ok) {
    return {
      status: result.status === 404 ? 404 : 502,
      body: { error: result.data?.error?.message || 'Stripe request failed.' },
    };
  }

  const s = result.data;
  if (s.payment_status === 'paid') {
    // Fallback for when the Stripe webhook is not configured. Resend
    // idempotency keys make sure the emails go out only once.
    await Promise.allSettled([
      sendPaymentEmails(toPaidSession(s)).catch((err) => console.error('Email error:', err)),
      notifyTelegramPaid(key, s).catch((err) => console.error('Telegram error:', err)),
    ]);
  }
  return {
    status: 200,
    body: {
      paid: s.payment_status === 'paid',
      status: s.status,
      amountTotalSom: typeof s.amount_total === 'number' ? s.amount_total / 100 : null,
      metadata: s.metadata ?? {},
    },
  };
}

// Origin of the site for Stripe redirect URLs.
export function resolveOrigin(headers: {
  get(name: string): string | null | undefined;
}): string {
  const fromEnv = process.env.APP_URL?.trim();
  if (fromEnv && /^https?:\/\//.test(fromEnv)) return fromEnv;
  const host = headers.get('x-forwarded-host') || headers.get('host') || 'localhost:3000';
  const proto =
    headers.get('x-forwarded-proto') ||
    (host.startsWith('localhost') || host.startsWith('127.0.0.1') ? 'http' : 'https');
  return `${proto.split(',')[0].trim()}://${host.split(',')[0].trim()}`;
}

function toPaidSession(s: any): PaidSession {
  return {
    id: String(s.id),
    amountTotalSom: typeof s.amount_total === 'number' ? s.amount_total / 100 : null,
    customerEmail: s.customer_details?.email ?? s.customer_email ?? null,
    metadata: s.metadata ?? {},
  };
}

// Verifies the Stripe-Signature header (HMAC-SHA256 over "timestamp.rawBody").
function verifyStripeSignature(
  rawBody: string,
  header: string | null | undefined,
  secret: string,
  toleranceSec = 300
): boolean {
  if (!header) return false;
  let timestamp = '';
  const signatures: string[] = [];
  for (const part of header.split(',')) {
    const [k, v] = part.split('=', 2);
    if (k === 't') timestamp = v;
    if (k === 'v1' && v) signatures.push(v);
  }
  const ts = Number(timestamp);
  if (!timestamp || !Number.isFinite(ts) || signatures.length === 0) return false;
  if (Math.abs(Date.now() / 1000 - ts) > toleranceSec) return false;
  const expected = createHmac('sha256', secret).update(`${timestamp}.${rawBody}`).digest();
  return signatures.some((sig) => {
    const got = Buffer.from(sig, 'hex');
    return got.length === expected.length && timingSafeEqual(got, expected);
  });
}

// POST /api/stripe-webhook – Stripe calls this after checkout.session.completed.
export async function handleStripeWebhook(
  rawBody: string,
  signatureHeader: string | null | undefined
): Promise<HandlerResult> {
  const secret = process.env.STRIPE_WEBHOOK_SECRET?.trim();
  if (!secret) {
    return { status: 500, body: { error: 'STRIPE_WEBHOOK_SECRET is not configured.' } };
  }
  if (!verifyStripeSignature(rawBody, signatureHeader, secret)) {
    return { status: 400, body: { error: 'Invalid signature.' } };
  }

  let event: any;
  try {
    event = JSON.parse(rawBody);
  } catch {
    return { status: 400, body: { error: 'Invalid JSON.' } };
  }

  if (event.livemode) {
    return { status: 200, body: { received: true, ignored: 'live mode' } };
  }

  if (
    (event.type === 'checkout.session.completed' ||
      event.type === 'checkout.session.async_payment_succeeded') &&
    event.data?.object?.payment_status === 'paid'
  ) {
    const key = getSecretKey();
    await Promise.allSettled([
      sendPaymentEmails(toPaidSession(event.data.object)),
      key && isTestKey(key)
        ? notifyTelegramPaid(key, event.data.object)
        : Promise.resolve(),
    ]);
  }

  return { status: 200, body: { received: true } };
}

// Sends one Telegram message per paid Checkout Session. Both the webhook and
// the patient's return to the site can trigger it, so the PaymentIntent is
// marked with metadata.tg_notified to avoid duplicates.
async function notifyTelegramPaid(key: string, s: any): Promise<void> {
  if (!telegramConfigured() && !sheetsConfigured() && !storeConfigured()) return;
  const piId = typeof s.payment_intent === 'string' ? s.payment_intent : s.payment_intent?.id;
  if (piId) {
    const pi = await stripeRequest(key, 'GET', `/payment_intents/${piId}`);
    if (pi.ok && pi.data?.metadata?.tg_notified === '1') return;
    await stripeRequest(key, 'POST', `/payment_intents/${piId}`, {
      metadata: { tg_notified: '1' },
    });
  }
  const m = s.metadata ?? {};
  const info: OrderInfo = {
      kind: m.kind === 'pharmacy' ? 'pharmacy' : 'booking',
      code: m.code || '',
      name: m.patientName || '',
      phone: m.phone || '',
      email: s.customer_details?.email ?? null,
      comment: m.comment,
      cabinetId: m.cabinetId,
      serviceId: m.serviceId,
      date: m.date,
      time: m.time,
      items: m.items,
      amountSom: typeof s.amount_total === 'number' ? s.amount_total / 100 : 0,
  };
  await Promise.allSettled([
    sendTelegram(formatOrderMessage(info, 'card'), orderKeyboard(info.kind)),
    appendRows(orderRows(info, 'card', { stripeId: String(s.id ?? '') })),
    saveOrder(info, 'card'),
  ]);
}
