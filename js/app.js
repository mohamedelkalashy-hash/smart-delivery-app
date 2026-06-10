// ===== STATE =====
let cart = JSON.parse(localStorage.getItem('sdCart') || '[]');
let favorites = new Set();
let currentStore = null;
let activeCategory = 'all';
let promoIndex = 0;
let promoTimer = null;

// ===== CART PERSISTENCE =====
function saveCartToStorage() {
  localStorage.setItem('sdCart', JSON.stringify(cart));
}

// ===== APPLY TRANSLATIONS TO DOM =====
function applyTranslations() {
  // data-i18n text content
  document.querySelectorAll('[data-i18n]').forEach(el => {
    const key = el.getAttribute('data-i18n');
    const val = Lang.get(key);
    if (val) el.textContent = val;
  });

  // data-i18n-placeholder
  document.querySelectorAll('[data-i18n-placeholder]').forEach(el => {
    const key = el.getAttribute('data-i18n-placeholder');
    const val = Lang.get(key);
    if (val) el.placeholder = val;
  });

  // ETA display
  const etaEl = document.getElementById('etaDisplay');
  if (etaEl && etaEl.dataset.etaVal) {
    etaEl.textContent = etaEl.dataset.etaVal + ' ' + Lang.get('minuteUnit');
  }

  // Re-render dynamic content if already rendered
  if (document.getElementById('featuredStores').innerHTML) {
    renderFeatured();
    renderNearby(activeCategory);
    renderCart && cart.length && renderCart();
  }
}

// ===== INIT =====
window.addEventListener('DOMContentLoaded', () => {
  // Apply saved language immediately
  Lang.applyDir();
  applyTranslations();

  // Bind language toggle
  const langBtn = document.getElementById('langToggleApp');
  if (langBtn) {
    langBtn.textContent = Lang.getCurrent() === 'ar' ? '🌐 EN' : '🌐 عر';
    langBtn.addEventListener('click', () => {
      const next = Lang.getCurrent() === 'ar' ? 'en' : 'ar';
      Lang.set(next);
      applyTranslations();
    });
  }

  setTimeout(() => {
    document.getElementById('splashScreen').style.opacity = '0';
    document.getElementById('splashScreen').style.transition = 'opacity 0.5s';
    setTimeout(() => {
      document.getElementById('splashScreen').style.display = 'none';
      document.getElementById('app').style.display = 'flex';
    }, 500);
    renderFeatured();
    renderNearby();
    initPromoSlider();
    initCategoryBtns();
    initNavBtns();
    initSearch();
  }, 2200);
});

// ===== PROMO SLIDER =====
function initPromoSlider() {
  const slides = document.querySelectorAll('.promo-slide');
  const dotsEl = document.getElementById('promoDots');
  slides.forEach((_, i) => {
    const d = document.createElement('div');
    d.className = 'promo-dot' + (i === 0 ? ' active' : '');
    d.onclick = () => goPromo(i);
    dotsEl.appendChild(d);
  });
  promoTimer = setInterval(() => goPromo((promoIndex + 1) % slides.length), 3500);
  // Touch swipe
  const track = document.getElementById('promoTrack');
  let startX = 0;
  track.addEventListener('touchstart', e => { startX = e.touches[0].clientX; });
  track.addEventListener('touchend', e => {
    const diff = startX - e.changedTouches[0].clientX;
    if (Math.abs(diff) > 40) goPromo(diff > 0 ? (promoIndex + 1) % slides.length : (promoIndex - 1 + slides.length) % slides.length);
  });
}

function goPromo(idx) {
  promoIndex = idx;
  const isRtl = Lang.getCurrent() === 'ar';
  const sign = isRtl ? -1 : 1;
  document.getElementById('promoTrack').style.transform = `translateX(${sign * idx * 100}%)`;
  document.querySelectorAll('.promo-dot').forEach((d, i) => d.classList.toggle('active', i === idx));
}

// ===== RENDER STORES =====
function renderFeatured() {
  const el = document.getElementById('featuredStores');
  const stores = STORES.filter(s => s.featured);
  el.innerHTML = stores.map(s => storeCardGrid(s)).join('');
  el.querySelectorAll('.store-card-grid').forEach(c => {
    c.addEventListener('click', e => { if (!e.target.classList.contains('fav-btn-card')) openStore(+c.dataset.id); });
  });
  el.querySelectorAll('.fav-btn-card').forEach(b => b.addEventListener('click', () => toggleFav(+b.dataset.id, b)));
}

function renderNearby(filterCat = 'all') {
  const el = document.getElementById('nearStores');
  const stores = filterCat === 'all' ? STORES : STORES.filter(s => s.category === filterCat);
  el.innerHTML = stores.map(s => storeCardList(s)).join('');
  el.querySelectorAll('.store-card-list').forEach(c => {
    c.addEventListener('click', () => openStore(+c.dataset.id));
  });
}

function storeCardGrid(s) {
  const discountLabel = s.discount ? Lang.get('discount', s.discount) : '';
  return `<div class="store-card-grid" data-id="${s.id}">
    <div class="card-img">${s.emoji}</div>
    ${s.discount ? `<div class="discount-badge">${discountLabel}</div>` : ''}
    <button class="fav-btn-card ${favorites.has(s.id) ? 'active' : ''}" data-id="${s.id}">${favorites.has(s.id) ? '❤️' : '🤍'}</button>
    <div class="card-body">
      <div class="card-name">${s.name}</div>
      <div class="card-meta">
        <span class="card-rating">⭐ ${s.rating}</span>
        <span class="card-tag">⏱ ${s.time}</span>
        <span class="card-tag">🚴 ${s.fee}</span>
      </div>
    </div>
  </div>`;
}

function storeCardList(s) {
  const openLabel = s.open ? Lang.get('open') : Lang.get('closed');
  const badge = s.open
    ? `<span class="open-badge">${openLabel}</span>`
    : `<span class="closed-badge">${openLabel}</span>`;
  const discountLabel = s.discount ? Lang.get('discount', s.discount) : '';
  return `<div class="store-card-list" data-id="${s.id}">
    <div class="list-emoji">${s.emoji}</div>
    <div class="list-info">
      <div class="list-name">${s.name}</div>
      <div class="list-meta">
        <span class="list-tag">⭐ ${s.rating}</span>
        <span class="list-tag">⏱ ${s.time}</span>
        <span class="list-tag">🚴 ${s.fee}</span>
        ${badge}
        ${s.discount ? `<span class="list-badge">${discountLabel}</span>` : ''}
      </div>
    </div>
  </div>`;
}

// ===== CATEGORIES =====
function initCategoryBtns() {
  document.querySelectorAll('.cat-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.cat-btn').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      activeCategory = btn.dataset.cat;
      renderNearby(activeCategory);
    });
  });
}

// ===== TOGGLE FAVORITE =====
function toggleFav(id, btn) {
  if (favorites.has(id)) {
    favorites.delete(id);
    btn.textContent = '🤍';
    btn.classList.remove('active');
    showToast(Lang.get('toastRemovedFromFav'));
  } else {
    favorites.add(id);
    btn.textContent = '❤️';
    btn.classList.add('active');
    showToast(Lang.get('toastAddedToFav'));
  }
}

// ===== OPEN STORE =====
function openStore(id) {
  const store = STORES.find(s => s.id === id);
  if (!store) return;
  currentStore = store;

  document.getElementById('storeModalName').textContent = store.name;
  document.getElementById('storeModalRating').textContent = store.rating;
  document.getElementById('storeModalTime').textContent = store.time;
  document.getElementById('storeModalFee').textContent = store.fee;
  document.getElementById('storeHeaderImg').textContent = store.emoji;
  document.getElementById('storeHeaderImg').style.fontSize = '80px';
  document.getElementById('storeLogoWrap').textContent = store.emoji;

  // Menu categories
  const cats = [...new Set(store.menu.map(m => m.cat))];
  const menuCats = document.getElementById('menuCats');
  menuCats.innerHTML = cats.map((c, i) =>
    `<button class="menu-cat-btn ${i === 0 ? 'active' : ''}" data-cat="${c}">${c}</button>`
  ).join('');
  menuCats.querySelectorAll('.menu-cat-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      menuCats.querySelectorAll('.menu-cat-btn').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      renderMenuItems(store.menu.filter(m => m.cat === btn.dataset.cat));
    });
  });

  renderMenuItems(store.menu);
  document.getElementById('storeModal').style.display = 'flex';
  document.body.style.overflow = 'hidden';

  // Load store ratings asynchronously
  if (typeof loadStoreRatings === 'function') loadStoreRatings(store.id);
}

function renderMenuItems(items) {
  const cur = Lang.get('currency');
  document.getElementById('menuItems').innerHTML = items.map(item => `
    <div class="menu-item">
      <div class="item-emoji">${item.emoji}</div>
      <div class="item-info">
        <div class="item-name">${item.name}</div>
        <div class="item-desc">${item.desc}</div>
        <div class="item-price">${item.price} ${cur}</div>
      </div>
      <button class="add-item-btn" onclick="addToCart(${item.id})">+</button>
    </div>
  `).join('');
}

// ===== CLOSE MODALS =====
document.getElementById('closeSheet').addEventListener('click', closeStore);
document.getElementById('storeModal').addEventListener('click', e => { if (e.target === e.currentTarget) closeStore(); });
function closeStore() {
  document.getElementById('storeModal').style.display = 'none';
  document.body.style.overflow = '';
}

// ===== CART =====
function addToCart(itemId) {
  const store = currentStore;
  const item = store.menu.find(m => m.id === itemId);
  if (!item) return;

  // Check if from different store
  if (cart.length > 0 && cart[0].storeId !== store.id) {
    if (!confirm(Lang.get('toastDifferentStore', cart[0].storeName, store.name))) return;
    cart = [];
  }

  const existing = cart.find(c => c.id === itemId);
  if (existing) {
    existing.qty++;
  } else {
    cart.push({ ...item, qty: 1, storeId: store.id, storeName: store.name });
  }
  updateCartBadge();
  saveCartToStorage();
  showToast(Lang.get('toastAddedToCart', item.name));
  animateCartBtn();
}

function updateCartBadge() {
  const total = cart.reduce((s, c) => s + c.qty, 0);
  document.getElementById('cartBadge').textContent = total;
  document.getElementById('cartBadge').style.display = total > 0 ? 'flex' : 'none';
}

function animateCartBtn() {
  const btn = document.getElementById('cartBtn');
  btn.style.transform = 'scale(1.3)';
  setTimeout(() => btn.style.transform = '', 200);
}

// Open Cart
document.getElementById('cartBtn').addEventListener('click', openCart);
function openCart() {
  if (cart.length === 0) { showToast(Lang.get('emptyCart')); return; }
  renderCart();
  document.getElementById('cartSheet').style.display = 'flex';
}

function renderCart() {
  const cur = Lang.get('currency');
  const el = document.getElementById('cartItems');
  el.innerHTML = cart.map(item => `
    <div class="cart-item">
      <div class="cart-item-emoji">${item.emoji}</div>
      <div class="cart-item-info">
        <div class="cart-item-name">${item.name}</div>
        <div class="cart-item-price">${item.price * item.qty} ${cur}</div>
      </div>
      <div class="qty-controls">
        <button class="qty-btn" onclick="changeQty(${item.id}, -1)">−</button>
        <span class="qty-num">${item.qty}</span>
        <button class="qty-btn" onclick="changeQty(${item.id}, 1)">+</button>
      </div>
    </div>
  `).join('');

  const subtotal = cart.reduce((s, c) => s + c.price * c.qty, 0);
  const delivery = 15;
  document.getElementById('cartSubtotal').textContent = subtotal + ' ' + cur;
  document.getElementById('cartDelivery').textContent = delivery + ' ' + cur;
  document.getElementById('cartTotal').textContent = (subtotal + delivery) + ' ' + cur;
}

function changeQty(id, delta) {
  const idx = cart.findIndex(c => c.id === id);
  if (idx === -1) return;
  cart[idx].qty += delta;
  if (cart[idx].qty <= 0) cart.splice(idx, 1);
  updateCartBadge();
  saveCartToStorage();
  if (cart.length === 0) { document.getElementById('cartSheet').style.display = 'none'; return; }
  renderCart();
}

document.getElementById('closeCart').addEventListener('click', () => { document.getElementById('cartSheet').style.display = 'none'; });
document.getElementById('cartSheet').addEventListener('click', e => { if (e.target === e.currentTarget) document.getElementById('cartSheet').style.display = 'none'; });

// ===== CHECKOUT =====
document.getElementById('checkoutBtn').addEventListener('click', () => {
  document.getElementById('cartSheet').style.display = 'none';
  openCheckoutFlow();
});

function finishOrder() {
  const eta = Math.floor(Math.random() * 20) + 25;
  const etaEl = document.getElementById('etaDisplay');
  etaEl.textContent = eta + ' ' + Lang.get('minuteUnit');
  etaEl.dataset.etaVal = eta;
  document.getElementById('orderSuccess').style.display = 'flex';
  const orderStore = cart.length > 0 ? { name: cart[0].storeName, emoji: STORES.find(s=>s.id===cart[0].storeId)?.emoji || '🍽️' } : null;
  cart = [];
  updateCartBadge();
  saveCartToStorage();
  const steps = document.querySelectorAll('.track-step');
  steps.forEach((s, i) => setTimeout(() => s.classList.add('active'), i * 800));
  if (orderStore) setTimeout(() => openRatingModal(orderStore), 5000);
}

document.getElementById('backHomeBtn').addEventListener('click', () => {
  document.getElementById('orderSuccess').style.display = 'none';
});

// ===== SEARCH =====
function initSearch() {
  document.getElementById('searchInput').addEventListener('input', e => {
    const q = e.target.value.trim().toLowerCase();
    if (!q) { renderNearby(activeCategory); return; }
    const filtered = STORES.filter(s =>
      s.name.toLowerCase().includes(q) ||
      s.cuisine.toLowerCase().includes(q) ||
      s.menu.some(m => m.name.toLowerCase().includes(q))
    );
    const el = document.getElementById('nearStores');
    el.innerHTML = filtered.length
      ? filtered.map(s => storeCardList(s)).join('')
      : `<div class="empty-state"><div class="empty-icon">🔍</div><div class="empty-title">${Lang.get('noResults')}</div><div class="empty-sub">${Lang.get('noResultsSub')}</div></div>`;
    el.querySelectorAll('.store-card-list').forEach(c => c.addEventListener('click', () => openStore(+c.dataset.id)));
  });
}

// ===== BOTTOM NAV =====
function initNavBtns() {
  document.querySelectorAll('.nav-item').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.nav-item').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      showPage(btn.dataset.page);
    });
  });
}

function showPage(page) {
  document.querySelectorAll('.page-view').forEach(p => p.classList.remove('active'));
  if (page === 'home') return;

  // Always re-create favorites & orders so they show latest data
  if (page === 'favorites' || page === 'orders') {
    const old = document.getElementById('page-' + page);
    if (old) old.remove();
  }

  let el = document.getElementById('page-' + page);
  if (!el) { el = createPage(page); document.getElementById('app').appendChild(el); }
  el.classList.add('active');
}

function createPage(page) {
  const el = document.createElement('div');
  el.className = 'page-view';
  el.id = 'page-' + page;
  const cur = Lang.get('currency');

  if (page === 'orders') {
    // If features.js is loaded, use real API orders loader
    if (typeof loadOrdersPage === 'function') {
      el.innerHTML = `<div class="page-header"><h1>${Lang.get('pageOrders')}</h1></div><div id="ordersListContainer" class="orders-list"><div style="text-align:center;padding:48px;color:var(--text3)">⏳ Loading orders...</div></div>`;
      setTimeout(() => loadOrdersPage(), 100);
    } else {
      el.innerHTML = `
        <div class="page-header"><h1>${Lang.get('pageOrders')}</h1></div>
        <div class="orders-list">
          ${DEMO_ORDERS.map(o => `
            <div class="order-card">
              <div class="order-top">
                <div class="order-store">${o.emoji} ${o.store}</div>
                <span class="order-status status-${o.status}">${
                  o.status === 'delivered' ? Lang.get('orderStatus_delivered') :
                  o.status === 'on-way'    ? Lang.get('orderStatus_onWay') :
                  Lang.get('orderStatus_preparing')
                }</span>
              </div>
              <div class="order-items-text">${o.items}</div>
              <div class="order-bottom">
                <span class="order-total">${o.total} ${cur}</span>
                <span class="order-date">${o.date}</span>
                <button class="reorder-btn">${Lang.get('reorderBtn')}</button>
              </div>
            </div>
          `).join('')}
        </div>`;
    }
  }

  if (page === 'favorites') {
    // Re-read favorites from live Set (synced by sync.js from API)
    const favStores = STORES.filter(s => favorites.has(s.id));
    el.innerHTML = `
      <div class="page-header"><h1>${Lang.get('pageFavorites')}</h1></div>
      ${favStores.length
        ? `<div style="padding:16px;display:flex;flex-direction:column;gap:12px">${favStores.map(s => storeCardList(s)).join('')}</div>`
        : `<div class="empty-state"><div class="empty-icon">💔</div><div class="empty-title">${Lang.get('noFavorites')}</div><div class="empty-sub">${Lang.get('noFavoritesSub')}</div></div>`}`;
    el.querySelectorAll('.store-card-list').forEach(c => c.addEventListener('click', () => openStore(+c.dataset.id)));
  }

  if (page === 'profile') {
    const links = Lang.get('profileLinks');
    el.innerHTML = `
      <div class="profile-hero">
        <div class="profile-avatar">👤</div>
        <div class="profile-name">${Lang.get('profileName')}</div>
        <div class="profile-phone">${Lang.get('profilePhone')}</div>
      </div>
      <div class="profile-menu">
        ${links.map(([icon, label, sub]) => `
          <div class="profile-menu-item">
            <span class="menu-item-icon">${icon}</span>
            <div>
              <div class="menu-item-label">${label}</div>
              ${sub ? `<div style="font-size:11px;color:var(--text3)">${sub}</div>` : ''}
            </div>
            <span class="menu-item-arrow">‹</span>
          </div>
        `).join('')}
      </div>`;
  }

  return el;
}

// ===== TOAST =====
function showToast(msg) {
  document.querySelectorAll('.toast').forEach(t => t.remove());
  const t = document.createElement('div');
  t.className = 'toast';
  t.textContent = msg;
  document.body.appendChild(t);
  setTimeout(() => t.remove(), 2500);
}

// ===== NOTIFICATIONS BTN =====
document.getElementById('notifBtn').addEventListener('click', () => {
  showToast(Lang.get('toastNotif'));
});

// ===== LOCATION BTN =====
document.getElementById('locationBtn').addEventListener('click', openLocationPicker);

// Hide cart badge initially
updateCartBadge();

// ============================================================
// ===== ONBOARDING =====
// ============================================================
(function initOnboarding() {
  const seen = localStorage.getItem('sdOnboarded');
  if (seen) {
    document.getElementById('onboarding').style.display = 'none';
    showAuthOrApp();
    return;
  }
  let obIdx = 0;
  const slides = document.querySelectorAll('.ob-slide');
  const dotsEl = document.getElementById('obDots');
  slides.forEach((_, i) => {
    const d = document.createElement('div');
    d.className = 'ob-dot' + (i === 0 ? ' active' : '');
    dotsEl.appendChild(d);
  });
  function goSlide(idx) {
    obIdx = idx;
    document.getElementById('obSlides').style.transform = `translateX(${(Lang.getCurrent()==='ar'?1:-1)*idx*-100}%)`;
    document.querySelectorAll('.ob-dot').forEach((d,i) => d.classList.toggle('active', i===idx));
    const btn = document.getElementById('obNextBtn');
    btn.textContent = idx === slides.length-1 ? 'Get Started 🚀' : 'Next';
  }
  document.getElementById('obNextBtn').addEventListener('click', () => {
    if (obIdx < slides.length-1) { goSlide(obIdx+1); }
    else { finishOnboarding(); }
  });
  document.getElementById('obSkip').addEventListener('click', finishOnboarding);
  function finishOnboarding() {
    localStorage.setItem('sdOnboarded','1');
    document.getElementById('onboarding').style.opacity='0';
    document.getElementById('onboarding').style.transition='opacity 0.4s';
    setTimeout(()=>{ document.getElementById('onboarding').style.display='none'; showAuthOrApp(); },400);
  }
})();

function showAuthOrApp() {
  const loggedIn = localStorage.getItem('sdUser');
  if (loggedIn) { /* already showing main app via splash */ }
  else { showLoginScreen(); }
}

// ===== LOGIN SCREEN =====
function showLoginScreen() {
  // Hide splash first
  const splash = document.getElementById('splashScreen');
  if (splash) splash.style.display = 'none';
  document.getElementById('loginScreen').style.display = 'flex';
}

document.getElementById('sendOtpBtn').addEventListener('click', () => {
  const phone = document.getElementById('phoneInput').value.trim();
  if (phone.length < 10) { shakeEl(document.getElementById('phoneInput')); return; }
  document.getElementById('otpPhoneDisplay').textContent = 'Code sent to +20 ' + phone;
  document.getElementById('loginScreen').style.display = 'none';
  document.getElementById('otpScreen').style.display = 'flex';
  setTimeout(() => document.querySelector('.otp-box').focus(), 300);
});

document.getElementById('guestBtn').addEventListener('click', () => {
  localStorage.setItem('sdUser','guest');
  document.getElementById('loginScreen').style.display = 'none';
  launchApp();
});

document.getElementById('googleLoginBtn').addEventListener('click', () => {
  localStorage.setItem('sdUser','google_user');
  document.getElementById('loginScreen').style.display = 'none';
  launchApp();
});

document.getElementById('otpBack').addEventListener('click', () => {
  document.getElementById('otpScreen').style.display = 'none';
  document.getElementById('loginScreen').style.display = 'flex';
});

// OTP auto-advance
document.querySelectorAll('.otp-box').forEach((box, i, all) => {
  box.addEventListener('input', () => {
    if (box.value && i < all.length-1) all[i+1].focus();
  });
  box.addEventListener('keydown', e => {
    if (e.key==='Backspace' && !box.value && i>0) all[i-1].focus();
  });
});

document.getElementById('verifyOtpBtn').addEventListener('click', () => {
  const code = [...document.querySelectorAll('.otp-box')].map(b=>b.value).join('');
  if (code.length < 4) { shakeEl(document.getElementById('otpBoxes')); return; }
  // Demo: any 4-digit code works
  localStorage.setItem('sdUser','phone_user');
  document.getElementById('otpScreen').style.opacity='0';
  document.getElementById('otpScreen').style.transition='opacity 0.3s';
  setTimeout(() => { document.getElementById('otpScreen').style.display='none'; launchApp(); },300);
});

function launchApp() {
  // Show splash briefly, then render app content
  const splash = document.getElementById('splashScreen');
  const appEl = document.getElementById('app');
  if (splash) {
    splash.style.opacity = '1';
    splash.style.display = 'flex';
    splash.style.transition = '';
  }
  if (appEl) appEl.style.display = 'none';

  setTimeout(() => {
    if (splash) {
      splash.style.transition = 'opacity 0.5s';
      splash.style.opacity = '0';
    }
    setTimeout(() => {
      if (splash) splash.style.display = 'none';
      if (appEl) appEl.style.display = 'flex';
      // Re-render all content fresh
      renderFeatured();
      renderNearby();
      initPromoSlider();
      initCategoryBtns();
      initNavBtns();
      initSearch();
      updateCartBadge();
    }, 500);
  }, 1500);
}

function shakeEl(el) {
  el.style.animation = 'none';
  el.style.border = '1.5px solid var(--primary)';
  el.style.animation = 'shakeX 0.4s ease';
  setTimeout(()=>{ el.style.border = ''; el.style.animation=''; },500);
}

// ===== NOTIFICATIONS PANEL =====
const NOTIFICATIONS = [
  { icon:'🚀', title:'Your order is on the way!', body:'Your rider is 5 minutes away', time:'Just now', unread:true },
  { icon:'🎁', title:'20% off this Friday', body:'Use code FRIDAY20 when ordering', time:'1 hour ago', unread:true },
  { icon:'⭐', title:'How was your order?', body:'Rate your experience with KFC Egypt', time:'Yesterday', unread:true },
  { icon:'✅', title:'Order delivered', body:'Your order ORD-003 was delivered successfully', time:'Jun 3', unread:false },
  { icon:'💳', title:'Payment charged', body:'170 EGP was charged from your wallet', time:'Jun 3', unread:false },
];

function openNotifPanel() {
  const el = document.getElementById('notifPanel');
  const list = document.getElementById('notifList');
  list.innerHTML = NOTIFICATIONS.map((n,i) => `
    <div class="notif-item ${n.unread?'unread':''}" onclick="markNotifRead(${i})">
      <div class="notif-icon-wrap">${n.icon}</div>
      <div class="notif-text">
        <div class="notif-title">${n.title}</div>
        <div class="notif-body">${n.body}</div>
        <div class="notif-time">${n.time}</div>
      </div>
      ${n.unread?'<div class="notif-dot-new"></div>':''}
    </div>
  `).join('');
  el.style.display = 'flex';
}
function markNotifRead(i) {
  NOTIFICATIONS[i].unread = false;
  document.getElementById('notifBadge').textContent = NOTIFICATIONS.filter(n=>n.unread).length;
  openNotifPanel();
}
document.getElementById('notifClose').addEventListener('click', () => document.getElementById('notifPanel').style.display='none');
document.getElementById('notifPanel').addEventListener('click', e => { if(e.target===e.currentTarget) document.getElementById('notifPanel').style.display='none'; });
// Override notif button
document.getElementById('notifBtn').removeEventListener('click', ()=>{});
document.getElementById('notifBtn').onclick = openNotifPanel;

// ===== LOCATION PICKER =====
const DELIVERY_ZONES = [
  {icon:'🏠', name:'Home', sub:'Nile St, Cairo'},
  {icon:'💼', name:'Work', sub:'Engineers District, Giza'},
  {icon:'🏪', name:'Downtown', sub:'Cairo'},
  {icon:'🌴', name:'Maadi', sub:'New Cairo'},
  {icon:'🏙️', name:'Nasr City', sub:'Cairo'},
  {icon:'📍', name:'Other Location', sub:'Add a new address'},
];
let selectedZone = 0;

function openLocationPicker() {
  const zonesEl = document.getElementById('locationZones');
  zonesEl.innerHTML = DELIVERY_ZONES.map((z,i) => `
    <div class="zone-btn ${i===selectedZone?'selected':''}" onclick="selectZone(${i})">
      <div class="zone-icon">${z.icon}</div>
      <div class="zone-name">${z.name}</div>
      <div class="zone-sub">${z.sub}</div>
    </div>
  `).join('');
  document.getElementById('locationModal').style.display = 'flex';
}
function selectZone(i) {
  selectedZone = i;
  document.querySelectorAll('.zone-btn').forEach((b,j) => b.classList.toggle('selected', j===i));
}
document.getElementById('locationConfirmBtn').addEventListener('click', () => {
  const z = DELIVERY_ZONES[selectedZone];
  document.getElementById('locationName').textContent = z.name;
  document.getElementById('locationModal').style.display = 'none';
  showToast('📍 ' + z.name + ' — ' + z.sub);
});
document.getElementById('locationModal').addEventListener('click', e => { if(e.target===e.currentTarget) document.getElementById('locationModal').style.display='none'; });

// ===== CHECKOUT FLOW (3 steps) =====
let checkoutStep = 1;
let selectedAddress = 0;
let selectedPayment = 0;
let promoDiscount = 0;
let promoApplied = '';

const VALID_PROMOS = { 'SMART30': 30, 'FRIDAY20': 20, 'FREE15': 15 };

const ADDRESSES = [
  {icon:'🏠', label:'Home', detail:'Nile Street, Cairo'},
  {icon:'💼', label:'Work', detail:'Engineers District, Giza'},
  {icon:'➕', label:'New Address', detail:'Add a new location'},
];
const PAYMENTS = [
  {icon:'💵', label:'Cash on Delivery', sub:'Pay when your order arrives'},
  {icon:'💳', label:'Credit / Debit Card', sub:'Visa / Mastercard'},
  {icon:'📱', label:'Digital Wallet', sub:'Vodafone Cash / Fawry'},
];
const STEP_TITLES = ['Delivery Address', 'Payment Method', 'Order Review'];

function openCheckoutFlow() {
  checkoutStep = 1;
  promoDiscount = 0;
  promoApplied = '';
  document.getElementById('checkoutFlow').style.display = 'flex';
  renderCheckoutStep();
}

function renderCheckoutStep() {
  document.getElementById('checkoutStepTitle').textContent = STEP_TITLES[checkoutStep-1];
  document.getElementById('checkoutNextBtn').textContent =
    checkoutStep === 3 ? 'Place Order 🚀' : 'Next →';
  [1,2,3].forEach(i => {
    const el = document.getElementById('cstep-'+i);
    el.className = 'c-step' + (i < checkoutStep ? ' done' : i === checkoutStep ? ' active' : '');
  });
  const body = document.getElementById('checkoutBody');
  const cur = Lang.get('currency');
  if (checkoutStep === 1) {
    body.innerHTML = `
      <div class="c-section-title">SELECT DELIVERY ADDRESS</div>
      <div class="address-options">
        ${ADDRESSES.map((a,i)=>`
          <div class="address-opt ${i===selectedAddress?'selected':''}" onclick="selectAddress(${i})">
            <span class="addr-icon">${a.icon}</span>
            <div class="addr-info"><div class="addr-label">${a.label}</div><div class="addr-detail">${a.detail}</div></div>
            <div class="addr-radio"></div>
          </div>
        `).join('')}
      </div>
      <div class="c-section-title">NOTES FOR RIDER</div>
      <div class="form-field"><textarea rows="3" placeholder="e.g. Ring the bell twice, leave at the door..."></textarea></div>
    `;
  } else if (checkoutStep === 2) {
    const subtotal = cart.reduce((s,c)=>s+c.price*c.qty,0);
    const discountAmt = promoApplied ? Math.round(subtotal * promoDiscount/100) : 0;
    body.innerHTML = `
      <div class="c-section-title">PAYMENT METHOD</div>
      <div class="payment-options">
        ${PAYMENTS.map((p,i)=>`
          <div class="payment-opt ${i===selectedPayment?'selected':''}" onclick="selectPayment(${i})">
            <span class="pay-icon">${p.icon}</span>
            <div class="pay-info"><div class="pay-label">${p.label}</div><div class="pay-sub">${p.sub}</div></div>
          </div>
        `).join('')}
      </div>
      <div class="c-section-title">DISCOUNT COUPON</div>
      <div class="promo-input-wrap">
        <input class="promo-code-input" id="promoInput" placeholder="Enter code" value="${promoApplied}"/>
        <button class="promo-apply-btn" onclick="applyPromo()">Apply</button>
      </div>
      <div class="promo-result" id="promoResult" style="display:${promoApplied?'block':'none'}" class="success">
        ${promoApplied ? '✅ Code ' + promoApplied + ' applied — ' + promoDiscount + '% off' : ''}
      </div>
    `;
  } else {
    const subtotal = cart.reduce((s,c)=>s+c.price*c.qty,0);
    const delivery = 15;
    const discountAmt = promoApplied ? Math.round(subtotal * promoDiscount/100) : 0;
    const total = subtotal + delivery - discountAmt;
    body.innerHTML = `
      <div class="c-section-title">ITEMS</div>
      <div class="review-items">
        ${cart.map(item=>`
          <div class="review-item">
            <div class="review-item-left">
              <span class="review-item-emoji">${item.emoji}</span>
              <div><div class="review-item-name">${item.name}</div><div class="review-item-qty">× ${item.qty}</div></div>
            </div>
            <span class="review-item-price">${item.price*item.qty} ${cur}</span>
          </div>
        `).join('')}
      </div>
      <div class="c-section-title">ORDER SUMMARY</div>
      <div class="review-totals">
        <div class="review-row"><span>Subtotal</span><span>${subtotal} ${cur}</span></div>
        <div class="review-row"><span>Delivery</span><span>${delivery} ${cur}</span></div>
        ${discountAmt>0?`<div class="review-row"><span>${promoDiscount}% Discount</span><span class="discount-val">− ${discountAmt} ${cur}</span></div>`:''}
        <div class="review-row final"><span>Total</span><span>${total} ${cur}</span></div>
      </div>
      <div class="c-section-title">DELIVER TO</div>
      <div class="review-item">
        <div class="review-item-left">
          <span class="review-item-emoji">${ADDRESSES[selectedAddress].icon}</span>
          <div><div class="review-item-name">${ADDRESSES[selectedAddress].label}</div><div class="review-item-qty">${ADDRESSES[selectedAddress].detail}</div></div>
        </div>
      </div>
    `;
  }
}

function selectAddress(i) {
  selectedAddress = i;
  document.querySelectorAll('.address-opt').forEach((el,j)=>el.classList.toggle('selected',j===i));
  document.querySelectorAll('.addr-radio').forEach((r,j)=>{
    r.classList.toggle('selected',j===i);
    r.parentElement.classList.toggle('selected',j===i);
  });
}
function selectPayment(i) {
  selectedPayment = i;
  document.querySelectorAll('.payment-opt').forEach((el,j)=>el.classList.toggle('selected',j===i));
}
function applyPromo() {
  const code = document.getElementById('promoInput').value.trim().toUpperCase();
  const resultEl = document.getElementById('promoResult');
  resultEl.style.display = 'block';
  if (VALID_PROMOS[code]) {
    promoDiscount = VALID_PROMOS[code];
    promoApplied = code;
    resultEl.className = 'promo-result success';
    resultEl.textContent = '✅ Code ' + code + ' applied — ' + promoDiscount + '% off';
  } else {
    promoApplied = ''; promoDiscount = 0;
    resultEl.className = 'promo-result error';
    resultEl.textContent = '❌ Invalid or expired code';
  }
}

document.getElementById('checkoutNextBtn').addEventListener('click', () => {
  if (checkoutStep < 3) { checkoutStep++; renderCheckoutStep(); }
  else { document.getElementById('checkoutFlow').style.display='none'; finishOrder(); }
});
document.getElementById('checkoutBackBtn').addEventListener('click', () => {
  if (checkoutStep > 1) { checkoutStep--; renderCheckoutStep(); }
  else document.getElementById('checkoutFlow').style.display='none';
});

// ===== RATING MODAL =====
let selectedRating = 0;
function openRatingModal(store) {
  document.getElementById('ratingStoreInfo').innerHTML = `
    <div class="rating-store-icon">${store.emoji}</div>
    <div><div class="rating-store-name">${store.name}</div><div class="rating-store-sub">How was your order?</div></div>
  `;
  selectedRating = 0;
  document.querySelectorAll('.star-btn').forEach(s=>s.classList.remove('active'));
  document.getElementById('ratingComment').value = '';
  document.getElementById('ratingModal').style.display = 'flex';
}
document.querySelectorAll('.star-btn').forEach(star => {
  star.addEventListener('click', () => {
    selectedRating = +star.dataset.val;
    document.querySelectorAll('.star-btn').forEach((s,i)=>s.classList.toggle('active', i<selectedRating));
  });
});
document.getElementById('ratingSubmitBtn').addEventListener('click', () => {
  document.getElementById('ratingModal').style.display='none';
  showToast(selectedRating >= 4 ? '⭐ Thanks for the great review!' : '✅ Thanks for your feedback');
});
document.getElementById('ratingSkip').addEventListener('click', () => {
  document.getElementById('ratingModal').style.display='none';
});
