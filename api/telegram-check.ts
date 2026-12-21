// Vercel function: GET /api/telegram-check → diagnoses the Telegram setup.
// Checks the bot token (getMe) and sends a short test message to every
// configured chat, returning Telegram's own error text for each one.
// The token itself is never returned.
import { setupTelegramWebhook } from '../server/telegram-bot.js';
import { resolveOrigin } from '../server/payments.js';

export async function GET(request: Request): Promise<Response> {
  // ?setup=1 → point the bot's webhook (status buttons) at this site
  if (new URL(request.url).searchParams.get('setup')) {
    const r = await setupTelegramWebhook(resolveOrigin(request.headers));
    return Response.json(r.body, { status: r.status, headers: { 'Cache-Control': 'no-store' } });
  }
  const token = process.env.TELEGRAM_BOT_TOKEN?.trim() ?? '';
  const rawChats = process.env.TELEGRAM_CHAT_ID ?? '';
  const chats = rawChats
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean);

  const result: Record<string, unknown> = {
    tokenSet: token.length > 0,
    tokenLooksValid: /^\d+:[A-Za-z0-9_-]{30,}$/.test(token),
    chatIdSet: chats.length > 0,
    chats: [] as unknown[],
  };

  if (!token) {
    result.hint = 'TELEGRAM_BOT_TOKEN is empty on this deployment. Add it in Vercel (Production) and redeploy.';
    return Response.json(result, { headers: { 'Cache-Control': 'no-store' } });
  }

  try {
    const me = await fetch(`https://api.telegram.org/bot${token}/getMe`);
    const meData: any = await me.json().catch(() => ({}));
    result.bot = meData.ok
      ? { ok: true, username: `@${meData.result?.username}` }
      : { ok: false, error: meData.description || `HTTP ${me.status}` };
  } catch (err) {
    result.bot = { ok: false, error: String(err) };
  }

  const botId = token.split(':')[0];
  for (const chat of chats) {
    const masked = chat.length > 4 ? `${chat.slice(0, 2)}…${chat.slice(-3)}` : chat;
    const entry: Record<string, unknown> = {
      chat: masked,
      formatOk: /^-?\d+$|^@[A-Za-z0-9_]{5,}$/.test(chat),
    };
    if (chat === botId) {
      entry.error = 'This is the bot\'s own id (the number before ":" in the token), not your chat id.';
    } else if (entry.formatOk) {
      try {
        const res = await fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ chat_id: chat, text: '✅ Aethera Med: проверка уведомлений с сайта' }),
        });
        const data: any = await res.json().catch(() => ({}));
        entry.sent = Boolean(data.ok);
        if (!data.ok) entry.error = data.description || `HTTP ${res.status}`;
      } catch (err) {
        entry.sent = false;
        entry.error = String(err);
      }
    } else {
      entry.error = 'Chat id must be a number like 5123456789 (or -100... for a group).';
    }
    (result.chats as unknown[]).push(entry);
  }

  if (chats.length === 0) {
    result.hint = 'TELEGRAM_CHAT_ID is empty on this deployment. Add it in Vercel (Production) and redeploy.';
  }
  return Response.json(result, { headers: { 'Cache-Control': 'no-store' } });
}
