import 'dotenv/config';
import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import {
  createCheckoutSession,
  getCheckoutSession,
  handleStripeWebhook,
  resolveOrigin,
} from './server/payments.js';
import { getTickerData } from './server/ticker.js';
import { handleChat } from './server/chat.js';
import { handleNotify } from './server/telegram.js';
import { handleTelegramUpdate, setupTelegramWebhook } from './server/telegram-bot.js';
import { adminData, adminLogout, adminSetStatus, login, requestLoginCode } from './server/admin.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const IS_PROD = process.env.NODE_ENV === 'production';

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
      const result = await handleChat(req.body);
      res.status(result.status).json(result.body);
    } catch (err) {
      console.error('Chat error:', err);
      res.status(500).json({ error: 'Chat failed.' });
    }
  });

  app.post('/api/notify', async (req, res) => {
    try {
      const result = await handleNotify(req.body);
      res.status(result.status).json(result.body);
    } catch (err) {
      console.error('Notify error:', err);
      res.status(500).json({ error: 'Notify failed.' });
    }
  });

  app.post('/api/telegram-webhook', async (req, res) => {
    const result = await handleTelegramUpdate(req.body, req.get('x-telegram-bot-api-secret-token'));
    res.status(result.status).json(result.body);
  });

  app.get('/api/telegram-setup', async (req, res) => {
    const result = await setupTelegramWebhook(resolveOrigin({ get: (n) => req.get(n) }));
    res.status(result.status).json(result.body);
  });

  const adminRoute =
    (fn: (req: express.Request) => Promise<{ status: number; body: unknown }>) =>
    async (req: express.Request, res: express.Response) => {
      try {
        const r = await fn(req);
        res.status(r.status).json(r.body);
      } catch (err) {
        console.error('Admin error:', err);
        res.status(500).json({ error: 'Server error.' });
      }
    };
  app.get('/api/admin/data', adminRoute((req) => adminData(req.get('authorization'))));
  app.post(
    '/api/admin/data',
    adminRoute((req) =>
      req.body?.action === 'code'
        ? requestLoginCode()
        : req.body?.action === 'login'
          ? login(req.body)
          : adminSetStatus(req.get('authorization'), req.body)
    )
  );
  app.delete('/api/admin/data', adminRoute((req) => adminLogout(req.get('authorization'))));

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
