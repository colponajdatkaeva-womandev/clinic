// AI reception chat (Gemini). Shared by the Vercel function api/chat.ts and the
// local Express dev server. The clinic facts, prices and the pharmacy catalog
// are built from src/data/clinicData.ts so the bot never drifts from the site.

import {
  CABINETS,
  CLINIC_INFO,
  PHARMACY_ITEMS,
  SPECIALISTS,
} from '../src/data/clinicData.js';
import { appendRows, chatRow } from './sheets.js';
import { saveChat } from './store.js';

export interface HandlerResult {
  status: number;
  body: Record<string, unknown>;
}

interface IncomingMessage {
  role: 'user' | 'assistant';
  text: string;
}

const GEMINI_API = 'https://generativelanguage.googleapis.com/v1beta/models';

function buildSystemInstruction(): string {
  const services = CABINETS.map((c) => {
    const list = c.services
      .map(
        (s) =>
          `    - ${s.name.ru} / ${s.name.en}: ${s.duration.ru}, ${
            s.priceSom > 0 ? `${s.priceSom} сом` : 'бесплатно / included'
          }${s.note.ru ? ` (${s.note.ru})` : ''}`
      )
      .join('\n');
    return `  ${c.title.ru} / ${c.title.en} — ${c.floorRoom.ru}, ${c.hours}. Подготовка: ${c.preparation.ru}\n${list}`;
  }).join('\n');

  const doctors = SPECIALISTS.map(
    (d) =>
      `  - ${d.name.ru} (${d.name.en}): ${d.role.ru}, ${d.experience.ru}, ${d.cabinetLabel.ru}, языки: ${d.languages.ru}`
  ).join('\n');

  const pharmacy = PHARMACY_ITEMS.map(
    (p) =>
      `  - ${p.name.ru} / ${p.name.en} — ${p.form.ru}, ${p.manufacturer.ru}, ${p.priceSom} сом, ${
        p.prescriptionRequired ? 'ПО РЕЦЕПТУ (Rx)' : 'без рецепта'
      }`
  ).join('\n');

  return `You are the virtual reception consultant for ${CLINIC_INFO.brand}, a premium outpatient clinic in Bishkek, Kyrgyzstan.

CLINIC FACTS
- Address: ${CLINIC_INFO.address.ru} (${CLINIC_INFO.address.en}).
- Hours: ${CLINIC_INFO.hoursWeekdays.ru}, ${CLINIC_INFO.hoursWeekend.ru}.
- Phone: ${CLINIC_INFO.phoneMain}. WhatsApp: ${CLINIC_INFO.phoneMobile}. Instagram: @${CLINIC_INFO.instagram}. Email: ${CLINIC_INFO.email}.
- Payment: at the clinic, online by card on the website, or by bank QR code (${CLINIC_INFO.qrPayment.bank}, ${CLINIC_INFO.qrPayment.phone}); after a QR payment the patient sends the receipt to WhatsApp.

DEPARTMENTS, SERVICES AND PRICES
${services}

DOCTORS
${doctors}

CLINIC PHARMACY — COMPLETE CATALOG (this is everything in stock; nothing else is sold)
${pharmacy}

RULES FOR QUESTIONS ABOUT MEDICINES
- The catalog above is the ONLY source of truth. Never answer just "yes" or "да". Always name the exact product you mean, its form, price and whether it needs a prescription.
- If the medicine (or an obvious equivalent name/brand of it) is in the catalog: say it is available in the clinic pharmacy, give form and price, mention it can be reserved online in the "Аптека / Pharmacy" section or picked up at the 1st floor, East Wing.
- If it is NOT in the catalog: clearly say the clinic pharmacy does not have it. Do not guess or promise availability; suggest asking a doctor about an alternative, or writing to WhatsApp ${CLINIC_INFO.phoneMobile} to check a special order.
- If the question is vague ("is there something for the heart?"), list the relevant catalog items instead of saying yes.
- Prescription (Rx) items are dispensed only with a doctor's prescription; say so.
- Do not give dosing, combination or treatment advice and do not recommend a medicine for a symptom. Say that the dose and choice of medicine are decided by a doctor, and offer an appointment.

GENERAL RULES
- Reply in the language of the user's latest message (Russian, Kyrgyz or English).
- Be warm and concise: 2–5 short sentences or short lines. Only use the facts above; never invent services, prices, doctors or medicines.
- Never diagnose. In an emergency tell the user to call 103 immediately.
- Remind patients they can book in the "Онлайн-запись / Online Booking" section or call ${CLINIC_INFO.phoneMain}.`;
}

let cachedInstruction: string | null = null;
let cachedModel: string | null = null;
let cachedRanked: string[] = [];

// Picks a current Gemini model automatically (model names change often):
// GEMINI_MODEL if set, else the newest "flash" model that this key can use.
async function resolveModel(key: string): Promise<{ model: string | null; error?: string }> {
  const fromEnv = process.env.GEMINI_MODEL?.trim();
  if (fromEnv) return { model: fromEnv.replace(/^models\//, '') };
  if (cachedModel) return { model: cachedModel };
  const res = await fetch(`${GEMINI_API}?pageSize=200`, { headers: { 'x-goog-api-key': key } });
  const data: any = await res.json().catch(() => ({}));
  if (!res.ok) {
    return { model: null, error: data?.error?.message || `models.list HTTP ${res.status}` };
  }
  const usable: string[] = (data.models ?? [])
    .filter((m: any) => (m.supportedGenerationMethods ?? []).includes('generateContent'))
    .map((m: any) => String(m.name).replace(/^models\//, ''))
    .filter((n: string) => /^gemini-/.test(n))
    .filter((n: string) => !/(image|tts|audio|live|embed|vision|robotics|computer|exp|preview)/.test(n));
  const version = (n: string) => Number(n.match(/^gemini-(\d+(?:\.\d+)?)/)?.[1] ?? 0);
  const rank = (n: string) =>
    version(n) * 10 + (/flash(?!-lite)/.test(n) ? 3 : /pro/.test(n) ? 2 : /lite/.test(n) ? 1 : 0) -
    (/-\d{3}$|latest/.test(n) ? 0.5 : 0);
  usable.sort((a, b) => rank(b) - rank(a));
  // Prefer the model AI Studio set up for this app when the key can use it.
  const preferred = usable.indexOf('gemini-4-hydrogen');
  if (preferred > 0) usable.unshift(...usable.splice(preferred, 1));
  cachedRanked = usable;
  cachedModel = usable[0] ?? null;
  return cachedModel ? { model: cachedModel } : { model: null, error: 'No Gemini model available for this key.' };
}

async function generate(key: string, model: string, body: unknown) {
  const res = await fetch(`${GEMINI_API}/${encodeURIComponent(model)}:generateContent`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'x-goog-api-key': key },
    body: JSON.stringify(body),
  });
  const data: any = await res.json().catch(() => ({}));
  return { res, data };
}

// GET /api/chat?check=1 – tries the models in order and shows Google's answer
// for each (model names and error text only, never the key).
export async function checkChat(): Promise<HandlerResult> {
  const key = process.env.GEMINI_API_KEY?.trim();
  if (!key) return { status: 200, body: { keySet: false } };
  const { model, error } = await resolveModel(key);
  if (!model) return { status: 200, body: { keySet: true, model: null, error } };
  const candidates = [model, ...cachedRanked.filter((m) => m !== model)].slice(0, 6);
  const results: { model: string; works: boolean; status: number; error?: string }[] = [];
  for (const m of candidates) {
    const { res, data } = await generate(key, m, {
      contents: [{ role: 'user', parts: [{ text: 'Ответь одним словом: привет' }] }],
      generationConfig: { maxOutputTokens: 20 },
    });
    results.push({
      model: m,
      works: res.ok,
      status: res.status,
      error: res.ok ? undefined : String(data?.error?.message || '').slice(0, 300),
    });
    if (res.ok) break;
  }
  return {
    status: 200,
    body: { keySet: true, available: cachedRanked.slice(0, 12), results },
  };
}

export async function handleChat(input: any): Promise<HandlerResult> {
  const key = process.env.GEMINI_API_KEY?.trim();
  if (!key) {
    return { status: 500, body: { error: 'GEMINI_API_KEY is not configured on the server.' } };
  }

  const rawMessages: unknown[] = Array.isArray(input?.messages) ? input.messages : [];
  const messages: IncomingMessage[] = rawMessages
    .slice(-16)
    .filter(
      (m: any): m is IncomingMessage =>
        Boolean(m) &&
        (m.role === 'user' || m.role === 'assistant') &&
        typeof m.text === 'string' &&
        m.text.trim().length > 0
    )
    .map((m) => ({ role: m.role, text: m.text.trim().slice(0, 2000) }));

  if (messages.length === 0 || messages[messages.length - 1].role !== 'user') {
    return { status: 400, body: { error: 'A valid user message is required.' } };
  }

  const lang = input?.lang;
  const langHint =
    lang === 'ky'
      ? 'UI language is Kyrgyz. Reply in Kyrgyz if the user writes in Kyrgyz or the message is ambiguous.'
      : lang === 'en'
        ? 'UI language is English. Reply in English if the user writes in English or the message is ambiguous.'
        : 'UI language is Russian. Reply in Russian if the user writes in Russian or the message is ambiguous.';

  cachedInstruction ??= buildSystemInstruction();
  const resolved = await resolveModel(key);
  if (!resolved.model) {
    console.error('Gemini model error:', resolved.error);
    return { status: 502, body: { error: 'AI service error.' } };
  }
  let model = resolved.model;

  const requestBody = {
      systemInstruction: { parts: [{ text: `${cachedInstruction}\n\nContext: ${langHint}` }] },
      contents: messages.map((m) => ({
        role: m.role === 'assistant' ? 'model' : 'user',
        parts: [{ text: m.text }],
      })),
      generationConfig: { temperature: 0.3, maxOutputTokens: 600 },
  };

  let { res, data } = await generate(key, model, requestBody);
  if (res.status === 404 && !process.env.GEMINI_MODEL) {
    // the cached model was retired: pick again once
    cachedModel = null;
    const again = await resolveModel(key);
    if (again.model && again.model !== model) {
      model = again.model;
      ({ res, data } = await generate(key, model, requestBody));
    }
  }
  // Busy or rate-limited model: try the next ones (e.g. flash-lite, older flash).
  if (!res.ok && [404, 429, 500, 503].includes(res.status)) {
    const backups = cachedRanked.filter((m) => m !== model).slice(0, 6);
    for (const backup of backups) {
      console.warn(`Gemini ${model} failed (${res.status}), trying ${backup}`);
      ({ res, data } = await generate(key, backup, requestBody));
      if (res.ok) {
        cachedModel = backup; // keep using the one that answered
        break;
      }
    }
  }
  if (!res.ok) {
    console.error('Gemini error:', res.status, data?.error?.message);
    return {
      status: 502,
      body: {
        error: `Ассистент сейчас перегружен. Попробуйте ещё раз через минуту или позвоните ${CLINIC_INFO.phoneMain} / напишите в WhatsApp ${CLINIC_INFO.phoneMobile}.`,
      },
    };
  }

  const reply = (data?.candidates?.[0]?.content?.parts ?? [])
    .map((p: any) => (typeof p?.text === 'string' ? p.text : ''))
    .join('')
    .trim();
  if (!reply) {
    return { status: 502, body: { error: 'Empty response from AI service.' } };
  }
  const question = messages[messages.length - 1].text;
  const chatLang = typeof lang === 'string' ? lang : 'ru';
  await Promise.allSettled([
    appendRows([chatRow(question, reply, chatLang)]),
    saveChat(question, reply, chatLang),
  ]);
  return { status: 200, body: { reply } };
}

export const __test = { buildSystemInstruction };
