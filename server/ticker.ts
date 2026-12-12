// Data for the running ticker: current Bishkek weather (Open-Meteo, no key)
// and official KGS exchange rates of the National Bank of the Kyrgyz Republic
// (nbkr.kg daily XML), with open.er-api.com as a fallback for rates.

const WEATHER_URL =
  'https://api.open-meteo.com/v1/forecast?latitude=42.8746&longitude=74.5698' +
  '&current=temperature_2m,apparent_temperature,weather_code,wind_speed_10m' +
  '&daily=temperature_2m_max,temperature_2m_min&forecast_days=1&timezone=Asia%2FBishkek';
const NBKR_URL = 'https://www.nbkr.kg/XML/daily.xml';
const FALLBACK_RATES_URL = 'https://open.er-api.com/v6/latest/KGS';
const CURRENCIES = ['USD', 'EUR', 'RUB', 'KZT', 'CNY'] as const;

export interface TickerData {
  weather: {
    tempC: number;
    feelsC: number | null;
    code: number;
    windKmh: number | null;
    minC: number | null;
    maxC: number | null;
  } | null;
  rates: {
    source: 'nbkr' | 'er-api';
    date: string | null;
    items: { code: string; som: number }[];
  } | null;
  updatedAt: string;
}

async function fetchWithTimeout(url: string, ms = 6000): Promise<Response> {
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), ms);
  try {
    return await fetch(url, { signal: ctrl.signal, headers: { 'User-Agent': 'aethera-med-site' } });
  } finally {
    clearTimeout(timer);
  }
}

const num = (v: unknown): number | null =>
  typeof v === 'number' && Number.isFinite(v) ? v : null;

async function getWeather(): Promise<TickerData['weather']> {
  const res = await fetchWithTimeout(WEATHER_URL);
  if (!res.ok) throw new Error(`weather ${res.status}`);
  const d: any = await res.json();
  const temp = num(d?.current?.temperature_2m);
  if (temp === null) throw new Error('weather: no temperature');
  return {
    tempC: temp,
    feelsC: num(d.current.apparent_temperature),
    code: num(d.current.weather_code) ?? 0,
    windKmh: num(d.current.wind_speed_10m),
    minC: num(d?.daily?.temperature_2m_min?.[0]),
    maxC: num(d?.daily?.temperature_2m_max?.[0]),
  };
}

export function parseNbkrXml(xml: string): NonNullable<TickerData['rates']> {
  const date = xml.match(/<CurrencyRates[^>]*\bDate="([^"]+)"/)?.[1] ?? null;
  const items: { code: string; som: number }[] = [];
  for (const code of CURRENCIES) {
    const block = xml.match(
      new RegExp(`<Currency[^>]*ISOCode="${code}"[^>]*>([\\s\\S]*?)</Currency>`)
    )?.[1];
    if (!block) continue;
    const nominal = Number((block.match(/<Nominal>([^<]+)<\/Nominal>/)?.[1] ?? '1').replace(',', '.'));
    const value = Number((block.match(/<Value>([^<]+)<\/Value>/)?.[1] ?? '').replace(',', '.'));
    if (Number.isFinite(value) && value > 0 && nominal > 0) {
      items.push({ code, som: value / nominal });
    }
  }
  if (items.length === 0) throw new Error('nbkr: no rates');
  return { source: 'nbkr', date, items };
}

async function getRates(): Promise<TickerData['rates']> {
  try {
    const res = await fetchWithTimeout(NBKR_URL);
    if (!res.ok) throw new Error(`nbkr ${res.status}`);
    return parseNbkrXml(await res.text());
  } catch (err) {
    console.warn('NBKR rates failed, using fallback:', err);
  }
  const res = await fetchWithTimeout(FALLBACK_RATES_URL);
  if (!res.ok) throw new Error(`er-api ${res.status}`);
  const d: any = await res.json();
  const items = CURRENCIES.flatMap((code) => {
    const perSom = num(d?.rates?.[code]);
    return perSom && perSom > 0 ? [{ code, som: 1 / perSom }] : [];
  });
  if (items.length === 0) throw new Error('er-api: no rates');
  return { source: 'er-api', date: null, items };
}

export async function getTickerData(): Promise<TickerData> {
  const [weather, rates] = await Promise.allSettled([getWeather(), getRates()]);
  if (weather.status === 'rejected') console.warn('Weather failed:', weather.reason);
  if (rates.status === 'rejected') console.warn('Rates failed:', rates.reason);
  return {
    weather: weather.status === 'fulfilled' ? weather.value : null,
    rates: rates.status === 'fulfilled' ? rates.value : null,
    updatedAt: new Date().toISOString(),
  };
}
