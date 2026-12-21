// Vercel function: GET /api/telegram-setup → points the bot's webhook at this
// site, so the status buttons under order messages work. Safe to open again.
import { setupTelegramWebhook } from '../server/telegram-bot.js';
import { resolveOrigin } from '../server/payments.js';

export async function GET(request: Request): Promise<Response> {
  const result = await setupTelegramWebhook(resolveOrigin(request.headers));
  return Response.json(result.body, {
    status: result.status,
    headers: { 'Cache-Control': 'no-store' },
  });
}
