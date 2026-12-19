import test from 'node:test';
import assert from 'node:assert/strict';
import { openExternalProductLink, resolveInitialTheme } from './telegram';

test('openExternalProductLink rejects empty and non-https links', () => {
  const res1 = openExternalProductLink('');
  assert.equal(res1.ok, false);
  assert.ok(res1.error);

  const res2 = openExternalProductLink('http://t.me/tribute/app?startapp=pNPF');
  assert.equal(res2.ok, false);
  assert.ok(res2.error);
});

test('openExternalProductLink uses openTelegramLink for t.me links inside Telegram', () => {
  let calledWith = '';
  const res = openExternalProductLink(
    'https://t.me/tribute/app?startapp=pNPF',
    {
      openTelegramLink: (u) => {
        calledWith = u;
      },
      openLink: () => {
        throw new Error('Should not call openLink for t.me');
      },
    }
  );
  assert.equal(res.ok, true);
  assert.equal(res.method, 'telegram');
  assert.equal(calledWith, 'https://t.me/tribute/app?startapp=pNPF');
});

test('openExternalProductLink uses openLink for non-t.me https links inside Telegram', () => {
  let calledWith = '';
  const res = openExternalProductLink('https://web.tribute.tg/p/test', {
    openTelegramLink: () => {
      throw new Error('Should not call openTelegramLink for web URL');
    },
    openLink: (u) => {
      calledWith = u;
    },
  });
  assert.equal(res.ok, true);
  assert.equal(res.method, 'telegram_external');
  assert.equal(calledWith, 'https://web.tribute.tg/p/test');
});

test('openExternalProductLink uses browser fallback outside Telegram and handles exceptions', () => {
  let fallbackUrl = '';
  const okRes = openExternalProductLink(
    'https://t.me/tribute/app?startapp=pNPF',
    undefined,
    (u) => {
      fallbackUrl = u;
    }
  );
  assert.equal(okRes.ok, true);
  assert.equal(okRes.method, 'browser_anchor');
  assert.equal(fallbackUrl, 'https://t.me/tribute/app?startapp=pNPF');

  const errRes = openExternalProductLink('https://t.me/tribute/app?startapp=pNPF', {
    openTelegramLink: () => {
      throw new Error('WebApp error');
    },
  });
  assert.equal(errRes.ok, false);
  assert.ok(errRes.error);
});

test('resolveInitialTheme prioritizes saved theme, then Telegram colorScheme, then OS preference', () => {
  assert.equal(
    resolveInitialTheme({ savedTheme: 'dark', telegramColorScheme: 'light', prefersDark: false }),
    'dark'
  );
  assert.equal(
    resolveInitialTheme({ savedTheme: null, telegramColorScheme: 'dark', prefersDark: false }),
    'dark'
  );
  assert.equal(
    resolveInitialTheme({ savedTheme: null, telegramColorScheme: undefined, prefersDark: true }),
    'dark'
  );
  assert.equal(
    resolveInitialTheme({ savedTheme: null, telegramColorScheme: undefined, prefersDark: false }),
    'light'
  );
});
