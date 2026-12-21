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

const DEFAULT_MODEL = 'gemini-4-hydrogen';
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
  const model = process.env.GEMINI_MODEL?.trim() || DEFAULT_MODEL;

  const res = await fetch(`${GEMINI_API}/${encodeURIComponent(model)}:generateContent`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'x-goog-api-key': key },
    body: JSON.stringify({
      systemInstruction: { parts: [{ text: `${cachedInstruction}\n\nContext: ${langHint}` }] },
      contents: messages.map((m) => ({
        role: m.role === 'assistant' ? 'model' : 'user',
        parts: [{ text: m.text }],
      })),
      generationConfig: { temperature: 0.3, maxOutputTokens: 600 },
    }),
  });

  const data: any = await res.json().catch(() => ({}));
  if (!res.ok) {
    console.error('Gemini error:', res.status, data?.error?.message);
    return { status: 502, body: { error: 'AI service error.' } };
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
