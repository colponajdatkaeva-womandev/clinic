// Vercel function: GET /api/checkout-session?id=cs_test_... → payment status.
import { getCheckoutSession } from '../server/payments.js';

export async function GET(request: Request): Promise<Response> {
  const id = new URL(request.url).searchParams.get('id');
  try {
    const result = await getCheckoutSession(id);
    return Response.json(result.body, { status: result.status });
  } catch (err) {
    console.error('Checkout session error:', err);
    return Response.json({ error: 'Lookup failed.' }, { status: 500 });
  }
}
