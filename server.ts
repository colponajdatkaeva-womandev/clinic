import 'dotenv/config';
import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI } from '@google/genai';
import {
  createCheckoutSession,
  getCheckoutSession,
  handleStripeWebhook,
  resolveOrigin,
} from './server/payments.js';
import { getTickerData } from './server/ticker.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const IS_PROD = process.env.NODE_ENV === 'production';

const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  httpOptions: {
    headers: {
      'User-Agent': 'aistudio-build',
    },
  },
});

const CLINIC_SYSTEM_INSTRUCTION = `You are the virtual reception consultant for Aethera Med, a premium outpatient medical clinic in Bishkek, Kyrgyzstan.

Clinic Facts:
- Name: Aethera Med
- Address: пр. Чингиза Айтматова, 42, Бишкек (42 Chyngyz Aitmatov Ave, Bishkek; guarded 18-space parking at entrance).
- Hours: Mon-Sat 08:00–20:00, Sun 09:00–17:00. Pharmacy: daily 08:00–20:30.
- Phone / WhatsApp: +996 (312) 88-40-10, +996 (880) 658-595 (WhatsApp).
- Six departments & prices (in KGS / сом):
  1. Ресепшн (1st floor, Main Hall): Check-in, 1-day check-up coordination (included), VIP concierge (1,200 сом), certified paper/PDF reports (400 сом). Bring passport or KR ID on first visit.
  2. Приемный кабинет / Consulting Suites (1st floor, Rooms 102–105, 08:30–19:30): Internal Medicine / Therapist (45 min, 1,800 сом), Senior Cardiologist (45 min, 2,400 сом), Neurologist (45 min, 2,200 сом), Follow-up within 14 days (30 min, 1,300 сом).
  3. Эхо кабинет / Echo & Ultrasound (2nd floor, Room 201, 08:00–19:00, GE Vivid E95): Heart EchoCG with Doppler (35 min, 2,500 сом), Carotid/Cerebral Duplex (30 min, 2,100 сом), Abdominal & Renal Ultrasound (35 min, 1,900 сом — fast 6 hours prior), Thyroid Ultrasound with elastography (25 min, 1,500 сом).
  4. Процедурный кабинет / Procedural & IV Suite (1st floor, Room 108, 08:00–19:00): IV Drip Therapy (50 min, 1,600 сом excluding medication), Venous Blood Draw (15 min, 350 сом — morning fasting), 12-Lead ECG with interpretation (20 min, 900 сом), IM/SC Injection (10 min, 300 сом).
  5. Массажный кабинет / Medical Massage Suite (2nd floor, Room 206, 09:00–20:00): Back & Neck Therapeutic Massage (45 min, 2,000 сом), Full-Body Restorative Massage (60 min, 2,800 сом), Lymphatic Drainage (60 min, 2,600 сом), Targeted Neck/Shoulder Release (30 min, 1,400 сом). Arrive 10 min early; linens provided.
  6. Клиническая аптека / Clinic Pharmacy (1st floor, East Wing, 08:00–20:30, 2–8°C cold storage): Rx fulfillment & supplements (Magnesium 1,850 сом, Omega-3 Cardio 2,950 сом, Vitamin D3+K2 1,240 сом, Prestarium A 5mg Rx 980 сом, Mildronate IV Rx 1,420 сом, Chelated Iron 1,150 сом, Traumeel S 890 сом, Electrolyte Complex 2,300 сом). Online reservation available for counter pickup.
- Doctors:
  - Dr. Aigul Toktosunova (Cardiologist & EchoCG, 14 yrs, Room 201, Russian/Kyrgyz)
  - Dr. Timurbek Asanov (Senior Therapist, 16 yrs, Room 102, Russian/Kyrgyz/English)
  - Dr. Elena Kim (Neurologist, 11 yrs, Room 104, Russian/English)
  - Ermek Sadykov (Medical Massage & Rehab, 9 yrs, Room 206, Russian/Kyrgyz)

Behavior Rules:
- Always reply in the language of the user's latest message (Russian, Kyrgyz, or English), or match the requested UI language if ambiguous.
- Be warm, concise (2–5 short sentences or clean short lines), accurate, and clinical. Do not invent services or prices outside the facts above.
- Never diagnose diseases or prescribe prescription medications. For emergencies, instruct the user to call 103 in Kyrgyzstan immediately.
- Remind patients they can book directly in the "Онлайн-запись / Online Booking" section on the page or by calling +996 (312) 88-40-10.`;

interface IncomingMessage {
  role: 'user' | 'assistant';
  text: string;
}

async function startServer() {
  const app = express();
  // Stripe webhook needs the raw body for signature checks, so it is
  // registered before the JSON parser.
  app.post(
    '/api/stripe-webhook',
    express.raw({ type: '*/*', limit: '1mb' }),
    async (req, res) => {
      try {
        const raw = Buffer.isBuffer(req.body) ? req.body.toString('utf8') : '';
        const result = await handleStripeWebhook(raw, req.get('stripe-signature'));
        res.status(result.status).json(result.body);
      } catch (err) {
        console.error('Webhook error:', err);
        res.status(500).json({ error: 'Webhook failed.' });
      }
    }
  );

  app.use(express.json({ limit: '64kb' }));

  app.post('/api/chat', async (req, res) => {
    try {
      if (!process.env.GEMINI_API_KEY) {
        res.status(500).json({
          error: 'GEMINI_API_KEY is not configured on the server.',
        });
        return;
      }

      const rawMessages = req.body?.messages;
      const lang = req.body?.lang;

      if (!Array.isArray(rawMessages) || rawMessages.length === 0) {
        res.status(400).json({ error: 'Messages array is required.' });
        return;
      }

      const sanitizedMessages: IncomingMessage[] = rawMessages
        .slice(-16)
        .filter(
          (m): m is IncomingMessage =>
            Boolean(m) &&
            (m.role === 'user' || m.role === 'assistant') &&
            typeof m.text === 'string' &&
            m.text.trim().length > 0
        )
        .map((m) => ({
          role: m.role,
          text: m.text.trim().slice(0, 2000),
        }));

      if (
        sanitizedMessages.length === 0 ||
        sanitizedMessages[sanitizedMessages.length - 1].role !== 'user'
      ) {
        res.status(400).json({ error: 'A valid user message is required.' });
        return;
      }

      const langHint =
        lang === 'ky'
          ? 'UI language is Kyrgyz (кыргыз тили). Reply in Kyrgyz if the user writes in Kyrgyz or asks briefly.'
          : lang === 'en'
            ? 'UI language is English. Reply in English if the user writes in English.'
            : 'UI language is Russian. Reply in Russian if the user writes in Russian.';

      const contents = sanitizedMessages.map((msg) => ({
        role: msg.role === 'assistant' ? 'model' : 'user',
        parts: [{ text: msg.text }],
      }));

      const response = await ai.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents,
        config: {
          systemInstruction: `${CLINIC_SYSTEM_INSTRUCTION}\n\nContext: ${langHint}`,
        },
      });

      const reply = response.text?.trim();
      if (!reply) {
        res.status(502).json({ error: 'Empty response from AI service.' });
        return;
      }

      res.json({ reply });
    } catch (err: unknown) {
      const message =
        err instanceof Error ? err.message : 'Failed to generate AI response.';
      console.error('Chat API error:', message);
      res.status(500).json({ error: message });
    }
  });

  app.get('/api/ticker', async (_req, res) => {
    const data = await getTickerData();
    res.status(data.weather || data.rates ? 200 : 502).json(data);
  });

  // Stripe Checkout (test mode). On Vercel the same logic runs from /api.
  app.post('/api/checkout', async (req, res) => {
    try {
      const origin = resolveOrigin({ get: (name) => req.get(name) });
      const result = await createCheckoutSession(req.body, origin);
      res.status(result.status).json(result.body);
    } catch (err) {
      console.error('Checkout error:', err);
      res.status(500).json({ error: 'Checkout failed.' });
    }
  });

  app.get('/api/checkout-session', async (req, res) => {
    try {
      const result = await getCheckoutSession(req.query.id);
      res.status(result.status).json(result.body);
    } catch (err) {
      console.error('Checkout session error:', err);
      res.status(500).json({ error: 'Lookup failed.' });
    }
  });

  if (!IS_PROD) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server running on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
