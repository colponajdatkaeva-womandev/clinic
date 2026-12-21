// GET /api/admin/data → orders and chat questions; POST {id,status} → change status;
// DELETE → sign out.
import { adminData, adminLogout, adminSetStatus } from '../../server/admin.js';

const noStore = { 'Cache-Control': 'no-store' };

async function run(fn: () => Promise<{ status: number; body: unknown }>): Promise<Response> {
  try {
    const r = await fn();
    return Response.json(r.body, { status: r.status, headers: noStore });
  } catch (err) {
    console.error('Admin data error:', err);
    return Response.json({ error: 'Server error.' }, { status: 500, headers: noStore });
  }
}

export function GET(request: Request): Promise<Response> {
  return run(() => adminData(request.headers.get('authorization')));
}

export function POST(request: Request): Promise<Response> {
  return run(async () =>
    adminSetStatus(request.headers.get('authorization'), await request.json().catch(() => null))
  );
}

export function DELETE(request: Request): Promise<Response> {
  return run(() => adminLogout(request.headers.get('authorization')));
}
