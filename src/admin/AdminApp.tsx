import { useCallback, useEffect, useMemo, useState } from 'react';

// Admin panel at /admin: orders from the website (bookings, pharmacy),
// payments and chat-bot questions. Sign-in with a one-time code that the
// server sends to the clinic's Telegram.

type Kind = 'booking' | 'pharmacy';

interface Order {
  id: string;
  code: string;
  kind: Kind;
  createdAt: string;
  name: string;
  phone: string;
  email: string;
  what: string;
  place: string;
  date: string;
  time: string;
  comment: string;
  amountSom: number;
  payment: 'clinic' | 'pharmacy' | 'qr' | 'card';
  rx: boolean;
  status: string;
  statusBy?: string;
  statusAt?: string;
}

interface Chat {
  at: string;
  lang: string;
  question: string;
  reply: string;
}

type Tab = 'booking' | 'pharmacy' | 'payments' | 'chats';

const TOKEN_KEY = 'aethera-admin-token';

const PAYMENT_LABEL: Record<Order['payment'], string> = {
  clinic: 'В клинике',
  pharmacy: 'При получении',
  qr: 'QR — проверить',
  card: 'Картой онлайн',
};

const STATUS_COLOR: Record<string, string> = {
  'Новая': 'bg-amber-100 text-amber-900',
  'Подтверждено': 'bg-sky-100 text-sky-900',
  'Пришёл': 'bg-emerald-100 text-emerald-900',
  'Не пришёл': 'bg-zinc-200 text-zinc-800',
  'Отменено': 'bg-rose-100 text-rose-900',
  'Собран': 'bg-sky-100 text-sky-900',
  'Выдан': 'bg-emerald-100 text-emerald-900',
  'Отменён': 'bg-rose-100 text-rose-900',
};

function readToken(): string {
  try {
    return localStorage.getItem(TOKEN_KEY) ?? '';
  } catch {
    return '';
  }
}

function writeToken(token: string) {
  try {
    if (token) localStorage.setItem(TOKEN_KEY, token);
    else localStorage.removeItem(TOKEN_KEY);
  } catch {
    /* storage unavailable: session lasts until reload */
  }
}

function fmtDateTime(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleString('ru-RU', {
    timeZone: 'Asia/Bishkek',
    day: '2-digit',
    month: '2-digit',
    year: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
  });
}

function fmtSom(n: number): string {
  return `${n.toLocaleString('ru-RU')} сом`;
}

function waLink(phone: string): string | null {
  let d = phone.replace(/\D/g, '');
  if (d.length === 10 && d.startsWith('0')) d = '996' + d.slice(1);
  else if (d.length === 9) d = '996' + d;
  return d.length >= 11 ? `https://wa.me/${d}` : null;
}

function csvCell(v: unknown): string {
  let s = String(v ?? '');
  if (/^[=+\-@]/.test(s)) s = `'${s}`;
  return `"${s.replace(/"/g, '""')}"`;
}

function downloadCsv(filename: string, rows: (string | number)[][]) {
  const csv = '\uFEFF' + rows.map((r) => r.map(csvCell).join(';')).join('\r\n');
  const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' }));
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

function Login({ onToken }: { onToken: (t: string) => void }) {
  const [step, setStep] = useState<'start' | 'code'>('start');
  const [code, setCode] = useState('');
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState('');
  const [bot, setBot] = useState('');

  const requestCode = async () => {
    setBusy(true);
    setMsg('');
    try {
      const res = await fetch('/api/admin/data', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'code' }),
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok || res.status === 429) {
        setStep('code');
        if (typeof data.bot === 'string' && /^[A-Za-z0-9_]{5,}$/.test(data.bot)) setBot(data.bot);
        setMsg(res.ok ? 'Код отправлен в Telegram-бот клиники.' : data.error);
      } else {
        setMsg(data.error || 'Не удалось отправить код.');
      }
    } catch {
      setMsg('Нет связи с сервером.');
    }
    setBusy(false);
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setMsg('');
    try {
      const res = await fetch('/api/admin/data', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'login', code }),
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok && data.token) onToken(data.token);
      else setMsg(data.error || 'Неверный код.');
    } catch {
      setMsg('Нет связи с сервером.');
    }
    setBusy(false);
  };

  return (
    <div className="min-h-screen bg-[#f5f9fa] flex items-center justify-center p-4">
      <div className="w-full max-w-sm bg-white border border-[#d4e3e6] rounded-2xl p-6 shadow-sm">
        <p className="text-xs font-semibold tracking-wide text-[#0d6e66] uppercase">Aethera Med</p>
        <h1 className="mt-1 text-2xl font-semibold text-[#062128]">Админ-панель</h1>
        <p className="mt-2 text-sm text-[#3b575f]">
          Пароль не нужен: код для входа придёт в Telegram-бот клиники.
        </p>

        {step === 'start' ? (
          <button
            type="button"
            onClick={requestCode}
            disabled={busy}
            className="mt-6 w-full rounded-lg bg-[#09303a] px-4 py-3 text-sm font-semibold text-white hover:bg-[#0d6e66] disabled:opacity-60 cursor-pointer"
          >
            {busy ? 'Отправляем…' : 'Получить код в Telegram'}
          </button>
        ) : (
          <form onSubmit={submit} className="mt-6 space-y-3">
            {bot && (
              <a
                href={`https://t.me/${bot}`}
                target="_blank"
                rel="noopener noreferrer"
                className="flex w-full items-center justify-center gap-2 rounded-lg bg-[#229ED9] px-4 py-3 text-sm font-semibold text-white hover:bg-[#1c8cc2]"
              >
                <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                  <path d="M21.4 4.2 2.9 11.3c-1.3.5-1.3 1.2-.2 1.5l4.7 1.5 1.8 5.6c.2.6.4.8.8.8.4 0 .6-.2.9-.5l2.3-2.2 4.7 3.5c.9.5 1.5.2 1.7-.8l3.1-14.6c.3-1.3-.5-1.9-1.3-1.5ZM8.6 13.8l9.2-5.8c.4-.3.8-.1.5.2l-7.9 7.1-.3 3.3-1.5-4.8Z" />
                </svg>
                Открыть бота в Telegram
              </a>
            )}
            <p className="text-xs text-[#49636a]">
              Посмотрите код в боте, вернитесь на эту страницу и введите его ниже.
            </p>
            <label htmlFor="admin-code" className="block text-sm font-medium text-[#062128]">
              Код из Telegram
            </label>
            <input
              id="admin-code"
              inputMode="numeric"
              autoComplete="one-time-code"
              maxLength={6}
              value={code}
              onChange={(e) => setCode(e.target.value.replace(/\D/g, ''))}
              className="w-full rounded-lg border border-[#b9cfd4] px-4 py-3 text-center text-2xl tracking-[0.4em] font-mono focus:outline-none focus:ring-2 focus:ring-[#0d6e66]"
              placeholder="••••••"
            />
            <button
              type="submit"
              disabled={busy || code.length !== 6}
              className="w-full rounded-lg bg-[#09303a] px-4 py-3 text-sm font-semibold text-white hover:bg-[#0d6e66] disabled:opacity-60 cursor-pointer"
            >
              {busy ? 'Проверяем…' : 'Войти'}
            </button>
            <button
              type="button"
              onClick={requestCode}
              disabled={busy}
              className="w-full rounded-lg px-4 py-2 text-sm text-[#0d6e66] hover:bg-[#e8f1f3] cursor-pointer"
            >
              Отправить код ещё раз
            </button>
          </form>
        )}
        {msg && (
          <p role="status" className="mt-4 text-sm text-[#3b575f]">
            {msg}
          </p>
        )}
      </div>
    </div>
  );
}

export default function AdminApp() {
  const [token, setToken] = useState(readToken);
  const [orders, setOrders] = useState<Order[]>([]);
  const [chats, setChats] = useState<Chat[]>([]);
  const [statuses, setStatuses] = useState<Record<Kind, string[]>>({
    booking: [],
    pharmacy: [],
  });
  const [tab, setTab] = useState<Tab>('booking');
  const [query, setQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    document.title = 'Админ-панель · Aethera Med';
    const meta = document.createElement('meta');
    meta.name = 'robots';
    meta.content = 'noindex, nofollow';
    document.head.appendChild(meta);
  }, []);

  const signOut = useCallback(() => {
    writeToken('');
    setToken('');
  }, []);

  const load = useCallback(async () => {
    if (!token) return;
    setLoading(true);
    setError('');
    try {
      const res = await fetch('/api/admin/data', {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json().catch(() => ({}));
      if (res.status === 401) {
        signOut();
      } else if (!res.ok) {
        setError(data.error || 'Не удалось загрузить данные.');
      } else {
        setOrders(data.orders ?? []);
        setChats(data.chats ?? []);
        if (data.statuses) setStatuses(data.statuses);
      }
    } catch {
      setError('Нет связи с сервером.');
    }
    setLoading(false);
  }, [token, signOut]);

  useEffect(() => {
    load();
    const t = setInterval(load, 60000);
    return () => clearInterval(t);
  }, [load]);

  const changeStatus = async (order: Order, status: string) => {
    const prev = orders;
    setOrders((list) => list.map((o) => (o.id === order.id ? { ...o, status } : o)));
    try {
      const res = await fetch('/api/admin/data', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({ id: order.id, status }),
      });
      if (!res.ok) throw new Error();
      const data = await res.json();
      setOrders((list) => list.map((o) => (o.id === order.id ? data.order : o)));
    } catch {
      setOrders(prev);
      setError('Статус не сохранился, попробуйте ещё раз.');
    }
  };

  const logout = async () => {
    fetch('/api/admin/data', {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${token}` },
    }).catch(() => {});
    signOut();
  };

  const counts = useMemo(() => {
    const today = new Date().toLocaleDateString('ru-RU', { timeZone: 'Asia/Bishkek' });
    return {
      newBookings: orders.filter((o) => o.kind === 'booking' && o.status === 'Новая').length,
      newPharmacy: orders.filter((o) => o.kind === 'pharmacy' && o.status === 'Новая').length,
      qrToCheck: orders.filter((o) => o.payment === 'qr' && o.status === 'Новая').length,
      today: orders.filter(
        (o) => new Date(o.createdAt).toLocaleDateString('ru-RU', { timeZone: 'Asia/Bishkek' }) === today
      ).length,
    };
  }, [orders]);

  const q = query.trim().toLowerCase();
  const visibleOrders = useMemo(() => {
    let list = orders;
    if (tab === 'booking' || tab === 'pharmacy') list = list.filter((o) => o.kind === tab);
    if (tab === 'payments') list = list.filter((o) => o.payment === 'card' || o.payment === 'qr');
    if (statusFilter) list = list.filter((o) => o.status === statusFilter);
    if (q) {
      list = list.filter((o) =>
        [o.code, o.name, o.phone, o.email, o.what, o.comment].join(' ').toLowerCase().includes(q)
      );
    }
    return list;
  }, [orders, tab, statusFilter, q]);

  const visibleChats = useMemo(
    () =>
      q ? chats.filter((c) => `${c.question} ${c.reply}`.toLowerCase().includes(q)) : chats,
    [chats, q]
  );

  const exportCsv = () => {
    if (tab === 'chats') {
      downloadCsv('chat-bot.csv', [
        ['Дата', 'Язык', 'Вопрос', 'Ответ бота'],
        ...visibleChats.map((c) => [fmtDateTime(c.at), c.lang, c.question, c.reply]),
      ]);
      return;
    }
    downloadCsv(`${tab}.csv`, [
      ['Создано', 'Код', 'Тип', 'Пациент', 'Телефон', 'Email', 'Услуга / состав', 'Кабинет',
        'Дата приёма', 'Время', 'Сумма, сом', 'Оплата', 'Комментарий', 'Статус'],
      ...visibleOrders.map((o) => [
        fmtDateTime(o.createdAt), o.code, o.kind === 'booking' ? 'Запись' : 'Аптека', o.name,
        o.phone, o.email, o.what, o.place, o.date, o.time, o.amountSom,
        PAYMENT_LABEL[o.payment], o.comment, o.status,
      ]),
    ]);
  };

  if (!token) {
    return (
      <Login
        onToken={(t) => {
          writeToken(t);
          setToken(t);
        }}
      />
    );
  }

  const tabs: { id: Tab; label: string; badge?: number }[] = [
    { id: 'booking', label: 'Записи', badge: counts.newBookings },
    { id: 'pharmacy', label: 'Аптека', badge: counts.newPharmacy },
    { id: 'payments', label: 'Оплаты', badge: counts.qrToCheck },
    { id: 'chats', label: 'Чат-бот' },
  ];
  const statusOptions =
    tab === 'booking' ? statuses.booking : tab === 'pharmacy' ? statuses.pharmacy : [
      ...new Set([...statuses.booking, ...statuses.pharmacy]),
    ];

  return (
    <div className="min-h-screen bg-[#f5f9fa] text-[#062128]">
      <header className="bg-[#09303a] text-white">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 py-4 flex flex-wrap items-center gap-3 justify-between">
          <div>
            <p className="text-xs text-[#9ec4cb]">Aethera Med</p>
            <h1 className="text-lg font-semibold">Админ-панель</h1>
          </div>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={load}
              className="rounded-lg border border-white/30 px-3 py-2 text-sm hover:bg-white/10 cursor-pointer"
            >
              {loading ? 'Обновляем…' : 'Обновить'}
            </button>
            <button
              type="button"
              onClick={logout}
              className="rounded-lg border border-white/30 px-3 py-2 text-sm hover:bg-white/10 cursor-pointer"
            >
              Выйти
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-[1280px] mx-auto px-4 sm:px-6 py-6 space-y-5">
        <section className="grid grid-cols-2 lg:grid-cols-4 gap-3" aria-label="Сводка">
          {[
            ['Новых записей', counts.newBookings],
            ['Новых заказов в аптеке', counts.newPharmacy],
            ['QR-оплат проверить', counts.qrToCheck],
            ['Заявок сегодня', counts.today],
          ].map(([label, value]) => (
            <div key={label as string} className="rounded-xl bg-white border border-[#d4e3e6] p-4">
              <p className="text-xs text-[#49636a]">{label}</p>
              <p className="mt-1 text-2xl font-semibold tabular-nums">{value}</p>
            </div>
          ))}
        </section>

        <div className="flex flex-wrap gap-2" role="tablist">
          {tabs.map((t) => (
            <button
              key={t.id}
              type="button"
              role="tab"
              aria-selected={tab === t.id}
              onClick={() => {
                setTab(t.id);
                setStatusFilter('');
              }}
              className={`rounded-lg px-4 py-2 text-sm font-medium cursor-pointer ${
                tab === t.id
                  ? 'bg-[#09303a] text-white'
                  : 'bg-white border border-[#d4e3e6] text-[#09303a] hover:bg-[#e8f1f3]'
              }`}
            >
              {t.label}
              {t.badge ? (
                <span className="ml-2 rounded-full bg-amber-400 px-2 py-0.5 text-xs text-[#062128]">
                  {t.badge}
                </span>
              ) : null}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap gap-2 items-center">
          <label className="sr-only" htmlFor="admin-search">Поиск</label>
          <input
            id="admin-search"
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Поиск: имя, телефон, код, услуга…"
            className="flex-1 min-w-[220px] rounded-lg border border-[#b9cfd4] bg-white px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#0d6e66]"
          />
          {tab !== 'chats' && (
            <>
              <label className="sr-only" htmlFor="admin-status">Статус</label>
              <select
                id="admin-status"
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="rounded-lg border border-[#b9cfd4] bg-white px-3 py-2 text-sm"
              >
                <option value="">Все статусы</option>
                {statusOptions.map((s) => (
                  <option key={s} value={s}>{s}</option>
                ))}
              </select>
            </>
          )}
          <button
            type="button"
            onClick={exportCsv}
            className="rounded-lg bg-white border border-[#d4e3e6] px-3 py-2 text-sm hover:bg-[#e8f1f3] cursor-pointer"
          >
            Скачать Excel (CSV)
          </button>
        </div>

        {error && (
          <p role="alert" className="rounded-lg bg-rose-50 border border-rose-200 px-4 py-3 text-sm text-rose-900">
            {error}
          </p>
        )}

        {tab === 'chats' ? (
          <section className="space-y-3">
            {visibleChats.length === 0 && (
              <p className="text-sm text-[#49636a]">Вопросов пока нет.</p>
            )}
            {visibleChats.map((c, i) => (
              <article key={`${c.at}-${i}`} className="rounded-xl bg-white border border-[#d4e3e6] p-4">
                <p className="text-xs text-[#49636a]">
                  {fmtDateTime(c.at)} · {c.lang.toUpperCase()}
                </p>
                <p className="mt-2 text-sm font-semibold">{c.question}</p>
                <p className="mt-2 text-sm text-[#3b575f] whitespace-pre-line">{c.reply}</p>
              </article>
            ))}
          </section>
        ) : (
          <section className="space-y-3">
            {visibleOrders.length === 0 && (
              <p className="text-sm text-[#49636a]">
                {loading ? 'Загружаем…' : 'Здесь пока пусто. Новые заявки с сайта появятся автоматически.'}
              </p>
            )}
            {visibleOrders.map((o) => {
              const wa = waLink(o.phone);
              return (
                <article
                  key={o.id}
                  className="rounded-xl bg-white border border-[#d4e3e6] p-4 flex flex-wrap gap-4 justify-between"
                >
                  <div className="min-w-0 flex-1 basis-[320px] space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-mono text-sm font-semibold">{o.code}</span>
                      <span className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${STATUS_COLOR[o.status] ?? 'bg-zinc-100'}`}>
                        {o.status}
                      </span>
                      <span className="text-xs text-[#49636a]">{fmtDateTime(o.createdAt)}</span>
                      {o.rx && (
                        <span className="rounded-full bg-violet-100 text-violet-900 px-2.5 py-0.5 text-xs">
                          Нужен рецепт
                        </span>
                      )}
                    </div>
                    <p className="text-sm font-semibold">{o.what}</p>
                    {o.kind === 'booking' && (
                      <p className="text-sm text-[#3b575f]">
                        {o.date} в {o.time}
                        {o.place ? ` · ${o.place}` : ''}
                      </p>
                    )}
                    <p className="text-sm">
                      {o.name} ·{' '}
                      <a href={`tel:${o.phone.replace(/[^\d+]/g, '')}`} className="text-[#0d6e66] underline">
                        {o.phone}
                      </a>
                      {wa && (
                        <>
                          {' · '}
                          <a href={wa} target="_blank" rel="noopener noreferrer" className="text-[#0d6e66] underline">
                            WhatsApp
                          </a>
                        </>
                      )}
                      {o.email ? ` · ${o.email}` : ''}
                    </p>
                    {o.comment && <p className="text-sm text-[#3b575f]">💬 {o.comment}</p>}
                    {o.statusBy && (
                      <p className="text-xs text-[#49636a]">
                        Статус изменил(а): {o.statusBy}
                        {o.statusAt ? `, ${fmtDateTime(o.statusAt)}` : ''}
                      </p>
                    )}
                  </div>
                  <div className="flex flex-col items-start sm:items-end gap-2">
                    <p className="text-lg font-semibold tabular-nums">{fmtSom(o.amountSom)}</p>
                    <p className="text-xs text-[#49636a]">{PAYMENT_LABEL[o.payment]}</p>
                    <label className="sr-only" htmlFor={`st-${o.id}`}>Статус заявки {o.code}</label>
                    <select
                      id={`st-${o.id}`}
                      value={o.status}
                      onChange={(e) => changeStatus(o, e.target.value)}
                      className="rounded-lg border border-[#b9cfd4] bg-white px-3 py-2 text-sm"
                    >
                      {statuses[o.kind].map((s) => (
                        <option key={s} value={s}>{s}</option>
                      ))}
                    </select>
                  </div>
                </article>
              );
            })}
          </section>
        )}
      </main>
    </div>
  );
}
