// Admin panel API. Sign-in without a password: a one-time 6-digit code is
// sent to the clinic's Telegram chat(s); entering it gives a 7-day session.

import { randomBytes, randomInt } from 'node:crypto';
import { sendTelegram } from './telegram.js';
import {
  ORDER_STATUSES,
  listChats,
  listOrders,
  redis,
  setOrderStatus,
  storeConfigured,
} from './store.js';
import type { HandlerResult } from './payments.js';

const SESSION_TTL = 7 * 24 * 3600;

let botUsername: string | null = null;

// The bot's @username, for the "Open bot" button on the sign-in screen.
async function getBotUsername(): Promise<string | null> {
  if (botUsername) return botUsername;
  const token = process.env.TELEGRAM_BOT_TOKEN?.trim();
  if (!token) return null;
  try {
    const res = await fetch(`https://api.telegram.org/bot${token}/getMe`);
    const data: any = await res.json();
    if (data?.ok && typeof data.result?.username === 'string') botUsername = data.result.username;
  } catch {
    /* ignore: the button is optional */
  }
  return botUsername;
}
const CODE_TTL = 300;

function notReady(): HandlerResult | null {
  if (!storeConfigured()) {
    return { status: 503, body: { error: 'Database is not connected.' } };
  }
  return null;
}

export async function requestLoginCode(): Promise<HandlerResult> {
  const nr = notReady();
  if (nr) return nr;
  // one code per minute
  const allowed = await redis('SET', 'login:throttle', '1', 'NX', 'EX', 60);
  if (allowed !== 'OK') {
    return {
      status: 429,
      body: { error: 'Код уже отправлен. Подождите минуту.', bot: await getBotUsername() },
    };
  }
  const code = String(randomInt(100000, 1000000));
  await redis('SET', 'login:code', code, 'EX', CODE_TTL);
  await redis('DEL', 'login:fails');
  const sent = await sendTelegram(
    `🔐 Код входа в админ-панель Aethera Med: <code>${code}</code>\nДействует 5 минут. Если вы его не запрашивали, просто проигнорируйте.`
  );
  if (!sent) return { status: 502, body: { error: 'Не удалось отправить код в Telegram.' } };
  return { status: 200, body: { ok: true, bot: await getBotUsername() } };
}

export async function login(input: any): Promise<HandlerResult> {
  const nr = notReady();
  if (nr) return nr;
  const fails = Number((await redis('GET', 'login:fails')) ?? 0);
  if (fails >= 5) {
    await redis('DEL', 'login:code');
    return { status: 429, body: { error: 'Слишком много попыток. Запросите новый код.' } };
  }
  const code = typeof input?.code === 'string' ? input.code.replace(/\D/g, '') : '';
  const expected = await redis('GET', 'login:code');
  if (!expected || code !== expected) {
    await redis('INCR', 'login:fails');
    await redis('EXPIRE', 'login:fails', CODE_TTL);
    return { status: 401, body: { error: 'Неверный или устаревший код.' } };
  }
  await redis('DEL', 'login:code', 'login:fails');
  const token = randomBytes(32).toString('hex');
  await redis('SET', `session:${token}`, '1', 'EX', SESSION_TTL);
  return { status: 200, body: { ok: true, token } };
}

async function authorized(authHeader: string | null | undefined): Promise<boolean> {
  const token = authHeader?.replace(/^Bearer\s+/i, '').trim() ?? '';
  if (!/^[a-f0-9]{64}$/.test(token)) return false;
  return (await redis('GET', `session:${token}`)) === '1';
}

export async function adminData(authHeader: string | null | undefined): Promise<HandlerResult> {
  const nr = notReady();
  if (nr) return nr;
  if (!(await authorized(authHeader))) return { status: 401, body: { error: 'Нужно войти.' } };
  const [orders, chats] = await Promise.all([listOrders(), listChats()]);
  return { status: 200, body: { orders, chats, statuses: ORDER_STATUSES } };
}

export async function adminSetStatus(
  authHeader: string | null | undefined,
  input: any
): Promise<HandlerResult> {
  const nr = notReady();
  if (nr) return nr;
  if (!(await authorized(authHeader))) return { status: 401, body: { error: 'Нужно войти.' } };
  const id = typeof input?.id === 'string' ? input.id.slice(0, 60) : '';
  const status = typeof input?.status === 'string' ? input.status : '';
  const order = await setOrderStatus({ id }, status, 'админ-панель');
  if (!order) return { status: 400, body: { error: 'Не удалось изменить статус.' } };
  return { status: 200, body: { ok: true, order } };
}

export async function adminLogout(authHeader: string | null | undefined): Promise<HandlerResult> {
  const token = authHeader?.replace(/^Bearer\s+/i, '').trim() ?? '';
  if (storeConfigured() && /^[a-f0-9]{64}$/.test(token)) await redis('DEL', `session:${token}`);
  return { status: 200, body: { ok: true } };
}
