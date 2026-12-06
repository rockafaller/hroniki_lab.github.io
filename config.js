const CONFIG = {
  SHEET_ID: '1YSVeQYkwz9SqjJqmoYqQxhwDMuYOppINMOgXHZivsEI', // Твой ID
  SHEET_NAME: 'Sheet1',
  TELEGRAM_ADMIN: 'hronikishop',
  SHOP_NAME: 'Hroniki Lab', // ТЕПЕРЬ ЗДЕСЬ ПРАВИЛЬНО
  CURRENCY: '₽'
};

const CATEGORY_NAMES = {
  all: 'ВСЕ',
  liquids: 'Жидкости',
  pods: 'Под-системы',
  disposables: 'Одноразовые устройства',
  accessories: 'Комплектующие'
};

const PLACEHOLDER_IMG = `data:image/svg+xml;utf8,${encodeURIComponent(
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100">
    <rect width="100" height="100" fill="#1c1c1e"/>
    <text x="50" y="55" text-anchor="middle" font-size="24" fill="#888888">Нет фото</text>
  </svg>`
)}`;