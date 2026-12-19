import { timingSafeEqual } from 'node:crypto';

export interface TelegramMessageUpdate {
  message?: {
    chat: { id: number };
    from?: { first_name?: string };
    text?: string;
  };
}

export interface BotReplySpec {
  chatId: string;
  text: string;
  button?: {
    text: string;
    webAppUrl: string;
  };
  supportUrl?: string;
}

export function isHttpsUrl(rawUrl: string | undefined | null): boolean {
  if (!rawUrl) return false;
  const trimmed = rawUrl.trim();
  if (!trimmed.startsWith('https://')) return false;
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === 'https:' && parsed.hostname.length > 0;
  } catch {
    return false;
  }
}

export function escapeTelegramHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

export function isWebhookSecretValid(
  expectedSecret: string | undefined,
  headerSecret: string | undefined
): boolean {
  const expected = expectedSecret?.trim() || '';
  const received = headerSecret?.trim() || '';
  if (!expected || !received) return false;
  const a = Buffer.from(expected, 'utf8');
  const b = Buffer.from(received, 'utf8');
  if (a.length !== b.length) return false;
  return timingSafeEqual(a, b);
}

export function buildBotReply(
  update: TelegramMessageUpdate,
  options: {
    appUrl?: string;
    supportUrl?: string;
  }
): BotReplySpec | null {
  const msg = update.message;
  if (!msg || !msg.chat?.id) return null;

  const chatId = String(msg.chat.id);
  const text = (msg.text || '').trim();
  const appUrl = isHttpsUrl(options.appUrl) ? options.appUrl!.trim().replace(/\/+$/, '') : '';
  const supportUrl = isHttpsUrl(options.supportUrl) ? options.supportUrl!.trim() : undefined;

  if (!appUrl) {
    return {
      chatId,
      text: 'Бот Фила Каракурта запущен, но публичный HTTPS-адрес Mini App (APP_URL) пока не настроен.',
    };
  }

  if (text.startsWith('/start')) {
    return {
      chatId,
      text: 'Привет! Здесь можно познакомиться с товарами Фила Каракурта и перейти к оформлению заказа через Tribute. Нажми кнопку ниже, чтобы открыть каталог.',
      button: {
        text: 'Открыть каталог',
        webAppUrl: `${appUrl}?tab=catalog`,
      },
    };
  }

  if (text.startsWith('/help')) {
    const lines = [
      '<b>Как оформить заказ:</b>',
      '1. Откройте каталог кнопкой ниже и выберите товар.',
      '2. Нажмите «Заказать через Tribute» — откроется карточка товара в Tribute.',
      '3. Укажите пожелания в деталях заказа, проверьте доступные способы оплаты и итоговую сумму на странице Tribute.',
      '4. После оформления следуйте инструкциям Tribute. Фил подготовит персональный результат после заказа.',
    ];
    if (supportUrl) {
      lines.push('');
      lines.push(`Поддержка: ${escapeTelegramHtml(supportUrl)}`);
    }
    return {
      chatId,
      text: lines.join('\n'),
      button: {
        text: 'Открыть Mini App',
        webAppUrl: appUrl,
      },
      supportUrl,
    };
  }

  return {
    chatId,
    text: 'Откройте каталог товаров Фила Каракурта кнопкой ниже. Для инструкции нажмите /help.',
    button: {
      text: 'Открыть каталог',
      webAppUrl: `${appUrl}?tab=catalog`,
    },
  };
}

async function telegramApi(
  token: string,
  method: string,
  body: Record<string, unknown>
): Promise<boolean> {
  try {
    const res = await fetch(`https://api.telegram.org/bot${token}/${method}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
      signal: AbortSignal.timeout(5000),
    });
    if (!res.ok) {
      const errText = await res.text();
      console.error(`Telegram ${method} failed (${res.status}): ${errText.slice(0, 200)}`);
    }
    return res.ok;
  } catch (err) {
    console.error(`Telegram ${method} error:`, err instanceof Error ? err.message : err);
    return false;
  }
}

export async function handleTelegramWebhookUpdate(update: TelegramMessageUpdate): Promise<void> {
  const token = process.env.TELEGRAM_BOT_TOKEN?.trim();
  if (!token) return;

  const reply = buildBotReply(update, {
    appUrl: process.env.APP_URL,
    supportUrl: process.env.SUPPORT_URL,
  });
  if (!reply) return;

  const payload: Record<string, unknown> = {
    chat_id: reply.chatId,
    text: reply.text,
    parse_mode: 'HTML',
  };

  if (reply.button && isHttpsUrl(reply.button.webAppUrl)) {
    payload.reply_markup = {
      inline_keyboard: [
        [
          {
            text: reply.button.text,
            web_app: { url: reply.button.webAppUrl },
          },
        ],
      ],
    };
  }

  await telegramApi(token, 'sendMessage', payload);
}

export async function setupTelegramBot(): Promise<void> {
  const token = process.env.TELEGRAM_BOT_TOKEN?.trim();
  if (!token) {
    console.log('TELEGRAM_BOT_TOKEN is not set. Mini App runs in web mode only.');
    return;
  }

  await telegramApi(token, 'setMyCommands', {
    commands: [
      { command: 'start', description: 'Открыть каталог товаров' },
      { command: 'help', description: 'Как оформить заказ через Tribute' },
    ],
  });

  const appUrl = process.env.APP_URL?.trim().replace(/\/+$/, '') || '';
  if (!isHttpsUrl(appUrl)) {
    console.warn('APP_URL is not an https address. Telegram webhook and menu button were skipped.');
    return;
  }

  const secret = process.env.TELEGRAM_WEBHOOK_SECRET?.trim() || '';
  if (!/^[A-Za-z0-9_-]{16,256}$/.test(secret)) {
    console.warn('Set TELEGRAM_WEBHOOK_SECRET (16-256 chars: A-Z, a-z, 0-9, _, -) to enable webhook.');
    return;
  }

  const webhookOk = await telegramApi(token, 'setWebhook', {
    url: `${appUrl}/api/telegram/webhook`,
    secret_token: secret,
    allowed_updates: ['message'],
  });

  const menuOk = await telegramApi(token, 'setChatMenuButton', {
    menu_button: {
      type: 'web_app',
      text: 'Каталог',
      web_app: { url: appUrl },
    },
  });

  console.log(
    `Telegram bot configured (webhook: ${webhookOk ? 'ok' : 'failed'}, menu: ${menuOk ? 'ok' : 'failed'}).`
  );
}
