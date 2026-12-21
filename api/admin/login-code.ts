// POST /api/admin/login-code → sends a one-time sign-in code to Telegram.
import { requestLoginCode } from '../../server/admin.js';

export async function POST(): Promise<Response> {
  try {
    const r = await requestLoginCode();
    return Response.json(r.body, { status: r.status });
  } catch (err) {
    console.error('Admin login-code error:', err);
    return Response.json({ error: 'Server error.' }, { status: 500 });
  }
}
