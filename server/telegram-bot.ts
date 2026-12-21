// Incoming Telegram updates (webhook): status buttons on order messages and
// a /start or /id reply that shows the chat id.

import { createHash, timingSafeEqual } from 'node:crypto';
import { STATUS_PREFIX, statusLabel } from './telegram.js';
import type { HandlerResult } from './payments.js';
import { setOrderStatus } from './store.js';

function token(): string {
  return process.env.TELEGRAM_BOT_TOKEN?.trim() ?? '';
}

// Secret Telegram sends back in X-Telegram-Bot-Api-Secret-Token; derived from
// the bot token so no extra setting is needed.
export function webhookSecret(): string {
  return createHash('sha256').update(`aethera-webhook:${token()}`).digest('hex').slice(0, 48);
}

function allowedChats(): string[] {
  return (process.env.TELEGRAM_CHAT_ID || '')
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean);
}

async function tg(method: string, body: Record<string, unknown>): Promise<any> {
  const res = await fetch(`https://api.telegram.org/bot${token()}/${method}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });
  const data: any = await res.json().catch(() => ({}));
  if (!data.ok) console.error(`Telegram ${method} failed:`, data.description);
  return data;
}

function timeBishkek(): string {
  return new Date().toLocaleString('ru-RU', {
    timeZone: 'Asia/Bishkek',
    day: '2-digit',
    month: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export async function setupTelegramWebhook(origin: string): Promise<HandlerResult> {
  if (!token()) {
    return { status: 500, body: { ok: false, error: 'TELEGRAM_BOT_TOKEN is not set.' } };
  }
  const url = `${origin.replace(/\/+$/, '')}/api/telegram-webhook`;
  const data = await tg('setWebhook', {
    url,
    secret_token: webhookSecret(),
    allowed_updates: ['callback_query', 'message'],
    drop_pending_updates: true,
  });
  return {
    status: data.ok ? 200 : 502,
    body: { ok: Boolean(data.ok), webhook: url, error: data.ok ? undefined : data.description },
  };
}

export async function handleTelegramUpdate(
  update: any,
  secretHeader: string | null | undefined
): Promise<HandlerResult> {
  if (!token()) return { status: 500, body: { ok: false } };
  const expected = Buffer.from(webhookSecret());
  const got = Buffer.from(secretHeader ?? '');
  if (got.length !== expected.length || !timingSafeEqual(got, expected)) {
    return { status: 401, body: { ok: false } };
  }

  const allowed = allowedChats();

  const cb = update?.callback_query;
  if (cb) {
    const msg = cb.message;
    const chatId = String(msg?.chat?.id ?? '');
    const code = typeof cb.data === 'string' && cb.data.startsWith('st:') ? cb.data.slice(3) : '';
    const label = statusLabel(code);
    if (!msg || !label || !allowed.includes(chatId)) {
      await tg('answerCallbackQuery', { callback_query_id: cb.id, text: 'Недоступно' });
      return { status: 200, body: { ok: true } };
    }

    const text: string = msg.text ?? '';
    const cut = text.lastIndexOf(`\n${STATUS_PREFIX}`);
    const base = cut >= 0 ? text.slice(0, cut) : text;
    const who = [cb.from?.first_name, cb.from?.last_name].filter(Boolean).join(' ') || 'администратор';
    const newText = `${base}\n${STATUS_PREFIX} ${label} — ${who}, ${timeBishkek()}`;
    const entities = (msg.entities ?? []).filter(
      (e: any) => e.offset + e.length <= base.length
    );

    await tg('editMessageText', {
      chat_id: msg.chat.id,
      message_id: msg.message_id,
      text: newText.slice(0, 4096),
      entities,
      reply_markup: msg.reply_markup,
      disable_web_page_preview: true,
    });
    const orderCode = base.match(/\b(AM|RX)-\d{4}\b/)?.[0];
    if (orderCode) {
      const plain = label.replace(/^\S+\s/, ''); // drop the emoji
      await setOrderStatus({ code: orderCode }, plain, `Telegram: ${who}`).catch(() => null);
    }
    await tg('answerCallbackQuery', { callback_query_id: cb.id, text: `Статус: ${label}` });
    return { status: 200, body: { ok: true } };
  }

  const message = update?.message;
  if (message?.text && /^\/(start|id)\b/.test(message.text)) {
    const chatId = String(message.chat?.id ?? '');
    const known = allowed.includes(chatId);
    await tg('sendMessage', {
      chat_id: message.chat.id,
      text: known
        ? `Здравствуйте! Сюда приходят заявки с сайта Aethera Med. Нажимайте кнопки под заявкой, чтобы менять её статус.\n\nВаш chat id: ${chatId}`
        : `Ваш chat id: ${chatId}\nЧтобы получать заявки сюда, добавьте его в TELEGRAM_CHAT_ID в настройках сайта.`,
    });
  }
  return { status: 200, body: { ok: true } };
}
