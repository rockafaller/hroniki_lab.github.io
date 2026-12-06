const CONFIG = {
  SHEET_ID: '1YSVeQYkwz9SqjJqmoYqQxhwDMuYOppINMOgXHZivsEI',       // Например: '1AbCdEfGhIjK1234567890'
  SHEET_NAME: 'Sheet1',           // Имя вкладки в таблице (Лист1 или Sheet1)
  TELEGRAM_ADMIN: 'hronikishop', // Например: 'vanya_vape' (без @)
  SHOP_NAME: 'VAPE SHOP',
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