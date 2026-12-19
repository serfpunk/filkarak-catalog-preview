import { useState } from 'react';
import { ExternalLink, Lightbulb, MessageCircle } from 'lucide-react';
import type { CreatorProfile } from '../data/products';
import { openExternalProductLink } from '../lib/telegram';

interface SupportViewProps {
  creator: CreatorProfile;
  onOpenHowTo: () => void;
}

// This is a public build-time flag, not a secret. Enable only after the bot relay is configured.
const communicationEnabled = import.meta.env.VITE_COMMUNICATION_ENABLED === 'true';

export function SupportView({ creator, onOpenHowTo }: SupportViewProps) {
  const botName = creator.botUsername.replace(/^@/, '');
  const [linkError, setLinkError] = useState('');
  const links = [
    {
      title: 'Предложить услугу',
      text: 'Напишите в боте, какую услугу хотели бы заказать и какую цену предлагаете. Новая услуга не создаётся автоматически.',
      button: 'Предложить услугу',
      url: `https://t.me/${botName}?start=idea`,
      icon: Lightbulb,
    },
    {
      title: 'Поддержка',
      text: 'Напишите в боте, если у вас есть вопрос. Ответ придёт в этот же чат.',
      button: 'Написать в поддержку',
      url: `https://t.me/${botName}?start=support`,
      icon: MessageCircle,
    },
  ];

  return (
    <div className="space-y-6 pb-24 md:pb-12 max-w-2xl">
      <div className="space-y-2">
        <h1 className="font-display text-2xl sm:text-3xl font-bold text-zinc-950 dark:text-zinc-50">Поддержка и предложения</h1>
        <p className="text-sm sm:text-base text-zinc-600 dark:text-zinc-300 leading-relaxed">Свяжитесь с командой автора через Telegram-бота.</p>
      </div>
      <p className="text-sm text-zinc-600 dark:text-zinc-300 leading-relaxed">
        Сообщения и ваш Telegram-идентификатор увидят Фил и его менеджер. Не отправляйте пароли, коды или данные банковских карт.
      </p>
      {!communicationEnabled && (
        <p role="status" className="rounded-xl bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800 p-4 text-sm text-amber-900 dark:text-amber-200">
          Связь через бота пока настраивается. Кнопки станут доступны после подключения.
        </p>
      )}
      {linkError && <p role="alert" className="text-sm text-red-700 dark:text-red-300">{linkError}</p>}
      {links.map(({ title, text, button, url, icon: Icon }) => (
        <section key={title} className="rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#161A20] p-6 space-y-4">
          <div className="flex items-start gap-3.5">
            <Icon className="w-5 h-5 text-blue-700 dark:text-blue-400 shrink-0 mt-0.5" aria-hidden="true" />
            <div className="space-y-3">
              <h2 className="text-base font-semibold text-zinc-950 dark:text-zinc-50">{title}</h2>
              <p className="text-sm text-zinc-600 dark:text-zinc-300 leading-relaxed">{text}</p>
              {communicationEnabled ? (
                <a href={url} target="_blank" rel="noopener noreferrer" onClick={(event) => { event.preventDefault(); const result = openExternalProductLink(url); setLinkError(result.ok ? '' : 'Не удалось открыть бота. Попробуйте открыть его в Telegram вручную.'); }} className="min-h-[44px] inline-flex items-center justify-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-blue-700 hover:bg-blue-800 rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600">
                  {button}<ExternalLink className="w-4 h-4" aria-hidden="true" />
                </a>
              ) : (
                <button type="button" disabled className="min-h-[44px] px-5 py-2.5 text-sm font-semibold text-zinc-500 bg-zinc-100 dark:bg-zinc-800 rounded-xl cursor-not-allowed">{button} — скоро</button>
              )}
            </div>
          </div>
        </section>
      ))}
      <button type="button" onClick={onOpenHowTo} className="min-h-[44px] px-4 py-2 text-xs font-semibold text-zinc-900 dark:text-zinc-100 bg-zinc-100 dark:bg-zinc-800 rounded-xl cursor-pointer">Инструкция «Как заказать»</button>
    </div>
  );
}
