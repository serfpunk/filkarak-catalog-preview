import test from 'node:test';
import assert from 'node:assert/strict';
import {
  filterProducts,
  getCategoryLabel,
  getProductStatusLabel,
  isProductOrderable,
  isTelegramLink,
  isValidHttpsUrl,
} from './catalog';
import { DONATION_URL, PRODUCTS, type ProductItem } from '../data/products';

test('isValidHttpsUrl allows only valid https URLs', () => {
  assert.equal(isValidHttpsUrl('https://t.me/tribute/app?startapp=pNPF'), true);
  assert.equal(isValidHttpsUrl('https://example.com/item'), true);
  assert.equal(isValidHttpsUrl('http://t.me/tribute/app'), false);
  assert.equal(isValidHttpsUrl('javascript:alert(1)'), false);
  assert.equal(isValidHttpsUrl(''), false);
  assert.equal(isValidHttpsUrl(undefined), false);
});

test('isTelegramLink identifies t.me and telegram.me links strictly', () => {
  assert.equal(isTelegramLink('https://t.me/tribute/app?startapp=pNPF'), true);
  assert.equal(isTelegramLink('https://telegram.me/kiralarinabot'), true);
  assert.equal(isTelegramLink('https://web.tribute.tg/p/NM5'), false);
  assert.equal(isTelegramLink('http://t.me/tribute/app'), false);
});

test('isProductOrderable requires both active=true and valid https tributeUrl', () => {
  const activeValid: ProductItem = {
    id: 'a',
    title: 'A',
    category: 'sign',
    shortDescription: 'S',
    fullDescription: 'F',
    imageUrl: '',
    displayPriceLabel: '100 ₽',
    priceNote: '',
    executionTime: '',
    tributeUrl: 'https://t.me/tribute/app?startapp=pNPF',
    active: true,
    resultFormat: 'Фотография',
  };
  assert.equal(isProductOrderable(activeValid), true);
  assert.equal(getProductStatusLabel(activeValid), 'Доступно в Tribute');

  const activeMissingLink: ProductItem = { ...activeValid, tributeUrl: '' };
  assert.equal(isProductOrderable(activeMissingLink), false);
  assert.equal(getProductStatusLabel(activeMissingLink), 'Временно недоступен');

  const inactiveWithLink: ProductItem = { ...activeValid, active: false };
  assert.equal(isProductOrderable(inactiveWithLink), false);
  assert.equal(getProductStatusLabel(inactiveWithLink), 'Скоро');
});

test('catalog has the five confirmed product links and prices', () => {
  const expected = [
    ['personal-sign-test', 'pOKE', '100 ₽', '1–2 дня'],
    ['graffiti-sign', 'pOKL', '1 100 ₽', '5–7 дней'],
    ['video-circle', 'pOKS', '200 ₽', '1–2 дня'],
    ['video-tiktok', 'pOKU', '650 ₽', '3–4 дня'],
    ['congratulations-circle', 'pOKW', '350 ₽', '1–3 дня'],
  ];
  assert.equal(PRODUCTS.length, expected.length);
  for (const [id, code, price, time] of expected) {
    const item = PRODUCTS.find((p) => p.id === id);
    assert.ok(item);
    assert.equal(item.tributeUrl, `https://t.me/tribute/app?startapp=${code}`);
    assert.equal(item.displayPriceLabel, price);
    assert.equal(item.executionTime, time);
    assert.equal(isProductOrderable(item), true);
  }
  assert.equal(filterProducts(PRODUCTS, 'available').length, 5);
  assert.equal(filterProducts(PRODUCTS, 'all').length, 5);
  assert.equal(getCategoryLabel('sign'), 'Сигна');
});

test('donation link is separate from product links', () => {
  assert.equal(DONATION_URL, 'https://t.me/tribute/app?startapp=g7he');
  assert.equal(isValidHttpsUrl(DONATION_URL), true);
  assert.equal(PRODUCTS.some((p) => p.tributeUrl === DONATION_URL), false);
});
