import { ExternalLink, MessageCircle } from 'lucide-react';
import type { CreatorProfile } from '../data/products';
import { isValidHttpsUrl } from '../lib/catalog';
import { openExternalProductLink } from '../lib/telegram';

interface SupportViewProps {
  creator: CreatorProfile;
  onOpenHowTo: () => void;
}

export function SupportView({ creator, onOpenHowTo }: SupportViewProps) {
  const hasRealContact = isValidHttpsUrl(creator.support.url);

  return (
    <div className="space-y-6 pb-24 md:pb-12 max-w-2xl">
      <div className="space-y-2">
        <h1 className="font-display text-2xl sm:text-3xl font-bold text-zinc-950 dark:text-zinc-50">
          Поддержка и связь
        </h1>
        <p className="text-sm sm:text-base text-zinc-600 dark:text-zinc-300 leading-relaxed">
          Информация для связи с командой креатора {creator.name}.
        </p>
      </div>

      <section className="rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#161A20] p-6 space-y-4">
        <div className="flex items-start gap-3.5">
          <MessageCircle
            className="w-5 h-5 text-blue-700 dark:text-blue-400 shrink-0 mt-0.5"
            aria-hidden="true"
          />
          <div className="space-y-2">
            {hasRealContact ? (
              <>
                <h2 className="text-base font-semibold text-zinc-950 dark:text-zinc-50">
                  Контакт для вопросов по заказам
                </h2>
                <p className="text-sm text-zinc-600 dark:text-zinc-300 leading-relaxed">
                  {creator.support.note}
                </p>
                <div className="pt-2">
                  <button
                    type="button"
                    onClick={() => openExternalProductLink(creator.support.url)}
                    className="min-h-[44px] inline-flex items-center justify-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-blue-700 hover:bg-blue-800 dark:bg-blue-600 dark:hover:bg-blue-500 rounded-xl transition-colors cursor-pointer"
                  >
                    <span>{creator.support.label || 'Открыть контакт'}</span>
                    <ExternalLink className="w-4 h-4" aria-hidden="true" />
                  </button>
                </div>
              </>
            ) : (
              <>
                <h2 className="text-base font-semibold text-zinc-950 dark:text-zinc-50">
                  Контакты ещё не заданы
                </h2>
                <p className="text-sm text-zinc-600 dark:text-zinc-300 leading-relaxed">
                  {creator.support.note}
                </p>
                <p className="text-xs text-zinc-500 dark:text-zinc-400 leading-relaxed">
                  Если при переходе в Tribute не отображается поле для пожеланий, уточните доступный способ связи после появления контакта поддержки в этом разделе.
                </p>
                <div className="pt-2">
                  <button
                    type="button"
                    onClick={onOpenHowTo}
                    className="min-h-[44px] inline-flex items-center justify-center px-4 py-2 text-xs font-semibold text-zinc-900 dark:text-zinc-100 bg-zinc-100 dark:bg-zinc-800 hover:bg-zinc-200 dark:hover:bg-zinc-700 rounded-xl transition-colors cursor-pointer"
                  >
                    Инструкция «Как заказать»
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}
