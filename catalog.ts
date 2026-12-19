import type { ProductCategory, ProductItem } from '../data/products';

export type CatalogFilter = 'all' | 'available' | ProductCategory;

export function isValidHttpsUrl(rawUrl: string | undefined | null): boolean {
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

export function isTelegramLink(rawUrl: string | undefined | null): boolean {
  if (!isValidHttpsUrl(rawUrl)) return false;
  try {
    const parsed = new URL(rawUrl!.trim());
    return parsed.hostname === 't.me' || parsed.hostname === 'telegram.me';
  } catch {
    return false;
  }
}

export function isProductOrderable(product: ProductItem): boolean {
  return Boolean(product.active && isValidHttpsUrl(product.tributeUrl));
}

export function getProductStatusLabel(product: ProductItem): string {
  if (isProductOrderable(product)) {
    return 'Доступно в Tribute';
  }
  return product.active ? 'Временно недоступен' : 'Скоро';
}

export function filterProducts(
  products: ProductItem[],
  filter: CatalogFilter
): ProductItem[] {
  if (filter === 'all') return products;
  if (filter === 'available') return products.filter(isProductOrderable);
  return products.filter((item) => item.category === filter);
}

export function getCategoryLabel(category: ProductCategory): string {
  switch (category) {
    case 'sign':
      return 'Сигна';
    case 'video':
      return 'Видео';
    case 'other':
    default:
      return 'Цифровой товар';
  }
}
