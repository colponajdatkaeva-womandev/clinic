// Vercel function: POST /api/checkout → creates a Stripe Checkout Session.
import { createCheckoutSession, resolveOrigin } from '../server/payments.js';

export async function POST(request: Request): Promise<Response> {
  let input: unknown = null;
  try {
    input = await request.json();
  } catch {
    return Response.json({ error: 'Invalid JSON body.' }, { status: 400 });
  }
  try {
    const result = await createCheckoutSession(input, resolveOrigin(request.headers));
    return Response.json(result.body, { status: result.status });
  } catch (err) {
    console.error('Checkout error:', err);
    return Response.json({ error: 'Checkout failed.' }, { status: 500 });
  }
}
