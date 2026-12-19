import { timingSafeEqual } from 'node:crypto';

import { buildAdminMessage, extractReplyTarget, getSelectedKind, isPrivateSender, parseAdminIds, type RelayKind, type RelayMessage } from './relay.ts';

export interface TelegramMessageUpdate {
  update_id?: number;
  message?: RelayMessage;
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

  const selected = getSelectedKind(text);
  if (selected) {
    const instruction = selected === 'idea'
      ? 'Напишите одним текстовым сообщением, какую услугу предлагаете и какую цену считаете подходящей. Новая услуга автоматически не создаётся.'
      : 'Напишите ваш вопрос одним текстовым сообщением.';
    return {
      chatId,
      text: `${instruction}\n\nСообщение и ваш Telegram-идентификатор увидят Фил и его менеджер. Не отправляйте пароли, коды и данные банковских карт.`,
    };
  }

  if (!appUrl) {
    return {
      chatId,
      text: 'Бот Фила Каракурта запущен, но публичный HTTPS-адрес Mini App (APP_URL) пока не настроен.',
    };
  }

  if (text.startsWith('/start')) {
    return {
      chatId,
      text: 'Привет! Здесь можно познакомиться с товарами Фила Каракурта и перейти к оформлению заказа через Tribute. Нажми кнопку ниже, чтобы открыть каталог. Для предложений выбери /idea, для вопросов — /support.',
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

const RELAY_SESSION_MS = 2 * 60 * 60 * 1000;
const modes = new Map<string, { kind: RelayKind; expires: number }>();
const lastMessageAt = new Map<string, number>();

function rememberMode(chatId: string, kind: RelayKind): void {
  const now = Date.now();
  for (const [key, value] of modes) if (value.expires <= now) modes.delete(key);
  if (modes.size >= 10000) modes.delete(modes.keys().next().value!);
  modes.set(chatId, { kind, expires: now + RELAY_SESSION_MS });
}

async function telegramApi(token: string, method: string, body: Record<string, unknown>): Promise<boolean> {
  try {
    const res = await fetch(`https://api.telegram.org/bot${token}/${method}`, {
      method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body), signal: AbortSignal.timeout(5000),
    });
    if (!res.ok) { console.error(`Telegram ${method} returned HTTP ${res.status}`); return false; }
    const data = await res.json() as { ok?: boolean };
    return data.ok === true;
  } catch {
    console.error(`Telegram ${method} request failed`);
    return false;
  }
}

async function sendText(token: string, chatId: string, text: string): Promise<boolean> {
  return telegramApi(token, 'sendMessage', { chat_id: chatId, text });
}

export async function handleTelegramWebhookUpdate(update: TelegramMessageUpdate): Promise<void> {
  const token = process.env.TELEGRAM_BOT_TOKEN?.trim();
  const message = update.message;
  if (!token || !message || !isPrivateSender(message)) return;
  const chatId = String(message.chat.id);
  const text = (message.text || '').trim();
  const adminIds = parseAdminIds(process.env.SUPPORT_ADMIN_IDS);
  const botId = /^([1-9]\d*):/.exec(token)?.[1];

  // Only configured administrators in their own private chats may reply via the relay.
  if (adminIds.includes(chatId) && message.reply_to_message) {
    const target = botId ? extractReplyTarget(message, botId) : undefined;
    if (!target || !text || text.startsWith('/')) {
      await sendText(token, chatId, 'Ответьте текстом на сообщение бота с обращением пользователя.');
      return;
    }
    if (text.length > 2500) {
      await sendText(token, chatId, 'Ответ слишком длинный. Отправьте не более 2500 символов.');
      return;
    }
    const delivered = await sendText(token, target, `Ответ команды Фила:\n\n${text}`);
    await sendText(token, chatId, delivered ? 'Ответ отправлен пользователю.' : 'Не удалось отправить ответ. Попробуйте позже.');
    return;
  }

  const selected = getSelectedKind(text);
  if (selected) {
    if (adminIds.length !== 2) {
      await sendText(token, chatId, 'Связь с командой пока настраивается. Попробуйте позже.');
      return;
    }
    rememberMode(chatId, selected);
    const reply = buildBotReply(update, { appUrl: process.env.APP_URL, supportUrl: process.env.SUPPORT_URL });
    if (reply) await sendText(token, chatId, reply.text);
    return;
  }
  if (text.startsWith('/start') || text.startsWith('/help')) {
    const reply = buildBotReply(update, { appUrl: process.env.APP_URL, supportUrl: process.env.SUPPORT_URL });
    if (!reply) return;
    const payload: Record<string, unknown> = { chat_id: reply.chatId, text: reply.text, parse_mode: 'HTML' };
    if (reply.button && isHttpsUrl(reply.button.webAppUrl)) payload.reply_markup = { inline_keyboard: [[{ text: reply.button.text, web_app: { url: reply.button.webAppUrl } }]] };
    await telegramApi(token, 'sendMessage', payload);
    return;
  }
  if (adminIds.includes(chatId)) {
    await sendText(token, chatId, 'Чтобы ответить пользователю, ответьте на сообщение бота с его обращением.');
    return;
  }
  if (!text) {
    await sendText(token, chatId, 'Пока поддерживаются только текстовые сообщения. Выберите /idea или /support.');
    return;
  }
  if (text.startsWith('/')) {
    await sendText(token, chatId, 'Выберите /idea для предложения услуги или /support для обращения.');
    return;
  }
  const now = Date.now();
  const mode = modes.get(chatId);
  if (!mode || mode.expires <= now) {
    modes.delete(chatId);
    await sendText(token, chatId, 'Чтобы написать команде, сначала выберите /idea или /support, затем отправьте сообщение ещё раз.');
    return;
  }
  if (text.length > 2500) {
    await sendText(token, chatId, 'Сообщение слишком длинное. Напишите не более 2500 символов.');
    return;
  }
  if (now - (lastMessageAt.get(chatId) || 0) < 3000) {
    await sendText(token, chatId, 'Пожалуйста, подождите несколько секунд перед следующим сообщением.');
    return;
  }
  if (lastMessageAt.size >= 10000) lastMessageAt.delete(lastMessageAt.keys().next().value!);
  lastMessageAt.set(chatId, now);
  if (adminIds.length !== 2) {
    await sendText(token, chatId, 'Связь с командой пока недоступна. Попробуйте позже.');
    return;
  }
  rememberMode(chatId, mode.kind);
  const body = buildAdminMessage(message, mode.kind);
  const results = await Promise.all(adminIds.map((id) => sendText(token, id, body)));
  const count = results.filter(Boolean).length;
  const confirmation = count === 0
    ? 'Не удалось передать сообщение команде. Попробуйте позже.'
    : count === adminIds.length
      ? 'Сообщение передано команде Фила. Ответ придёт в этот чат.'
      : 'Сообщение передано одному из администраторов. Ответ придёт в этот чат.';
  await sendText(token, chatId, confirmation);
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
      { command: 'idea', description: 'Предложить услугу и цену' },
      { command: 'support', description: 'Написать в поддержку' },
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
