import { useState } from 'react';
import { ArrowRight, ExternalLink, Info } from 'lucide-react';
import { DONATION_URL, type CreatorProfile, type ProductItem } from '../data/products';
import { openExternalProductLink } from '../lib/telegram';
import { getCategoryLabel, isProductOrderable } from '../lib/catalog';

interface HomeViewProps {
  creator: CreatorProfile;
  featuredProduct?: ProductItem;
  availableCount: number;
  onOpenCatalog: () => void;
  onOpenHowTo: () => void;
  onSelectProduct: (product: ProductItem) => void;
}

export function HomeView({
  creator,
  featuredProduct,
  availableCount,
  onOpenCatalog,
  onOpenHowTo,
  onSelectProduct,
}: HomeViewProps) {
  const [heroImgFailed, setHeroImgFailed] = useState(false);
  const [cardImgFailed, setCardImgFailed] = useState(false);
  const [donationError, setDonationError] = useState(false);

  return (
    <div className="space-y-8 pb-24 md:pb-12">
      {/* Creator Hero */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        <div className="lg:col-span-7 rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#161A20] p-6 sm:p-8 flex flex-col justify-between gap-6">
          <div className="space-y-4">
            <p className="text-xs font-medium text-zinc-500 dark:text-zinc-400">
              {creator.botUsername} · Telegram Mini App · Оформление через Tribute
            </p>
            <h1 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-zinc-950 dark:text-zinc-50 text-balance max-w-2xl">
              {creator.name}: {creator.tagline}
            </h1>
            <p className="text-base leading-relaxed text-zinc-600 dark:text-zinc-300 max-w-[65ch]">
              {creator.bio}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 pt-1">
            <button
              type="button"
              onClick={onOpenCatalog}
              className="min-h-[44px] inline-flex items-center justify-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-blue-700 hover:bg-blue-800 dark:bg-blue-600 dark:hover:bg-blue-500 rounded-xl transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
            >
              <span>Открыть каталог</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </button>

            <button
              type="button"
              onClick={onOpenHowTo}
              className="min-h-[44px] inline-flex items-center justify-center gap-2 px-5 py-2.5 text-sm font-semibold text-zinc-900 dark:text-zinc-100 bg-zinc-100 dark:bg-zinc-800 hover:bg-zinc-200 dark:hover:bg-zinc-700 rounded-xl transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
            >
              <span>Как заказать</span>
            </button>
          </div>
        </div>

        <div className="lg:col-span-5 rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-zinc-900 overflow-hidden min-h-[240px] relative">
          {!heroImgFailed && creator.coverImageUrl ? (
            <img
              src={creator.coverImageUrl}
              alt={`${creator.name} — обложка`}
              referrerPolicy="no-referrer"
              onError={() => setHeroImgFailed(true)}
              className="w-full h-full object-cover lg:absolute lg:inset-0"
            />
          ) : (
            <div className="w-full h-full min-h-[240px] flex items-center justify-center bg-zinc-800 text-zinc-100 p-6">
              <span className="font-display text-xl font-semibold">{creator.name}</span>
            </div>
          )}
          <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/85 via-black/45 to-transparent p-5 text-white">
            <p className="text-sm font-semibold">{creator.name}</p>
            <p className="text-xs text-zinc-200 mt-0.5">
              Доступно позиций: {availableCount}
            </p>
          </div>
        </div>
      </section>

      {/* Featured active item shortcut */}
      {featuredProduct && isProductOrderable(featuredProduct) && (
        <section aria-labelledby="featured-heading" className="space-y-4">
          <div className="flex items-center justify-between gap-4">
            <h2
              id="featured-heading"
              className="font-display text-xl font-bold text-zinc-950 dark:text-zinc-50"
            >
              Доступно к заказу
            </h2>
            <button
              type="button"
              onClick={onOpenCatalog}
              className="min-h-[40px] text-xs font-semibold text-blue-700 dark:text-blue-400 hover:underline whitespace-nowrap shrink-0 cursor-pointer"
            >
              Весь каталог
            </button>
          </div>

          <article className="rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#161A20] overflow-hidden grid grid-cols-1 md:grid-cols-12 items-stretch">
            <div className="md:col-span-5 aspect-[4/3] md:aspect-auto bg-zinc-100 dark:bg-zinc-900 overflow-hidden relative">
              {!cardImgFailed && featuredProduct.imageUrl ? (
                <img
                  src={featuredProduct.imageUrl}
                  alt={featuredProduct.title}
                  referrerPolicy="no-referrer"
                  onError={() => setCardImgFailed(true)}
                  className="w-full h-full object-cover md:absolute md:inset-0"
                />
              ) : (
                <div className="w-full h-full min-h-[180px] flex items-center justify-center bg-zinc-200 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-300 px-4 text-sm font-medium text-center">
                  {featuredProduct.title}
                </div>
              )}
            </div>

            <div className="md:col-span-7 p-5 sm:p-6 flex flex-col justify-between gap-5">
              <div className="space-y-2.5">
                <p className="text-xs text-zinc-500 dark:text-zinc-400">
                  {getCategoryLabel(featuredProduct.category)} · {featuredProduct.resultFormat}
                </p>
                <h3 className="font-display text-xl font-semibold text-zinc-950 dark:text-zinc-50 leading-snug">
                  {featuredProduct.title}
                </h3>
                <p className="text-sm text-zinc-600 dark:text-zinc-300 leading-relaxed">
                  {featuredProduct.shortDescription}
                </p>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-4 pt-3 border-t border-zinc-100 dark:border-zinc-800">
                <div>
                  {featuredProduct.displayPriceLabel && (
                    <p className="font-mono-tabular text-base font-semibold text-zinc-950 dark:text-zinc-50">
                      {featuredProduct.displayPriceLabel}
                    </p>
                  )}
                  {featuredProduct.priceNote && (
                    <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5">
                      {featuredProduct.priceNote}
                    </p>
                  )}
                </div>

                <button
                  type="button"
                  onClick={() => onSelectProduct(featuredProduct)}
                  className="min-h-[44px] inline-flex items-center justify-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-zinc-900 dark:bg-blue-600 hover:bg-blue-700 dark:hover:bg-blue-500 rounded-xl transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
                >
                  <span>Подробнее</span>
                  <ExternalLink className="w-4 h-4" aria-hidden="true" />
                </button>
              </div>
            </div>
          </article>
        </section>
      )}

      <section className="rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#161A20] p-5 sm:p-6 space-y-3" aria-labelledby="donation-heading">
        <h2 id="donation-heading" className="text-base font-semibold text-zinc-950 dark:text-zinc-50">Поддержать Фила</h2>
        <p className="text-sm text-zinc-600 dark:text-zinc-300">Вы можете добровольно поддержать Фила через Tribute.</p>
        <a href={DONATION_URL} target="_blank" rel="noopener noreferrer"
          onClick={(event) => { event.preventDefault(); const result = openExternalProductLink(DONATION_URL); setDonationError(!result.ok); }}
          className="min-h-[44px] inline-flex items-center justify-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-blue-700 hover:bg-blue-800 rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600">
          Поддержать через Tribute <ExternalLink className="w-4 h-4" aria-hidden="true" />
        </a>
        {donationError && <p role="alert" className="text-sm text-red-700 dark:text-red-300">Не удалось открыть ссылку. <a href={DONATION_URL} target="_blank" rel="noopener noreferrer" className="underline">Открыть Tribute</a></p>}
      </section>

      {/* Simple process summary */}
      <section className="rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#161A20] p-5 sm:p-6">
        <div className="flex items-start gap-3">
          <Info className="w-5 h-5 text-blue-700 dark:text-blue-400 shrink-0 mt-0.5" aria-hidden="true" />
          <div className="space-y-1.5">
            <h2 className="text-sm font-semibold text-zinc-950 dark:text-zinc-50">
              Как устроено оформление
            </h2>
            <p className="text-sm text-zinc-600 dark:text-zinc-300 leading-relaxed">
              Оплата и детали заказа заполняются на стороне Tribute. После перехода по ссылке товара проверьте итоговую сумму, доступные способы оплаты и инструкции по получению результата.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
