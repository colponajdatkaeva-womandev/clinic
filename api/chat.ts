// Vercel function: POST /api/chat → AI reception assistant (Gemini).
import { checkChat, handleChat } from '../server/chat.js';

export async function GET(request: Request): Promise<Response> {
  if (!new URL(request.url).searchParams.get('check')) {
    return Response.json({ error: 'Use POST.' }, { status: 405 });
  }
  const r = await checkChat();
  return Response.json(r.body, { status: r.status, headers: { 'Cache-Control': 'no-store' } });
}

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
