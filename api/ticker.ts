// Vercel function: GET /api/ticker → Bishkek weather + KGS exchange rates.
import { getTickerData } from '../server/ticker.js';

export async function GET(): Promise<Response> {
  const data = await getTickerData();
  const ok = data.weather || data.rates;
  return Response.json(data, {
    status: ok ? 200 : 502,
    headers: ok
      ? { 'Cache-Control': 'public, s-maxage=900, stale-while-revalidate=3600' }
      : { 'Cache-Control': 'no-store' },
  });
}
