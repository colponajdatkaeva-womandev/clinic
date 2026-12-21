// Order storage for the admin panel: Upstash Redis over its REST API
// (connected in Vercel → Storage, which adds KV_REST_API_URL / _TOKEN or
// UPSTASH_REDIS_REST_URL / _TOKEN automatically).

import { CABINETS, PHARMACY_ITEMS } from '../src/data/clinicData.js';
import type { OrderInfo } from './telegram.js';

const MAX_ORDERS = 5000;
const MAX_CHATS = 1000;

function creds(): { url: string; token: string } | null {
  const url = (process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL || '').trim();
  const token = (process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN || '').trim();
  return url && token ? { url: url.replace(/\/+$/, ''), token } : null;
}

export function storeConfigured(): boolean {
  return creds() !== null;
}

export async function redis(...command: (string | number)[]): Promise<any> {
  const c = creds();
  if (!c) throw new Error('Database is not connected (KV_REST_API_URL / KV_REST_API_TOKEN).');
  const res = await fetch(c.url, {
    method: 'POST',
    headers: { Authorization: `Bearer ${c.token}`, 'Content-Type': 'application/json' },
    body: JSON.stringify(command.map(String)),
  });
  const data: any = await res.json().catch(() => ({}));
  if (!res.ok || data.error) throw new Error(`Redis ${command[0]}: ${data.error || res.status}`);
  return data.result;
}

export interface StoredOrder {
  id: string;
  code: string;
  kind: 'booking' | 'pharmacy';
  createdAt: string; // ISO
  name: string;
  phone: string;
  email: string;
  what: string; // service or items
  place: string; // cabinet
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

export const ORDER_STATUSES = {
  booking: ['Новая', 'Подтверждено', 'Пришёл', 'Не пришёл', 'Отменено'],
  pharmacy: ['Новая', 'Собран', 'Выдан', 'Отменён'],
};

function describe(o: OrderInfo) {
  if (o.kind === 'booking') {
    const cabinet = CABINETS.find((c) => c.id === o.cabinetId);
    const service = cabinet?.services.find((s) => s.id === o.serviceId);
    return {
      what: service?.name.ru ?? o.serviceId ?? '',
      place: cabinet ? `${cabinet.title.ru} · ${cabinet.floorRoom.ru}` : '',
      rx: false,
    };
  }
  let rx = false;
  const what = (o.items || '')
    .split(',')
    .filter(Boolean)
    .map((pair) => {
      const [id, qty] = pair.split(':');
      const item = PHARMACY_ITEMS.find((p) => p.id === id);
      if (item?.prescriptionRequired) rx = true;
      return `${item?.name.ru ?? id} × ${qty}`;
    })
    .join('; ');
  return { what, place: '', rx };
}

export async function saveOrder(
  o: OrderInfo,
  payment: StoredOrder['payment']
): Promise<boolean> {
  if (!storeConfigured()) return false;
  try {
    const now = Date.now();
    const id = `${o.code}-${now.toString(36)}`;
    const d = describe(o);
    const order: StoredOrder = {
      id,
      code: o.code,
      kind: o.kind,
      createdAt: new Date(now).toISOString(),
      name: o.name,
      phone: o.phone,
      email: o.email ?? '',
      what: d.what,
      place: d.place,
      date: o.date ?? '',
      time: o.time ?? '',
      comment: o.comment ?? '',
      amountSom: o.amountSom,
      payment,
      rx: d.rx,
      status: 'Новая',
    };
    await redis('SET', `order:${id}`, JSON.stringify(order));
    await redis('ZADD', 'orders', now, id);
    await redis('SET', `code:${o.code}`, id);
    const count = Number(await redis('ZCARD', 'orders'));
    if (count > MAX_ORDERS) await redis('ZREMRANGEBYRANK', 'orders', 0, count - MAX_ORDERS - 1);
    return true;
  } catch (err) {
    console.error('saveOrder failed:', err);
    return false;
  }
}

export async function listOrders(limit = 500): Promise<StoredOrder[]> {
  const ids: string[] = (await redis('ZREVRANGE', 'orders', 0, limit - 1)) ?? [];
  if (ids.length === 0) return [];
  const raw: (string | null)[] = await redis('MGET', ...ids.map((id) => `order:${id}`));
  return raw.flatMap((r) => {
    if (!r) return [];
    try {
      return [JSON.parse(r) as StoredOrder];
    } catch {
      return [];
    }
  });
}

export async function setOrderStatus(
  idOrCode: { id?: string; code?: string },
  status: string,
  by: string
): Promise<StoredOrder | null> {
  if (!storeConfigured()) return null;
  const id = idOrCode.id ?? (idOrCode.code ? await redis('GET', `code:${idOrCode.code}`) : null);
  if (!id) return null;
  const raw = await redis('GET', `order:${id}`);
  if (!raw) return null;
  const order = JSON.parse(raw) as StoredOrder;
  if (!ORDER_STATUSES[order.kind].includes(status)) return null;
  order.status = status;
  order.statusBy = by.slice(0, 60);
  order.statusAt = new Date().toISOString();
  await redis('SET', `order:${id}`, JSON.stringify(order));
  return order;
}

export interface StoredChat {
  at: string;
  lang: string;
  question: string;
  reply: string;
}

export async function saveChat(question: string, reply: string, lang: string): Promise<void> {
  if (!storeConfigured()) return;
  try {
    const entry: StoredChat = {
      at: new Date().toISOString(),
      lang,
      question: question.slice(0, 1000),
      reply: reply.slice(0, 1500),
    };
    await redis('LPUSH', 'chats', JSON.stringify(entry));
    await redis('LTRIM', 'chats', 0, MAX_CHATS - 1);
  } catch (err) {
    console.error('saveChat failed:', err);
  }
}

export async function listChats(limit = 300): Promise<StoredChat[]> {
  const raw: string[] = (await redis('LRANGE', 'chats', 0, limit - 1)) ?? [];
  return raw.flatMap((r) => {
    try {
      return [JSON.parse(r) as StoredChat];
    } catch {
      return [];
    }
  });
}
