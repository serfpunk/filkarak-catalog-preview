import test from 'node:test';
import assert from 'node:assert/strict';
import { buildAdminMessage, extractReplyTarget, getSelectedKind, isPrivateSender, parseAdminIds } from './relay';
import { handleTelegramWebhookUpdate } from './telegramBot';

test('administrator IDs must be valid numeric private chat IDs', () => {
  assert.deepEqual(parseAdminIds('11, 22,11'), ['11', '22']);
  assert.deepEqual(parseAdminIds('11,bad'), []);
  assert.deepEqual(parseAdminIds(''), []);
  assert.equal(isPrivateSender({ chat: { id: 11, type: 'private' }, from: { id: 11 } }), true);
  assert.equal(isPrivateSender({ chat: { id: 11, type: 'group' }, from: { id: 11 } }), false);
  assert.equal(isPrivateSender({ chat: { id: 11, type: 'private' }, from: { id: 22 } }), false);
});

test('deep links select the correct channel', () => {
  assert.equal(getSelectedKind('/start idea'), 'idea');
  assert.equal(getSelectedKind('/support'), 'support');
  assert.equal(getSelectedKind('/start support'), 'support');
  assert.equal(getSelectedKind('/start'), undefined);
  assert.equal(getSelectedKind('/start idea extra'), undefined);
});

test('reply target must be a message from this bot with a valid first-line marker', () => {
  const original = buildAdminMessage({ chat: { id: 55, type: 'private' }, from: { id: 55, first_name: 'X' }, text: 'test' }, 'idea');
  const reply = { chat: { id: 11, type: 'private' }, from: { id: 11 }, text: 'answer', reply_to_message: { from: { id: 9988, is_bot: true }, text: original } };
  assert.equal(extractReplyTarget(reply, '9988'), '55');
  assert.equal(extractReplyTarget(reply, '9'), undefined);
  assert.equal(extractReplyTarget({ ...reply, reply_to_message: { ...reply.reply_to_message, from: { id: 9988, is_bot: false } } }, '9988'), undefined);
  assert.equal(extractReplyTarget({ ...reply, reply_to_message: { ...reply.reply_to_message, text: 'prefix\n' + original } }, '9988'), undefined);
});

test('proposal goes to both admins and replies return only to original user', async () => {
  const oldFetch = globalThis.fetch;
  const oldToken = process.env.TELEGRAM_BOT_TOKEN;
  const oldAdmins = process.env.SUPPORT_ADMIN_IDS;
  const calls: Array<{ chat_id: string; text: string }> = [];
  process.env.TELEGRAM_BOT_TOKEN = '9988:fake-token';
  process.env.SUPPORT_ADMIN_IDS = '11,22';
  globalThis.fetch = (async (_url: unknown, options?: RequestInit) => {
    const body = JSON.parse(String(options?.body));
    calls.push(body);
    return new Response(JSON.stringify({ ok: true, result: {} }), { status: 200, headers: { 'Content-Type': 'application/json' } });
  }) as typeof fetch;
  try {
    await handleTelegramWebhookUpdate({ message: { chat: { id: 55, type: 'private' }, from: { id: 55, first_name: 'Покупатель' }, text: '/start idea' } });
    assert.match(calls.at(-1)!.text, /Telegram-идентификатор/);
    calls.length = 0;
    await handleTelegramWebhookUpdate({ message: { chat: { id: 55, type: 'private' }, from: { id: 55, first_name: 'Покупатель' }, text: 'Новая услуга, 500 ₽' } });
    assert.deepEqual(calls.map((c) => c.chat_id).sort(), ['11', '22', '55']);
    const adminMessage = calls.find((c) => c.chat_id === '11')!.text;
    assert.match(adminMessage, /Предложение услуги и цены/);
    assert.match(adminMessage, /Новая услуга, 500 ₽/);
    calls.length = 0;
    await handleTelegramWebhookUpdate({ message: { chat: { id: 11, type: 'private' }, from: { id: 11 }, text: 'Спасибо!', reply_to_message: { from: { id: 9988, is_bot: true }, text: adminMessage } } });
    assert.deepEqual(calls.map((c) => c.chat_id), ['55', '11']);
    assert.match(calls[0].text, /Спасибо!/);
    calls.length = 0;
    await handleTelegramWebhookUpdate({ message: { chat: { id: 33, type: 'private' }, from: { id: 33 }, text: 'Несанкционированный ответ', reply_to_message: { from: { id: 9988, is_bot: true }, text: adminMessage } } });
    assert.ok(calls.every((c) => c.chat_id !== '55'));
    calls.length = 0;
    await handleTelegramWebhookUpdate({ message: { chat: { id: 11, type: 'private' }, from: { id: 11 }, text: 'Поддельный ответ', reply_to_message: { from: { id: 777, is_bot: true }, text: adminMessage } } });
    assert.ok(calls.every((c) => c.chat_id !== '55'));
  } finally {
    globalThis.fetch = oldFetch;
    if (oldToken === undefined) delete process.env.TELEGRAM_BOT_TOKEN; else process.env.TELEGRAM_BOT_TOKEN = oldToken;
    if (oldAdmins === undefined) delete process.env.SUPPORT_ADMIN_IDS; else process.env.SUPPORT_ADMIN_IDS = oldAdmins;
  }
});

test('when a recipient fails user is told only one administrator received it', async () => {
  const oldFetch = globalThis.fetch;
  const oldToken = process.env.TELEGRAM_BOT_TOKEN;
  const oldAdmins = process.env.SUPPORT_ADMIN_IDS;
  const calls: Array<{ chat_id: string; text: string }> = [];
  process.env.TELEGRAM_BOT_TOKEN = '9988:fake-token';
  process.env.SUPPORT_ADMIN_IDS = '11,22';
  globalThis.fetch = (async (_url: unknown, options?: RequestInit) => {
    const body = JSON.parse(String(options?.body)); calls.push(body);
    return new Response(JSON.stringify({ ok: body.chat_id !== '22' }), { status: 200, headers: { 'Content-Type': 'application/json' } });
  }) as typeof fetch;
  try {
    await handleTelegramWebhookUpdate({ message: { chat: { id: 56, type: 'private' }, from: { id: 56 }, text: '/start support' } });
    calls.length = 0;
    await handleTelegramWebhookUpdate({ message: { chat: { id: 56, type: 'private' }, from: { id: 56 }, text: 'Вопрос' } });
    assert.match(calls.find((c) => c.chat_id === '56')!.text, /одному из администраторов/);
  } finally {
    globalThis.fetch = oldFetch;
    if (oldToken === undefined) delete process.env.TELEGRAM_BOT_TOKEN; else process.env.TELEGRAM_BOT_TOKEN = oldToken;
    if (oldAdmins === undefined) delete process.env.SUPPORT_ADMIN_IDS; else process.env.SUPPORT_ADMIN_IDS = oldAdmins;
  }
});


test('a missing administrator list cannot silently accept messages', async () => {
  const previousFetch = globalThis.fetch;
  const previousToken = process.env.TELEGRAM_BOT_TOKEN;
  const previousAdmins = process.env.SUPPORT_ADMIN_IDS;
  const calls: Array<{ chat_id: string; text: string }> = [];
  process.env.TELEGRAM_BOT_TOKEN = '9988:fake-token';
  delete process.env.SUPPORT_ADMIN_IDS;
  globalThis.fetch = (async (_url: unknown, options?: RequestInit) => {
    calls.push(JSON.parse(String(options?.body)));
    return new Response(JSON.stringify({ ok: true }), { status: 200, headers: { 'Content-Type': 'application/json' } });
  }) as typeof fetch;
  try {
    await handleTelegramWebhookUpdate({ message: { chat: { id: 57, type: 'private' }, from: { id: 57 }, text: '/start support' } });
    assert.deepEqual(calls.map((c) => c.chat_id), ['57']);
    assert.match(calls[0].text, /настраивается/);
  } finally {
    globalThis.fetch = previousFetch;
    if (previousToken === undefined) delete process.env.TELEGRAM_BOT_TOKEN; else process.env.TELEGRAM_BOT_TOKEN = previousToken;
    if (previousAdmins === undefined) delete process.env.SUPPORT_ADMIN_IDS; else process.env.SUPPORT_ADMIN_IDS = previousAdmins;
  }
});


test('one administrator configured is not silently treated as the full team', async () => {
  const oldFetch = globalThis.fetch; const oldToken = process.env.TELEGRAM_BOT_TOKEN; const oldAdmins = process.env.SUPPORT_ADMIN_IDS;
  const calls: Array<{chat_id: string; text: string}> = [];
  process.env.TELEGRAM_BOT_TOKEN = '9988:fake-token'; process.env.SUPPORT_ADMIN_IDS = '11';
  globalThis.fetch = (async (_url: unknown, options?: RequestInit) => { calls.push(JSON.parse(String(options?.body))); return new Response(JSON.stringify({ok: true}), {status: 200}); }) as typeof fetch;
  try {
    await handleTelegramWebhookUpdate({message: {chat: {id: 58, type: 'private'}, from: {id: 58}, text: '/start idea'}});
    assert.deepEqual(calls.map((c) => c.chat_id), ['58']);
    assert.match(calls[0].text, /настраивается/);
  } finally {
    globalThis.fetch = oldFetch;
    if (oldToken === undefined) delete process.env.TELEGRAM_BOT_TOKEN; else process.env.TELEGRAM_BOT_TOKEN = oldToken;
    if (oldAdmins === undefined) delete process.env.SUPPORT_ADMIN_IDS; else process.env.SUPPORT_ADMIN_IDS = oldAdmins;
  }
});


test('an administrator can test as a customer and the other administrator can reply', async () => {
  const oldFetch = globalThis.fetch;
  const oldToken = process.env.TELEGRAM_BOT_TOKEN;
  const oldAdmins = process.env.SUPPORT_ADMIN_IDS;
  const calls: Array<{ chat_id: string; text: string }> = [];
  process.env.TELEGRAM_BOT_TOKEN = '9988:fake-token';
  process.env.SUPPORT_ADMIN_IDS = '111,222';
  globalThis.fetch = (async (_url: unknown, options?: RequestInit) => {
    calls.push(JSON.parse(String(options?.body)));
    return new Response(JSON.stringify({ ok: true }), { status: 200, headers: { 'Content-Type': 'application/json' } });
  }) as typeof fetch;
  try {
    await handleTelegramWebhookUpdate({ message: { chat: { id: 111, type: 'private' }, from: { id: 111 }, text: '/start idea' } });
    calls.length = 0;
    await handleTelegramWebhookUpdate({ message: { chat: { id: 111, type: 'private' }, from: { id: 111 }, text: 'Тест услуги за 123 рубля' } });
    assert.deepEqual(calls.map((c) => c.chat_id).sort(), ['111', '111', '222']);
    const forwarded = calls.find((c) => c.chat_id === '222')!.text;
    assert.match(forwarded, /Тест услуги за 123 рубля/);
    calls.length = 0;
    await handleTelegramWebhookUpdate({ message: { chat: { id: 222, type: 'private' }, from: { id: 222 }, text: 'Тестовый ответ', reply_to_message: { from: { id: 9988, is_bot: true }, text: forwarded } } });
    assert.deepEqual(calls.map((c) => c.chat_id), ['111', '222']);
    assert.match(calls[0].text, /Тестовый ответ/);
  } finally {
    globalThis.fetch = oldFetch;
    if (oldToken === undefined) delete process.env.TELEGRAM_BOT_TOKEN; else process.env.TELEGRAM_BOT_TOKEN = oldToken;
    if (oldAdmins === undefined) delete process.env.SUPPORT_ADMIN_IDS; else process.env.SUPPORT_ADMIN_IDS = oldAdmins;
  }
});
