const tg = window.Telegram?.WebApp;
let products = [];
let currentCategory = 'all';
let cart = JSON.parse(localStorage.getItem('vapeCart') || '{}');

const $ = (id) => document.getElementById(id);
const money = (n) => new Intl.NumberFormat('ru-RU').format(n) + ' ' + CONFIG.CURRENCY;

// ============================================
// ЛОГИКА 18+
// ============================================
$('ageYes').onclick = () => {
  $('ageGate').style.display = 'none';
  $('app').style.display = 'block';
  initShop();
};

$('ageNo').onclick = () => {
  $('ageGate').style.display = 'none';
  $('ageBlocked').style.display = 'flex';
};

// ============================================
// МАГАЗИН
// ============================================
async function initShop() {
  tg?.ready();
  tg?.expand();
  updateFab();
  loadProducts();
  bindEvents();
}

async function loadProducts() {
  const grid = $('products');
  grid.innerHTML = '<div class="loading"><div class="spinner"></div></div>';
  try {
    const url = `https://docs.google.com/spreadsheets/d/${CONFIG.SHEET_ID}/gviz/tq?tqx=out:json&sheet=${CONFIG.SHEET_NAME}&t=${Date.now()}`;
    const res = await fetch(url);
    const text = await res.text();
    const json = JSON.parse(text.match(/setResponse\(([\s\S]*)\)/)[1]);
    const rows = json.table.rows;

    products = rows
      .map((r) => ({
        id: String(r.c?.[0]?.v ?? '').trim(),
        category: String(r.c?.[1]?.v ?? '').trim(),
        name: String(r.c?.[2]?.v ?? '').trim(),
        flavors: String(r.c?.[3]?.v ?? '').trim(),
        image: String(r.c?.[4]?.v ?? '').trim(),
        price: Number(r.c?.[5]?.v ?? 0),
        stock: Number(r.c?.[6]?.v ?? 0),
      }))
      .filter((p) => p.id && p.name);

    $('prodCount').textContent = products.length + ' товаров';
    renderCategories();
    renderProducts();
  } catch (e) {
    console.error(e);
    grid.innerHTML = '<div class="empty">Не удалось загрузить товары</div>';
  }
}

function renderCategories() {
  const dropdown = $('filterDropdown');
  const currentName = $('currentCategoryName');
  const categories = ['all', ...Object.keys(CATEGORY_NAMES).filter(k => k !== 'all')];

  dropdown.innerHTML = categories.map(c => `
    <button class="filter-item ${c === currentCategory ? 'active' : ''}" data-cat="${c}">
      ${CATEGORY_NAMES[c] || c}
    </button>
  `).join('');

  currentName.textContent = CATEGORY_NAMES[currentCategory] || currentCategory;

  dropdown.querySelectorAll('.filter-item').forEach(el => {
    el.onclick = (e) => {
      e.stopPropagation();
      currentCategory = el.dataset.cat;
      renderCategories(); 
      renderProducts();   
      dropdown.classList.remove('open'); 
      tg?.HapticFeedback?.selectionChanged();
    };
  });
}

function renderProducts() {
  const grid = $('products');
  const list = currentCategory === 'all' ? products : products.filter((p) => p.category === currentCategory);
    
  if (!list.length) {
    grid.innerHTML = '<div class="empty">Товаров нет</div>';
    return;
  }
  
  grid.innerHTML = list.map((p, i) => {
    const isAvailable = p.stock > 0;
    const stockText = isAvailable ? 'В наличии' : 'Нет в наличии';
    const stockClass = isAvailable ? 'in-stock' : 'out-stock';
    const disabledAttr = isAvailable ? '' : 'disabled';
    const productClass = isAvailable ? 'product' : 'product out-of-stock';

    return `
    <div class="${productClass}" style="animation-delay:${i * 20}ms">
      <img class="product-img" src="${p.image || PLACEHOLDER_IMG}" onerror="this.src='${PLACEHOLDER_IMG}'" alt="${escapeHtml(p.name)}">
      <div class="product-info">
        <div class="product-name">${escapeHtml(p.name)}</div>
        <div class="product-flavors">${escapeHtml(p.flavors)}</div>
        
        <div class="stock-status ${stockClass}">${stockText}</div>
        <!-- Плашка Самовывоз -->
        <div class="pickup-info">📦 Самовывоз: 11/27</div>

        <div class="product-bottom">
          <div class="product-price">${money(p.price)}</div>
          <button class="add-btn" data-add="${p.id}" ${disabledAttr}>+</button>
        </div>
      </div>
    </div>`
  }).join('');
    
  grid.querySelectorAll('[data-add]').forEach((btn) => {
    if (!btn.disabled) {
      btn.onclick = () => addToCart(btn.dataset.add);
    }
  });
}

function escapeHtml(s) {
  return String(s).replace(/[&<>"']/g, (m) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[m]));
}

// ============================================
// КОРЗИНА
// ============================================
function cartItems() {
  return Object.entries(cart)
    .map(([id, qty]) => {
      const p = products.find((x) => String(x.id) === id);
      return p ? { ...p, qty } : null;
    })
    .filter(Boolean);
}
const cartTotal = () => cartItems().reduce((s, i) => s + i.price * i.qty, 0);
const cartCount = () => Object.values(cart).reduce((a, b) => a + b, 0);
const saveCart = () => localStorage.setItem('vapeCart', JSON.stringify(cart));

function addToCart(id) {
  const product = products.find((p) => String(p.id) === id);
  const currentQty = cart[id] || 0;

  if (currentQty >= product.stock) {
    showToast(`Максимум ${product.stock} шт. в наличии`);
    tg?.HapticFeedback?.notificationOccurred('error');
    return;
  }

  cart[id] = currentQty + 1;
  saveCart(); updateFab();
  tg?.HapticFeedback?.impactOccurred('light');
  showToast('Добавлено');
  if ($('cartSheet').classList.contains('open')) renderCart();
}

function changeQty(id, delta) {
  const product = products.find((p) => String(p.id) === id);
  const currentQty = cart[id] || 0;

  if (delta > 0 && currentQty >= product.stock) {
    showToast(`Максимум ${product.stock} шт. в наличии`);
    tg?.HapticFeedback?.notificationOccurred('error');
    return;
  }

  cart[id] = currentQty + delta;
  if (cart[id] <= 0) delete cart[id];
  saveCart(); updateFab(); renderCart();
  tg?.HapticFeedback?.selectionChanged();
}

function updateFab() {
  const count = cartCount();
  $('cartTotal').textContent = money(cartTotal());
  $('cartBadge').textContent = count;
  $('cartFab').classList.toggle('visible', count > 0);
}

function renderCart() {
  const items = cartItems();
  const box = $('cartItems');
  if (!items.length) {
    box.innerHTML = '<div class="cart-empty">Корзина пуста</div>';
    $('cartFinal').textContent = money(0);
    $('checkoutBtn').disabled = true;
    return;
  }
  box.innerHTML = items.map((i) => `
    <div class="cart-item">
      <img class="cart-item-img" src="${i.image || PLACEHOLDER_IMG}" onerror="this.src='${PLACEHOLDER_IMG}'">
      <div class="cart-item-info">
        <div class="cart-item-name">${escapeHtml(i.name)}</div>
        <div class="cart-item-price">${money(i.price)} × ${i.qty}</div>
        <!-- Самовывоз в корзине -->
        <div class="cart-pickup">📦 Самовывоз: 11/27</div>
      </div>
      <div class="qty-controls">
        <button class="qty-btn" data-qty="${i.id}" data-d="-1">−</button>
        <span class="qty-val">${i.qty}</span>
        <button class="qty-btn" data-qty="${i.id}" data-d="1">+</button>
      </div>
    </div>`).join('');
  box.querySelectorAll('[data-qty]').forEach((b) => {
    b.onclick = () => changeQty(b.dataset.qty, Number(b.dataset.d));
  });
  $('cartFinal').textContent = money(cartTotal());
  $('checkoutBtn').disabled = false;
}

function openCart() {
  renderCart();
  $('overlay').classList.add('open');
  $('cartSheet').classList.add('open');
}
function closeCart() {
  $('overlay').classList.remove('open');
  $('cartSheet').classList.remove('open');
}

function placeOrder() {
  const items = cartItems();
  if (!items.length) return;

  let text = '🛒 Новый заказ\n\n';
  let total = 0;
  items.forEach((i) => {
    text += `• ${i.name} — ${i.price}${CONFIG.CURRENCY} × ${i.qty} = ${i.price * i.qty}${CONFIG.CURRENCY}\n`;
    total += i.price * i.qty;
  });
  text += `\n💰 Итого: ${total}${CONFIG.CURRENCY}`;
  text += `\n📦 Самовывоз: 11/27`; // Добавили в заказ

  const user = tg?.initDataUnsafe?.user;
  if (user) {
    text += `\n\n👤 @${user.username || user.first_name} (id: ${user.id})`;
  }

  const tgUrl = `https://t.me/${CONFIG.TELEGRAM_ADMIN}?text=${encodeURIComponent(text)}`;

  if (tg) {
    tg.openTelegramLink(tgUrl);
    tg.HapticFeedback?.notificationOccurred('success');
  } else {
    window.open(tgUrl, '_blank');
  }

  cart = {};
  saveCart(); updateFab(); closeCart();
  showToast('Заказ отправлен ✅');
}

let toastTimer;
function showToast(msg) {
  const t = $('toast');
  t.textContent = msg;
  t.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => t.classList.remove('show'), 1800);
}

// ============================================
// СОБЫТИЯ
// ============================================
function bindEvents() {
  $('cartFab').onclick = openCart;
  $('closeCart').onclick = closeCart;
  $('overlay').onclick = closeCart;
  $('checkoutBtn').onclick = placeOrder;

  $('filterBtn').onclick = (e) => {
    e.stopPropagation();
    $('filterDropdown').classList.toggle('open');
  };

  document.addEventListener('click', () => {
    $('filterDropdown').classList.remove('open');
  });

  $('aboutBtn').onclick = (e) => {
    e.stopPropagation();
    $('aboutModal').classList.add('open');
  };
  
  $('aboutClose').onclick = () => {
    $('aboutModal').classList.remove('open');
  };

  $('aboutModal').onclick = (e) => {
    if (e.target === $('aboutModal')) {
      $('aboutModal').classList.remove('open');
    }
  };
}

// Старт
$('ageGate').style.display = 'flex';