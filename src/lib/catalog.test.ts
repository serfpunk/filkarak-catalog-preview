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
import { PRODUCTS, type ProductItem } from '../data/products';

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

test('default PRODUCTS catalog has real test product orderable and upcoming items disabled', () => {
  const testProduct = PRODUCTS.find((p) => p.id === 'personal-sign-test');
  assert.ok(testProduct);
  assert.equal(isProductOrderable(testProduct), true);

  const upcoming = PRODUCTS.filter((p) => p.id !== 'personal-sign-test');
  assert.ok(upcoming.length >= 1);
  for (const item of upcoming) {
    assert.equal(isProductOrderable(item), false);
  }

  assert.equal(filterProducts(PRODUCTS, 'available').length, 1);
  assert.equal(filterProducts(PRODUCTS, 'all').length, PRODUCTS.length);
  assert.equal(getCategoryLabel('sign'), 'Сигна');
});


test('catalog contains the agreed prices and only the paper sign is orderable', () => {
  assert.deepEqual(PRODUCTS.map((p) => p.displayPriceLabel), ['100 ₽', '1 100 ₽', '200 ₽', '650 ₽', '350 ₽']);
  assert.deepEqual(PRODUCTS.map((p) => p.executionTime), ['1–2 дня', '5–7 дней', '1–2 дня', '3–4 дня', '1–3 дня']);
  assert.equal(PRODUCTS.filter(isProductOrderable).length, 1);
  assert.equal(PRODUCTS[0].tributeUrl, 'https://t.me/tribute/app?startapp=pNPF');
  assert.ok(PRODUCTS.slice(1).every((p) => p.tributeUrl === '' && !p.active));
});
