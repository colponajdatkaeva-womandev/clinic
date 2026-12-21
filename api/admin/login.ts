// POST /api/admin/login {code} → session token.
import { login } from '../../server/admin.js';

export async function POST(request: Request): Promise<Response> {
  try {
    const r = await login(await request.json().catch(() => null));
    return Response.json(r.body, { status: r.status });
  } catch (err) {
    console.error('Admin login error:', err);
    return Response.json({ error: 'Server error.' }, { status: 500 });
  }
}
