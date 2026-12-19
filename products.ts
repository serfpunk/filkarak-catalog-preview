export type ProductCategory = 'sign' | 'video' | 'other';

export type ResultFormat =
  | 'Фотография'
  | 'Видео'
  | 'Видеокружок'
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

export const PRODUCTS: ProductItem[] = [
  {
    id: 'personal-sign-test',
    title: 'Персональная сигна от Фила Каракурта',
    category: 'sign',
    shortDescription:
      'Персональная фотография, созданная Филом с учётом пожеланий покупателя.',
    fullDescription:
      'Персональная фотография, созданная Филом с учётом пожеланий покупателя. После перехода в Tribute проверьте доступные способы оплаты и итоговую сумму заказа.',
    imageUrl: '/src/assets/images/service_sign_neon_1796570317822.jpg',
    displayPriceLabel: '100 ₽',
    priceNote: 'Тестовая цена; актуальную сумму проверяйте в Tribute',
    executionTime: '',
    tributeUrl: 'https://t.me/tribute/app?startapp=pNPF',
    active: true,
    resultFormat: 'Фотография',
  },
  {
    id: 'personal-video-soon',
    title: 'Персональное видео',
    category: 'video',
    shortDescription:
      'Персональное видеообращение от Фила Каракурта. Товар готовится к запуску.',
    fullDescription:
      'Персональное видеообращение от Фила Каракурта. Ссылка для заказа, точные условия и стоимость появятся после публикации карточки товара в Tribute.',
    imageUrl: '/src/assets/images/service_video_greeting_1796570317435.jpg',
    displayPriceLabel: '',
    priceNote: '',
    executionTime: '',
    tributeUrl: '',
    active: false,
    resultFormat: 'Видео',
  },
  {
    id: 'video-circle-soon',
    title: 'Видеокружок',
    category: 'video',
    shortDescription:
      'Короткое персональное видеообращение. Формат выдачи и запуск уточняются.',
    fullDescription:
      'Короткое персональное видеообращение от Фила. Возможность выдачи именно в виде Telegram-кружка, стоимость и ссылка Tribute будут добавлены после проверки и запуска товара.',
    imageUrl: '/src/assets/images/service_profile_review_1796570317581.jpg',
    displayPriceLabel: '',
    priceNote: '',
    executionTime: '',
    tributeUrl: '',
    active: false,
    resultFormat: 'Видеокружок',
  },
];
