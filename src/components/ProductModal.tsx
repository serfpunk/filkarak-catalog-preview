import { useEffect, useState } from 'react';
import { Check, Copy, ExternalLink, X } from 'lucide-react';
import type { ProductItem } from '../data/products';
import { getProductStatusLabel, isProductOrderable } from '../lib/catalog';
import { openExternalProductLink } from '../lib/telegram';

interface ProductModalProps {
  product: ProductItem | null;
  onClose: () => void;
}

export function ProductModal({ product, onClose }: ProductModalProps) {
  const [imgFailed, setImgFailed] = useState(false);
  const [linkError, setLinkError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    setImgFailed(false);
    setLinkError(null);
    setCopied(false);
  }, [product?.id]);

  useEffect(() => {
    if (!product) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [product, onClose]);

  if (!product) return null;

  const orderable = isProductOrderable(product);
  const statusLabel = getProductStatusLabel(product);

  const handleOpenTribute = () => {
    setLinkError(null);
    if (!orderable) {
      setLinkError('Этот товар пока недоступен для заказа.');
      return;
    }
    const result = openExternalProductLink(product.tributeUrl);
    if (!result.ok) {
      setLinkError(result.error || 'Не удалось открыть ссылку Tribute.');
    }
  };

  const handleCopyUrl = async () => {
    if (!product.tributeUrl) return;
    try {
      await navigator.clipboard.writeText(product.tributeUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setLinkError('Не удалось скопировать ссылку автоматически.');
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/60 backdrop-blur-xs p-0 sm:p-4"
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="product-modal-title"
        className="w-full sm:max-w-lg max-h-[90vh] flex flex-col overflow-hidden rounded-t-3xl sm:rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#161A20] text-zinc-900 dark:text-zinc-100 shadow-2xl"
      >
        {/* Top bar inside modal */}
        <div className="shrink-0 flex items-center justify-between gap-4 px-5 py-3.5 border-b border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#161A20]">
          <p className="text-xs font-medium text-zinc-500 dark:text-zinc-400 truncate">
            {product.resultFormat} · {statusLabel}
          </p>
          <button
            type="button"
            onClick={onClose}
            aria-label="Закрыть окно товара"
            className="min-h-[44px] min-w-[44px] -mr-2 inline-flex items-center justify-center rounded-xl text-zinc-500 dark:text-zinc-400 hover:bg-zinc-100 dark:hover:bg-zinc-800 hover:text-zinc-900 dark:hover:text-zinc-100 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
          >
            <X className="w-5 h-5" aria-hidden="true" />
          </button>
        </div>

        {/* Scrollable body */}
        <div className="flex-1 overflow-y-auto p-5 space-y-4">
          {/* Compact 16:9 product image */}
          <div className="aspect-[16/9] max-h-48 w-full rounded-xl overflow-hidden bg-zinc-100 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800">
            {!imgFailed && product.imageUrl ? (
              <img
                src={product.imageUrl}
                alt={product.title}
                referrerPolicy="no-referrer"
                onError={() => setImgFailed(true)}
                className="w-full h-full object-cover"
              />
            ) : (
              <div className="w-full h-full flex items-center justify-center text-sm font-medium text-zinc-500 dark:text-zinc-400 px-4 text-center">
                {product.title}
              </div>
            )}
          </div>

          {/* Title & Full Description */}
          <div className="space-y-2">
            <h2
              id="product-modal-title"
              className="font-display text-xl font-bold text-zinc-950 dark:text-zinc-50 leading-snug"
            >
              {product.title}
            </h2>
            <p className="text-sm leading-relaxed text-zinc-600 dark:text-zinc-300">
              {product.fullDescription}
            </p>
          </div>

          {/* Facts list */}
          <dl className="rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-900/50 divide-y divide-zinc-200 dark:divide-zinc-800 text-sm">
            <div className="flex items-center justify-between gap-4 px-4 py-2.5">
              <dt className="text-zinc-500 dark:text-zinc-400">Формат результата</dt>
              <dd className="font-medium text-zinc-900 dark:text-zinc-100">
                {product.resultFormat}
              </dd>
            </div>
            {product.displayPriceLabel && (
              <div className="flex items-center justify-between gap-4 px-4 py-2.5">
                <dt className="text-zinc-500 dark:text-zinc-400">Цена в каталоге</dt>
                <dd className="font-mono-tabular font-semibold text-zinc-950 dark:text-zinc-50">
                  {product.displayPriceLabel}
                </dd>
              </div>
            )}
            {product.executionTime && (
              <div className="flex items-center justify-between gap-4 px-4 py-2.5">
                <dt className="text-zinc-500 dark:text-zinc-400">Срок</dt>
                <dd className="font-medium text-zinc-900 dark:text-zinc-100">
                  {product.executionTime}
                </dd>
              </div>
            )}
          </dl>

          {/* Honest Tribute instructions & fulfilment notices */}
          <div className="rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-900/50 p-3.5 space-y-2 text-xs leading-relaxed text-zinc-700 dark:text-zinc-300">
            <p>
              После перехода в Tribute укажите пожелания в деталях заказа. Доступные способы оплаты и итоговую сумму проверяйте на странице Tribute.
            </p>
            <p>
              Фил подготовит персональный результат после оформления заказа. Порядок выполнения и получения товара уточняйте в Tribute.
            </p>
            <p>
              Указанные сроки ориентировочные: из-за модерации Tribute возможны задержки.
            </p>
          </div>

          {/* Link open error fallback */}
          {linkError && (
            <div
              role="alert"
              className="rounded-xl border border-red-200 dark:border-red-900/60 bg-red-50 dark:bg-red-950/30 p-3.5 space-y-2 text-xs text-red-800 dark:text-red-200"
            >
              <p>{linkError}</p>
              {orderable && (
                <div className="flex flex-wrap items-center gap-2 pt-1">
                  <button
                    type="button"
                    onClick={handleCopyUrl}
                    className="min-h-[36px] inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white dark:bg-zinc-900 border border-red-200 dark:border-red-800 text-xs font-medium text-zinc-900 dark:text-zinc-100 cursor-pointer"
                  >
                    {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                    <span>{copied ? 'Ссылка скопирована' : 'Скопировать ссылку'}</span>
                  </button>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Pinned bottom CTA footer */}
        <div className="shrink-0 border-t border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#161A20] px-5 py-4 space-y-1.5">
          <button
            type="button"
            disabled={!orderable}
            onClick={handleOpenTribute}
            className="w-full min-h-[48px] inline-flex items-center justify-center gap-2 px-5 py-3 text-sm font-semibold text-white bg-blue-700 hover:bg-blue-800 dark:bg-blue-600 dark:hover:bg-blue-500 rounded-xl transition-colors cursor-pointer disabled:bg-zinc-300 dark:disabled:bg-zinc-800 disabled:text-zinc-500 dark:disabled:text-zinc-400 disabled:cursor-not-allowed focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
          >
            <span>{orderable ? 'Заказать через Tribute' : statusLabel}</span>
            {orderable && <ExternalLink className="w-4 h-4" aria-hidden="true" />}
          </button>

          {orderable && (
            <p className="text-center text-xs text-zinc-500 dark:text-zinc-400">
              Откроется страница товара в Tribute
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
