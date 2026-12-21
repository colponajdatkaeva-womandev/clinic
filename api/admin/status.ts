// GET /api/admin/status → is the admin panel set up? Shows only yes/no and the
// NAMES of database-related settings, never their values.
import { redis, storeConfigured } from '../../server/store.js';
import { telegramConfigured } from '../../server/telegram.js';

export async function GET(): Promise<Response> {
  let databaseWorks = false;
  let databaseError: string | undefined;
  if (storeConfigured()) {
    try {
      databaseWorks = (await redis('PING')) === 'PONG';
    } catch (err) {
      databaseError = String(err).slice(0, 200);
    }
  }
  const envNames = Object.keys(process.env)
    .filter((k) => /KV|REDIS|UPSTASH/i.test(k))
    .sort();
  return Response.json(
    {
      database: storeConfigured(),
      databaseWorks,
      databaseError,
      telegram: telegramConfigured(),
      databaseSettingNames: envNames,
    },
    { headers: { 'Cache-Control': 'no-store' } }
  );
}
