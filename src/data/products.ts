export type ProductCategory = 'sign' | 'video' | 'other';

export type ResultFormat =
  | 'Фотография'
  | 'Видео'
  | 'Видеокружок'
  | 'Граффити'
  | 'Цифровой формат';

export interface SupportConfig {
  /** Например: "Написать в поддержку" */
  label: string;
  /** Должна начинаться с https:// (например: https://t.me/username). Пока пусто — контакт скрыт. */
  url: string;
  /** Пояснение, если контакт ещё не добавлен */
  note: string;
}

export interface CreatorProfile {
  name: string;
  botUsername: string;
  tagline: string;
  bio: string;
  /** Путь к обложке/фото (локальный /src/assets/images/... или https://...) */
  coverImageUrl: string;
  support: SupportConfig;
}

export interface ProductItem {
  /** Уникальный идентификатор товара (латиницей, без пробелов) */
  id: string;
  /** Название товара */
  title: string;
  /** Категория для фильтра в каталоге */
  category: ProductCategory;
  /** Короткое описание для карточки каталога */
  shortDescription: string;
  /** Полное описание для окна товара */
  fullDescription: string;
  /** Ссылка на изображение (/src/assets/images/... или https://...) */
  imageUrl: string;
  /** Отображаемая цена (например, '100 ₽'). Если не указана — оставьте '' */
  displayPriceLabel: string;
  /** Пояснение к цене (например, про тестовую цену). Можно оставить '' */
  priceNote: string;
  /** Срок выполнения, если он точно задан (например, 'До 3 дней'). Если не задан — оставьте '' */
  executionTime: string;
  /** Ссылка на конкретный товар в Tribute (должна начинаться с https://) */
  tributeUrl: string;
  /** true — товар открыт для перехода в Tribute; false — отмечен как «Скоро» */
  active: boolean;
  /** Формат результата */
  resultFormat: ResultFormat;
}

export const CREATOR_PROFILE: CreatorProfile = {
  name: 'Фил Каракурт',
  botUsername: '@kiralarinabot',
  tagline: 'Персональные цифровые товары',
  bio: 'Каталог персональных цифровых товаров Фила Каракурта. Выберите формат, изучите описание и перейдите к оформлению на странице Tribute.',
  coverImageUrl: '/src/assets/images/service_video_greeting_1796570317435.jpg',
  support: {
    label: '',
    url: '',
    note: 'Контакты поддержки пока не настроены. Вопросы по оплате, деталям заказа и получению результата уточняйте в описании товара и процессе Tribute.',
  },
};

// Ссылка на добровольную поддержку. Можно изменить здесь.
export const DONATION_URL = 'https://t.me/tribute/app?startapp=g7he';

export const PRODUCTS: ProductItem[] = [
  {
    "id": "personal-sign-test",
    "title": "Сигна на бумажке",
    "category": "sign",
    "shortDescription": "Персональная фотография Фила с надписью на бумажке.",
    "fullDescription": "Персональная фотография Фила с надписью на бумажке по вашим пожеланиям.",
    "imageUrl": "/src/assets/images/service_sign_neon_1796570317822.jpg",
    "displayPriceLabel": "100 ₽",
    "priceNote": "Итоговую сумму проверяйте в Tribute",
    "executionTime": "1–2 дня",
    "tributeUrl": "https://t.me/tribute/app?startapp=pOKE",
    "active": true,
    "resultFormat": "Фотография"
  },
  {
    "id": "graffiti-sign",
    "title": "Сигна в виде граффити",
    "category": "sign",
    "shortDescription": "Фотография граффити и сигна с ним.",
    "fullDescription": "Фотография самого граффити и сигна с этим граффити. Граффити выполняется на листе А4. Порядок получения уточняйте при оформлении.",
    "imageUrl": "/src/assets/images/service_sign_neon_1796570317822.jpg",
    "displayPriceLabel": "1 100 ₽",
    "priceNote": "",
    "executionTime": "5–7 дней",
    "tributeUrl": "https://t.me/tribute/app?startapp=pOKL",
    "active": true,
    "resultFormat": "Фотография"
  },
  {
    "id": "video-circle",
    "title": "Сигна в кружке",
    "category": "video",
    "shortDescription": "Персональная сигна в видеокружке от Фила.",
    "fullDescription": "Персональная сигна в видеокружке. Порядок получения и формат выдачи уточняйте при оформлении.",
    "imageUrl": "/src/assets/images/service_profile_review_1796570317581.jpg",
    "displayPriceLabel": "200 ₽",
    "priceNote": "",
    "executionTime": "1–2 дня",
    "tributeUrl": "https://t.me/tribute/app?startapp=pOKS",
    "active": true,
    "resultFormat": "Видеокружок"
  },
  {
    "id": "video-tiktok",
    "title": "Сигна на видео + публикация в TikTok",
    "category": "video",
    "shortDescription": "Фил отправит вам видео и дополнительно выложит его в своём TikTok.",
    "fullDescription": "Фил подготовит персональное видео с сигной, отправит его вам и дополнительно опубликует в своём TikTok. Порядок получения уточняйте при оформлении.",
    "imageUrl": "/src/assets/images/service_video_greeting_1796570317435.jpg",
    "displayPriceLabel": "650 ₽",
    "priceNote": "",
    "executionTime": "3–4 дня",
    "tributeUrl": "https://t.me/tribute/app?startapp=pOKU",
    "active": true,
    "resultFormat": "Видео"
  },
  {
    "id": "congratulations-circle",
    "title": "Поздравление в кружке",
    "category": "video",
    "shortDescription": "Персональное поздравление от Фила в видеокружке.",
    "fullDescription": "Фил подготовит персональное поздравление в видеокружке. Порядок получения и формат выдачи уточняйте при оформлении.",
    "imageUrl": "/src/assets/images/service_profile_review_1796570317581.jpg",
    "displayPriceLabel": "350 ₽",
    "priceNote": "",
    "executionTime": "1–3 дня",
    "tributeUrl": "https://t.me/tribute/app?startapp=pOKW",
    "active": true,
    "resultFormat": "Видеокружок"
  }
];
