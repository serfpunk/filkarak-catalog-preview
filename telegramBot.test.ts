import test from 'node:test';
import assert from 'node:assert/strict';
import { buildBotReply, isHttpsUrl, isWebhookSecretValid } from './telegramBot';

test('isHttpsUrl validates HTTPS URLs strictly', () => {
  assert.equal(isHttpsUrl('https://filkarak.onrender.com'), true);
  assert.equal(isHttpsUrl('http://filkarak.onrender.com'), false);
  assert.equal(isHttpsUrl(''), false);
});

test('isWebhookSecretValid compares secrets safely', () => {
  assert.equal(isWebhookSecretValid('abcdefghijklmnop', 'abcdefghijklmnop'), true);
  assert.equal(isWebhookSecretValid('abcdefghijklmnop', 'abcdefghijklmnop1'), false);
  assert.equal(isWebhookSecretValid('', 'abcdefghijklmnop'), false);
  assert.equal(isWebhookSecretValid('abcdefghijklmnop', undefined), false);
});

test('buildBotReply returns required /start greeting and Mini App button without fake order claims', () => {
  const reply = buildBotReply(
    { message: { chat: { id: 12345 }, text: '/start' } },
    { appUrl: 'https://filkarak.onrender.com' }
  );
  assert.ok(reply);
  assert.match(reply.text, /Фила Каракурта/);
  assert.match(reply.text, /Tribute/);
  assert.equal(reply.button?.text, 'Открыть каталог');
  assert.equal(reply.button?.webAppUrl, 'https://filkarak.onrender.com?tab=catalog');
});

test('buildBotReply returns /help instructions and omits support link if not configured', () => {
  const replyNoSupport = buildBotReply(
    { message: { chat: { id: 12345 }, text: '/help' } },
    { appUrl: 'https://filkarak.onrender.com/' }
  );
  assert.ok(replyNoSupport);
  assert.match(replyNoSupport.text, /Как оформить заказ/);
  assert.doesNotMatch(replyNoSupport.text, /Поддержка:/);

  const replyWithSupport = buildBotReply(
    { message: { chat: { id: 12345 }, text: '/help' } },
    { appUrl: 'https://filkarak.onrender.com', supportUrl: 'https://t.me/example_support' }
  );
  assert.ok(replyWithSupport);
  assert.match(replyWithSupport.text, /Поддержка: https:\/\/t\.me\/example_support/);
});
