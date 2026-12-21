// One function for the whole admin panel (Vercel Hobby allows 12 functions).
//   GET  /api/admin/data            → orders and chat questions (signed in)
//   GET  /api/admin/data?check=1    → is the panel set up? (yes/no + setting names)
//   POST /api/admin/data {action:"code"}         → send a sign-in code to Telegram
//   POST /api/admin/data {action:"login", code}  → session token
//   POST /api/admin/data {id, status}            → change an order's status
//   DELETE /api/admin/data          → sign out
import {
  adminData,
  adminLogout,
  adminSetStatus,
  login,
  requestLoginCode,
} from '../../server/admin.js';
import { redis, storeConfigured } from '../../server/store.js';
import { telegramConfigured } from '../../server/telegram.js';

const noStore = { 'Cache-Control': 'no-store' };

async function run(fn: () => Promise<{ status: number; body: unknown }>): Promise<Response> {
  try {
    const r = await fn();
    return Response.json(r.body, { status: r.status, headers: noStore });
  } catch (err) {
    console.error('Admin error:', err);
    return Response.json({ error: 'Ошибка сервера.' }, { status: 500, headers: noStore });
  }
}

async function check() {
  let databaseWorks = false;
  let databaseError: string | undefined;
  if (storeConfigured()) {
    try {
      databaseWorks = (await redis('PING')) === 'PONG';
    } catch (err) {
      databaseError = String(err).slice(0, 200);
    }
  }
  return {
    status: 200,
    body: {
      database: storeConfigured(),
      databaseWorks,
      databaseError,
      telegram: telegramConfigured(),
      databaseSettingNames: Object.keys(process.env)
        .filter((k) => /KV|REDIS|UPSTASH/i.test(k))
        .sort(),
    },
  };
}

export function GET(request: Request): Promise<Response> {
  if (new URL(request.url).searchParams.get('check')) return run(check);
  return run(() => adminData(request.headers.get('authorization')));
}

export function POST(request: Request): Promise<Response> {
  return run(async () => {
    const body: any = await request.json().catch(() => null);
    if (body?.action === 'code') return requestLoginCode();
    if (body?.action === 'login') return login(body);
    return adminSetStatus(request.headers.get('authorization'), body);
  });
}

export function DELETE(request: Request): Promise<Response> {
  return run(() => adminLogout(request.headers.get('authorization')));
}
