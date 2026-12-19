import { useState } from 'react';
import type { ProductItem } from '../data/products';
import {
  type CatalogFilter,
  filterProducts,
  getCategoryLabel,
  getProductStatusLabel,
  isProductOrderable,
} from '../lib/catalog';

interface CatalogViewProps {
  products: ProductItem[];
  onSelectProduct: (product: ProductItem) => void;
}

const FILTER_TABS: Array<{ id: CatalogFilter; label: string }> = [
  { id: 'all', label: 'Все' },
  { id: 'available', label: 'Доступно' },
  { id: 'sign', label: 'Сигны' },
  { id: 'video', label: 'Видео' },
];

export function CatalogView({ products, onSelectProduct }: CatalogViewProps) {
  const [filter, setFilter] = useState<CatalogFilter>('all');
  const [imgErrors, setImgErrors] = useState<Record<string, boolean>>({});

  const visibleProducts = filterProducts(products, filter);

  return (
    <div className="space-y-6 pb-24 md:pb-12">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-zinc-950 dark:text-zinc-50">
            Каталог товаров
          </h1>
          <p className="text-sm text-zinc-500 dark:text-zinc-400 mt-1">
            Выберите позицию, чтобы открыть подробное описание и ссылку для заказа в Tribute.
          </p>
        </div>

        <div
          role="tablist"
          aria-label="Фильтр каталога"
          className="flex items-center gap-1 p-1 bg-zinc-200/75 dark:bg-zinc-800/90 rounded-xl overflow-x-auto"
        >
          {FILTER_TABS.map((tab) => {
            const active = filter === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setFilter(tab.id)}
                className={`min-h-[38px] px-3.5 py-1.5 text-xs font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  active
                    ? 'bg-white dark:bg-[#161A20] text-zinc-950 dark:text-white shadow-sm'
                    : 'text-zinc-600 dark:text-zinc-400 hover:text-zinc-950 dark:hover:text-zinc-100'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>
      </div>

      {visibleProducts.length === 0 ? (
        <div className="rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#161A20] p-10 text-center">
          <p className="text-sm text-zinc-600 dark:text-zinc-300">
            В этой категории пока нет товаров.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {visibleProducts.map((product) => {
            const orderable = isProductOrderable(product);
            const statusLabel = getProductStatusLabel(product);

            return (
              <article
                key={product.id}
                className="rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#161A20] overflow-hidden flex flex-col justify-between transition-transform duration-150 hover:-translate-y-0.5"
              >
                <div>
                  <div className="aspect-[4/3] bg-zinc-100 dark:bg-zinc-900 overflow-hidden">
                    {!imgErrors[product.id] && product.imageUrl ? (
                      <img
                        src={product.imageUrl}
                        alt={product.title}
                        referrerPolicy="no-referrer"
                        onError={() =>
                          setImgErrors((prev) => ({ ...prev, [product.id]: true }))
                        }
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center bg-zinc-200 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-300 px-4 text-center text-sm font-medium">
                        {product.title}
                      </div>
                    )}
                  </div>

                  <div className="p-5 space-y-2">
                    <p className="text-xs text-zinc-500 dark:text-zinc-400">
                      {getCategoryLabel(product.category) === product.resultFormat
                        ? product.resultFormat
                        : `${getCategoryLabel(product.category)} · ${product.resultFormat}`}{' '}
                      · {statusLabel}
                    </p>
                    <h2 className="font-display text-lg font-semibold text-zinc-950 dark:text-zinc-50 leading-snug">
                      {product.title}
                    </h2>
                    <p className="text-sm text-zinc-600 dark:text-zinc-300 leading-relaxed">
                      {product.shortDescription}
                    </p>
                  </div>
                </div>

                <div className="px-5 pb-5 pt-3 border-t border-zinc-100 dark:border-zinc-800 flex items-center justify-between gap-4">
                  <div className="min-w-0">
                    {product.displayPriceLabel ? (
                      <>
                        <p className="font-mono-tabular text-base font-semibold text-zinc-950 dark:text-zinc-50">
                          {product.displayPriceLabel}
                        </p>
                        {product.priceNote && (
                          <p className="text-[11px] text-zinc-500 dark:text-zinc-400">
                            Тестовая цена · итог в Tribute
                          </p>
                        )}
                      </>
                    ) : (
                      <p className="text-xs font-medium text-zinc-500 dark:text-zinc-400">
                        Цена уточняется
                      </p>
                    )}
                  </div>

                  {orderable ? (
                    <button
                      type="button"
                      onClick={() => onSelectProduct(product)}
                      aria-label={`Подробнее о товаре ${product.title}`}
                      className="min-h-[44px] px-4 py-2 text-xs font-semibold text-white bg-zinc-900 dark:bg-blue-600 hover:bg-blue-700 dark:hover:bg-blue-500 rounded-xl transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
                    >
                      Подробнее
                    </button>
                  ) : (
                    <button
                      type="button"
                      disabled
                      aria-label={`${product.title} — ${statusLabel}`}
                      className="min-h-[44px] px-4 py-2 text-xs font-semibold text-zinc-500 dark:text-zinc-400 bg-zinc-100 dark:bg-zinc-800 rounded-xl cursor-not-allowed whitespace-nowrap shrink-0"
                    >
                      {statusLabel}
                    </button>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
