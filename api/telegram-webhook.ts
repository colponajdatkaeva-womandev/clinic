// Vercel function: POST /api/telegram-webhook ← Telegram (status buttons, /start).
import { handleTelegramUpdate } from '../server/telegram-bot.js';

export async function POST(request: Request): Promise<Response> {
  let update: unknown = null;
  try {
    update = await request.json();
  } catch {
    return Response.json({ ok: false }, { status: 400 });
  }
  try {
    const result = await handleTelegramUpdate(
      update,
      request.headers.get('x-telegram-bot-api-secret-token')
    );
    return Response.json(result.body, { status: result.status });
  } catch (err) {
    console.error('Telegram webhook error:', err);
    // 200 so Telegram does not retry forever
    return Response.json({ ok: false }, { status: 200 });
  }
}
