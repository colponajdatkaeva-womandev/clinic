// Vercel function: POST /api/notify → Telegram notice about a new booking or
// pharmacy reservation (paid at the clinic or by QR).
import { handleNotify } from '../server/telegram.js';

export async function POST(request: Request): Promise<Response> {
  let input: unknown = null;
  try {
    input = await request.json();
  } catch {
    return Response.json({ error: 'Invalid JSON body.' }, { status: 400 });
  }
  try {
    const result = await handleNotify(input);
    return Response.json(result.body, { status: result.status });
  } catch (err) {
    console.error('Notify error:', err);
    return Response.json({ error: 'Notify failed.' }, { status: 500 });
  }
}
