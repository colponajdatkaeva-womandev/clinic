import { useEffect, useState } from 'react';
import { Lang } from '../data/translations';

interface TickerData {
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
}

const TEXT = {
  ru: {
    city: 'Бишкек',
    feels: 'ощущается как',
    wind: 'ветер',
    kmh: 'км/ч',
    today: 'сегодня',
    rates: 'Курс НБКР',
    ratesAlt: 'Курс валют',
    som: 'сом',
    label: 'Погода и курс валют',
  },
  ky: {
    city: 'Бишкек',
    feels: 'сезилет',
    wind: 'шамал',
    kmh: 'км/с',
    today: 'бүгүн',
    rates: 'КРУБ курсу',
    ratesAlt: 'Валюта курсу',
    som: 'сом',
    label: 'Аба ырайы жана валюта курсу',
  },
  en: {
    city: 'Bishkek',
    feels: 'feels like',
    wind: 'wind',
    kmh: 'km/h',
    today: 'today',
    rates: 'NBKR rate',
    ratesAlt: 'Exchange rate',
    som: 'som',
    label: 'Weather and exchange rates',
  },
} as const;

// WMO weather codes → icon + text
function describeWeather(code: number, lang: Lang): { icon: string; text: string } {
  const table: [number[], string, Record<Lang, string>][] = [
    [[0], '☀️', { ru: 'ясно', ky: 'ачык', en: 'clear' }],
    [[1, 2], '🌤️', { ru: 'переменная облачность', ky: 'бир аз булуттуу', en: 'partly cloudy' }],
    [[3], '☁️', { ru: 'пасмурно', ky: 'булуттуу', en: 'overcast' }],
    [[45, 48], '🌫️', { ru: 'туман', ky: 'туман', en: 'fog' }],
    [[51, 53, 55, 56, 57], '🌦️', { ru: 'морось', ky: 'майда жамгыр', en: 'drizzle' }],
    [[61, 63, 65, 66, 67, 80, 81, 82], '🌧️', { ru: 'дождь', ky: 'жамгыр', en: 'rain' }],
    [[71, 73, 75, 77, 85, 86], '🌨️', { ru: 'снег', ky: 'кар', en: 'snow' }],
    [[95, 96, 99], '⛈️', { ru: 'гроза', ky: 'чагылган', en: 'thunderstorm' }],
  ];
  const row = table.find(([codes]) => codes.includes(code));
  return row ? { icon: row[1], text: row[2][lang] } : { icon: '🌡️', text: '' };
}

const deg = (v: number) => `${v > 0 ? '+' : ''}${Math.round(v)}°`;

function formatRate(som: number, lang: Lang): string {
  const digits = som < 10 ? 4 : 2;
  return som.toLocaleString(lang === 'en' ? 'en-US' : 'ru-RU', {
    minimumFractionDigits: digits,
    maximumFractionDigits: digits,
  });
}

const REFRESH_MS = 15 * 60 * 1000;

export function TickerBar({ lang }: { lang: Lang }) {
  const [data, setData] = useState<TickerData | null>(null);
  const t = TEXT[lang];

  useEffect(() => {
    let active = true;
    const load = () =>
      fetch('/api/ticker')
        .then((r) => (r.ok ? r.json() : null))
        .then((d: TickerData | null) => {
          if (active && d && (d.weather || d.rates)) setData(d);
        })
        .catch(() => {});
    load();
    const timer = setInterval(load, REFRESH_MS);
    return () => {
      active = false;
      clearInterval(timer);
    };
  }, []);

  if (!data) return null;

  const items: string[] = [];
  if (data.weather) {
    const w = data.weather;
    const { icon, text } = describeWeather(w.code, lang);
    let line = `${icon} ${t.city}: ${deg(w.tempC)}${text ? `, ${text}` : ''}`;
    if (w.feelsC !== null) line += `, ${t.feels} ${deg(w.feelsC)}`;
    items.push(line);
    if (w.minC !== null && w.maxC !== null) {
      items.push(`${t.today}: ${deg(w.minC)} … ${deg(w.maxC)}`);
    }
    if (w.windKmh !== null) items.push(`💨 ${t.wind} ${Math.round(w.windKmh)} ${t.kmh}`);
  }
  if (data.rates) {
    const head =
      data.rates.source === 'nbkr'
        ? `💱 ${t.rates}${data.rates.date ? ` (${data.rates.date})` : ''}`
        : `💱 ${t.ratesAlt}`;
    items.push(head);
    for (const r of data.rates.items) {
      items.push(`${r.code} ${formatRate(r.som, lang)} ${t.som}`);
    }
  }

  const row = (hidden: boolean) => (
    <div className="ticker-row" aria-hidden={hidden || undefined}>
      {items.map((text, i) => (
        <span key={i} className="ticker-item">
          {text}
        </span>
      ))}
    </div>
  );

  return (
    <div
      className="ticker-bar bg-[#062128] text-[#cbe0e4] text-xs border-b border-white/10"
      role="region"
      aria-label={t.label}
    >
      <div className="ticker-track">
        {row(false)}
        {row(true)}
      </div>
    </div>
  );
}
