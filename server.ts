import 'dotenv/config';
import express from 'express';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  handleTelegramWebhookUpdate,
  isWebhookSecretValid,
  setupTelegramBot,
} from './server/telegramBot.ts';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PORT = Number(process.env.PORT || 3000);
const HOST = process.env.HOST || '0.0.0.0';

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '256kb' }));

  app.get('/api/health', (_req, res) => {
    res.json({ ok: true });
  });

  app.post('/api/telegram/webhook', async (req, res) => {
    const expected = process.env.TELEGRAM_WEBHOOK_SECRET;
    const received = req.header('x-telegram-bot-api-secret-token');
    if (!isWebhookSecretValid(expected, received)) {
      res.status(401).json({ error: 'Unauthorized' });
      return;
    }

    try {
      await handleTelegramWebhookUpdate(req.body ?? {});
      res.json({ ok: true });
    } catch (err) {
      console.error('Telegram webhook error:', err instanceof Error ? err.message : err);
      res.status(500).json({ error: 'Internal error' });
    }
  });

  if (process.env.NODE_ENV !== 'production') {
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
      const indexFile = path.join(distDir, 'index.html');
      if (fs.existsSync(indexFile)) {
        res.sendFile(indexFile);
        return;
      }
      res.status(404).send('Build not found. Run npm run build first.');
    });
  }

  app.listen(PORT, HOST, () => {
    console.log(`Server listening on http://${HOST}:${PORT}`);
    if (process.env.TELEGRAM_SETUP === 'true') {
      void setupTelegramBot();
    }
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err instanceof Error ? err.message : err);
  process.exit(1);
});
