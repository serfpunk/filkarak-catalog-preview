import { isTelegramLink, isValidHttpsUrl } from './catalog';

export type ThemeMode = 'light' | 'dark';

export interface TelegramWebAppLike {
  ready?: () => void;
  expand?: () => void;
  colorScheme?: 'light' | 'dark';
  openTelegramLink?: (url: string) => void;
  openLink?: (url: string, options?: { try_instant_view?: boolean }) => void;
  onEvent?: (eventType: string, callback: () => void) => void;
  offEvent?: (eventType: string, callback: () => void) => void;
}

declare global {
  interface Window {
    Telegram?: {
      WebApp?: TelegramWebAppLike;
    };
  }
}

export function getTelegramWebApp(): TelegramWebAppLike | undefined {
  if (typeof window === 'undefined') return undefined;
  return window.Telegram?.WebApp;
}

export function resolveInitialTheme(options: {
  savedTheme?: string | null;
  telegramColorScheme?: string;
  prefersDark?: boolean;
}): ThemeMode {
  if (options.savedTheme === 'light' || options.savedTheme === 'dark') {
    return options.savedTheme;
  }
  if (options.telegramColorScheme === 'dark' || options.telegramColorScheme === 'light') {
    return options.telegramColorScheme;
  }
  return options.prefersDark ? 'dark' : 'light';
}

export interface OpenLinkResult {
  ok: boolean;
  method?: 'telegram' | 'telegram_external' | 'browser_anchor';
  error?: string;
}

export function openExternalProductLink(
  rawUrl: string,
  tgWebApp: TelegramWebAppLike | undefined = getTelegramWebApp(),
  browserOpenFallback?: (url: string) => void
): OpenLinkResult {
  const url = rawUrl.trim();
  if (!isValidHttpsUrl(url)) {
    return {
      ok: false,
      error: 'Ссылка на товар не указана или не начинается с https://.',
    };
  }

  try {
    if (tgWebApp && isTelegramLink(url) && typeof tgWebApp.openTelegramLink === 'function') {
      tgWebApp.openTelegramLink(url);
      return { ok: true, method: 'telegram' };
    }

    if (tgWebApp && typeof tgWebApp.openLink === 'function') {
      tgWebApp.openLink(url);
      return { ok: true, method: 'telegram_external' };
    }

    if (browserOpenFallback) {
      browserOpenFallback(url);
      return { ok: true, method: 'browser_anchor' };
    }

    if (typeof document !== 'undefined') {
      const anchor = document.createElement('a');
      anchor.href = url;
      anchor.target = '_blank';
      anchor.rel = 'noopener noreferrer';
      document.body.appendChild(anchor);
      anchor.click();
      document.body.removeChild(anchor);
      return { ok: true, method: 'browser_anchor' };
    }

    return {
      ok: false,
      error: 'Не удалось открыть ссылку автоматически. Скопируйте её и откройте вручную.',
    };
  } catch {
    return {
      ok: false,
      error: 'Не удалось открыть ссылку в текущем окне. Используйте прямую ссылку или скопируйте её.',
    };
  }
}
