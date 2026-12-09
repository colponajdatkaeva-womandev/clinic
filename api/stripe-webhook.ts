// Vercel function: POST /api/stripe-webhook → Stripe events (payment emails).
import { handleStripeWebhook } from '../server/payments.js';

export async function POST(request: Request): Promise<Response> {
  const raw = await request.text();
  try {
    const result = await handleStripeWebhook(raw, request.headers.get('stripe-signature'));
    return Response.json(result.body, { status: result.status });
  } catch (err) {
    console.error('Webhook error:', err);
    return Response.json({ error: 'Webhook failed.' }, { status: 500 });
  }
}
