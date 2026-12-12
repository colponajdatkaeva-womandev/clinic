// Vercel function: POST /api/chat → AI reception assistant (Gemini).
import { handleChat } from '../server/chat.js';

export async function POST(request: Request): Promise<Response> {
  let input: unknown = null;
  try {
    input = await request.json();
  } catch {
    return Response.json({ error: 'Invalid JSON body.' }, { status: 400 });
  }
  try {
    const result = await handleChat(input);
    return Response.json(result.body, { status: result.status });
  } catch (err) {
    console.error('Chat error:', err);
    return Response.json({ error: 'Chat failed.' }, { status: 500 });
  }
}
