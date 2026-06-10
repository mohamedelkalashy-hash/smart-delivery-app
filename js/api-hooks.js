// ============================================================
// Smart Delivery — API Integration (Customer App)
// Hooks real API data into existing app.js logic.
// Falls back to local STORES data if API is offline.
// ============================================================

// ===== STATE =====
let currentUser = JSON.parse(localStorage.getItem('sdUserData') || 'null');
let userFavorites = [];

// ===== STORE LOADER =====
async function loadStoresFromAPI() {
  try {
    const apiStores = await API.stores.getAll();
    if (!apiStores || apiStores.length === 0) return;
    STORES.length = 0;
    apiStores.forEach(s => STORES.push({
      id: s.id, name: s.name, emoji: s.emoji, category: s.category,
      cuisine: s.cuisine, rating: s.rating, time: s.deliveryTime,
      fee: s.deliveryFee, open: s.isOpen, discount: s.discount,
      featured: s.isFeatured,
      menu: (s.menuItems || []).map(m => ({ id: m.id, name: m.name, desc: m.description, price: m.price, emoji: m.emoji, cat: m.category }))
    }));
    if (typeof renderStores === 'function') renderStores();
    if (typeof renderPromoSlider === 'function') renderPromoSlider();
    console.log(`✅ Loaded ${STORES.length} stores from API`);
  } catch (e) { console.warn('⚠️ Using local store data (API offline)'); }
}

// ===== AUTH =====
function _saveUser(user) {
  currentUser = user;
  localStorage.setItem('sdUser', user.phone || 'user');
  localStorage.setItem('sdUserData', JSON.stringify(user));
}

document.getElementById('guestBtn')?.addEventListener('click', async () => {
  try { const u = await API.auth.guest(); _saveUser(u); } catch { localStorage.setItem('sdUser','guest'); }
  document.getElementById('loginScreen').style.display = 'none';
  launchApp();
});

document.getElementById('sendOtpBtn')?.addEventListener('click', async () => {
  const phone = document.getElementById('phoneInput').value.trim();
  if (phone.length < 10) { shakeEl(document.getElementById('phoneInput')); return; }
  const btn = document.getElementById('sendOtpBtn');
  btn.disabled = true; btn.textContent = 'Sending...';
  window._pendingPhone = '+20' + phone;
  try {
    const res = await API._fetch('/api/auth/send-otp', { method: 'POST', body: { phone: window._pendingPhone } });
    document.getElementById('otpPhoneDisplay').textContent = 'Code sent to +20 ' + phone;
    document.getElementById('loginScreen').style.display = 'none';
    document.getElementById('otpScreen').style.display = 'flex';
    // Dev mode: auto-fill the OTP boxes for easy testing
    if (res.devMode && res.code) {
      const boxes = document.querySelectorAll('.otp-box');
      res.code.split('').forEach((d, i) => { if (boxes[i]) boxes[i].value = d; });
      document.getElementById('otpPhoneDisplay').textContent += ` (dev mode: ${res.code})`;
    } else {
      setTimeout(() => document.querySelector('.otp-box')?.focus(), 300);
    }
  } catch (e) {
    // Fallback: proceed to OTP screen anyway (allow any code)
    window._otpFallback = true;
    document.getElementById('loginScreen').style.display = 'none';
    document.getElementById('otpScreen').style.display = 'flex';
  } finally {
    btn.disabled = false; btn.textContent = 'Send Verification Code 📲';
  }
});

document.getElementById('verifyOtpBtn')?.addEventListener('click', async () => {
  const code = [...document.querySelectorAll('.otp-box')].map(b => b.value).join('');
  if (code.length < 4) { shakeEl(document.querySelector('.otp-boxes')); return; }
  const btn = document.getElementById('verifyOtpBtn');
  btn.disabled = true; btn.textContent = 'Verifying...';
  try {
    const phone = window._pendingPhone || document.getElementById('phoneInput').value;
    if (window._otpFallback) {
      // API offline: just create/login locally
      const user = await API.auth.login(phone, 'User');
      _saveUser(user);
    } else {
      // Production: verify OTP in DB (also returns user data)
      const result = await API._fetch('/api/auth/verify-otp', { method: 'POST', body: { phone, otp: code } });
      if (result.user) _saveUser(result.user);
      else if (result.id) _saveUser(result);
      else { const u = await API.auth.login(phone, 'User'); _saveUser(u); }
    }
  } catch (e) {
    // Show error message instead of silently failing
    const errMsg = e.message?.includes('Invalid') ? 'Invalid or expired code. Try again.' : 'Verification failed. Please retry.';
    document.getElementById('otpPhoneDisplay').textContent = '❌ ' + errMsg;
    btn.disabled = false; btn.textContent = 'Verify & Enter ✅';
    return;
  }
  document.getElementById('otpScreen').style.opacity = '0';
  setTimeout(() => { document.getElementById('otpScreen').style.display = 'none'; launchApp(); }, 300);
  btn.disabled = false; btn.textContent = 'Verify & Enter ✅';
});

// ===== NOTIFICATIONS =====
document.getElementById('notifBtn')?.addEventListener('click', openNotifPanel);

async function openNotifPanel() {
  const el = document.getElementById('notifPanel');
  const list = document.getElementById('notifList');
  list.innerHTML = '<div style="text-align:center;padding:32px;color:var(--text3)">Loading...</div>';
  el.style.display = 'flex';
  try {
    const userId = currentUser?.id || 1;
    const notifs = await API.notifications.getByUser(userId);
    const unread = notifs.filter(n => !n.isRead).length;
    const badge = document.getElementById('notifBadge');
    if (badge) badge.textContent = unread;
    list.innerHTML = notifs.length === 0
      ? '<div style="text-align:center;padding:40px;font-size:40px">📭<p style="color:var(--text3);margin-top:10px">No notifications</p></div>'
      : notifs.map(n => `
        <div class="notif-item ${!n.isRead?'unread':''}" onclick="markNotifReadAPI(${n.id},this)">
          <div class="notif-icon-wrap">${n.icon}</div>
          <div class="notif-text">
            <div class="notif-title">${n.title}</div>
            <div class="notif-body">${n.body}</div>
            <div class="notif-time">${_timeAgo(n.createdAt)}</div>
          </div>
          ${!n.isRead?'<div class="notif-dot-new"></div>':''}
        </div>`).join('');
  } catch {
    list.innerHTML = `
      <div class="notif-item unread"><div class="notif-icon-wrap">🚀</div><div class="notif-text"><div class="notif-title">Your order is on the way!</div><div class="notif-body">Your rider is 5 minutes away</div><div class="notif-time">Just now</div></div></div>
      <div class="notif-item unread"><div class="notif-icon-wrap">🎁</div><div class="notif-text"><div class="notif-title">20% off this Friday</div><div class="notif-body">Use code FRIDAY20 when ordering</div><div class="notif-time">1 hour ago</div></div></div>`;
  }
}

async function markNotifReadAPI(id, el) {
  try { await API.notifications.markRead(id); } catch {}
  el.classList.remove('unread');
  el.querySelector('.notif-dot-new')?.remove();
}

function _timeAgo(d) {
  const s = (Date.now() - new Date(d)) / 1000;
  if (s < 60) return 'Just now';
  if (s < 3600) return Math.floor(s/60) + ' min ago';
  if (s < 86400) return Math.floor(s/3600) + ' hr ago';
  return Math.floor(s/86400) + ' days ago';
}

// ===== PROMO VALIDATION =====
async function applyPromo() {
  const code = document.getElementById('promoInput')?.value.trim().toUpperCase();
  const resultEl = document.getElementById('promoResult');
  if (!code || !resultEl) return;
  resultEl.style.display = 'block';
  resultEl.textContent = '⏳ Validating...';
  resultEl.className = 'promo-result';
  try {
    const subtotal = cart.reduce((s, c) => s + c.price * c.qty, 0);
    const res = await API.promos.validate(code, subtotal);
    if (res.valid) {
      promoDiscount = res.discountPercent; promoApplied = code;
      resultEl.className = 'promo-result success';
      resultEl.textContent = `✅ "${code}" applied — ${res.discountPercent}% off (−${res.discountAmount} EGP)`;
    } else {
      promoApplied = ''; promoDiscount = 0;
      resultEl.className = 'promo-result error';
      resultEl.textContent = '❌ Invalid or expired code';
    }
  } catch {
    const LOCAL = { 'SMART30':30,'FRIDAY20':20,'FREE15':15 };
    if (LOCAL[code]) {
      promoDiscount = LOCAL[code]; promoApplied = code;
      resultEl.className = 'promo-result success';
      resultEl.textContent = `✅ "${code}" applied — ${promoDiscount}% off`;
    } else {
      promoApplied=''; promoDiscount=0;
      resultEl.className = 'promo-result error';
      resultEl.textContent = '❌ Invalid or expired code';
    }
  }
}

// ===== ORDER PLACEMENT =====
async function finishOrder() {
  const eta = Math.floor(Math.random()*20) + 25;
  const etaEl = document.getElementById('etaDisplay');
  if (etaEl) {
    etaEl.textContent = eta + ' ' + (typeof Lang !== 'undefined' ? Lang.get('minuteUnit') : 'min');
    etaEl.dataset.etaVal = eta;
  }

  let placedOrderId = null;
  try {
    const userId = currentUser?.id || 1;
    const storeId = cart[0]?.storeId || (STORES[0]?.id || 1);
    const order = await API.orders.place({
      userId, storeId,
      address: ADDRESSES[selectedAddress]?.detail || 'Nile Street, Cairo',
      paymentMethod: ['cash','card','wallet'][selectedPayment] || 'cash',
      promoCode: promoApplied || null, notes: null,
      items: cart.map(c => ({ menuItemId: c.id, quantity: c.qty }))
    });
    placedOrderId = order?.id;
    if (order?.estimatedMinutes && etaEl) {
      const realEta = order.estimatedMinutes;
      etaEl.textContent = realEta + ' ' + (typeof Lang !== 'undefined' ? Lang.get('minuteUnit') : 'min');
      etaEl.dataset.etaVal = realEta;
      startEtaCountdown(etaEl, realEta, placedOrderId);
    }
    const store = STORES.find(s => s.id === storeId);
    if (store) setTimeout(() => openRatingModal({ ...store, orderId: placedOrderId }), 5000);
  } catch (e) {
    console.warn('Order API failed:', e.message);
    startEtaCountdown(etaEl, eta, null);
    const store = STORES.find(s => s.id === (cart[0]?.storeId || 1));
    if (store) setTimeout(() => openRatingModal(store), 5000);
  }
  cart = []; updateCartBadge();
  if (typeof saveCartToStorage === 'function') saveCartToStorage();
  document.getElementById('orderSuccess').style.display = 'flex';
  document.querySelectorAll('.track-step').forEach(s => s.classList.remove('active'));
  document.querySelectorAll('.track-step').forEach((s,i) => setTimeout(() => s.classList.add('active'), i*900));
  if (placedOrderId) pollOrderStatus(placedOrderId);
}

// ===== PROFILE MODAL =====
document.getElementById('profileBtn')?.addEventListener('click', openProfileModal);
document.getElementById('profileClose')?.addEventListener('click', () => document.getElementById('profileModal').style.display='none');

document.getElementById('profileModal')?.addEventListener('click', e => {
  if (e.target === document.getElementById('profileModal')) document.getElementById('profileModal').style.display='none';
});

async function openProfileModal() {
  const modal = document.getElementById('profileModal');
  modal.style.display = 'flex';
  const user = currentUser;
  document.getElementById('profileName').textContent = user?.name || 'Guest User';
  document.getElementById('profilePhone').textContent = user?.phone || 'Not signed in';

  // Load order history
  const histList = document.getElementById('orderHistList');
  const favGrid  = document.getElementById('favStoresGrid');

  try {
    const userId = user?.id || 1;
    const [orders, favs] = await Promise.all([
      API.orders.getByUser(userId),
      API.favorites.getByUser(userId).catch(() => [])
    ]);
    userFavorites = favs || [];

    // Stats
    const totalSpent = orders.filter(o=>o.status==='delivered').reduce((s,o)=>s+o.total,0);
    document.getElementById('statOrders').textContent = orders.length;
    document.getElementById('statSpent').textContent  = Math.round(totalSpent);
    document.getElementById('statFavs').textContent   = userFavorites.length;

    // Order history
    histList.innerHTML = orders.length === 0
      ? '<div style="text-align:center;padding:24px;color:var(--text3)">No orders yet</div>'
      : orders.slice(0,6).map(o => `
          <div class="order-hist-item">
            <div class="order-hist-left">
              <div class="order-hist-emoji">${o.store?.emoji||'📦'}</div>
              <div>
                <div class="order-hist-name">${o.store?.name||'Order'}</div>
                <div class="order-hist-meta">${o.orderNumber} • ${(o.items||[]).length} items</div>
              </div>
            </div>
            <div>
              <div class="order-hist-total">${Math.round(o.total)} EGP</div>
              <div class="order-hist-status ${o.status}">${o.status}</div>
            </div>
          </div>`).join('');

    // Favorites
    favGrid.innerHTML = userFavorites.length === 0
      ? '<div style="grid-column:1/-1;text-align:center;padding:16px;color:var(--text3)">No favorites yet</div>'
      : userFavorites.map(s => `
          <div class="fav-store-card" onclick="document.getElementById('profileModal').style.display='none'; openStore(${s.id})">
            <div class="fav-store-emoji">${s.emoji||'🍽️'}</div>
            <div class="fav-store-name">${s.name}</div>
          </div>`).join('');
  } catch {
    histList.innerHTML = '<div style="text-align:center;padding:24px;color:var(--text3)">Sign in to see history</div>';
    favGrid.innerHTML  = '<div style="text-align:center;padding:24px;color:var(--text3)">Sign in to see favorites</div>';
  }
}

// Profile menu actions
document.getElementById('pmLogout')?.addEventListener('click', () => {
  localStorage.removeItem('sdUser');
  localStorage.removeItem('sdUserData');
  localStorage.removeItem('sdOnboarded');
  currentUser = null;
  document.getElementById('profileModal').style.display = 'none';
  location.reload();
});
document.getElementById('pmLang')?.addEventListener('click', () => {
  const next = Lang.getCurrent() === 'ar' ? 'en' : 'ar';
  Lang.set(next);
  document.getElementById('profileModal').style.display = 'none';
  location.reload();
});
document.getElementById('pmNotif')?.addEventListener('click', () => {
  document.getElementById('profileModal').style.display = 'none';
  setTimeout(openNotifPanel, 200);
});
document.getElementById('pmHelp')?.addEventListener('click', () => showToast('💬 Support: smart-delivery@support.com'));

// ===== SEARCH OVERLAY =====
const searchInput = document.getElementById('searchInput');
const searchOverlay = document.getElementById('searchOverlay');
const searchInline  = document.getElementById('searchInline');

searchInput?.addEventListener('focus', () => {
  searchOverlay.style.display = 'block';
  setTimeout(() => searchInline?.focus(), 100);
});
document.getElementById('searchBack')?.addEventListener('click', () => {
  searchOverlay.style.display = 'none';
  if (searchInput) searchInput.value = '';
});
searchInline?.addEventListener('input', () => {
  const q = searchInline.value.trim().toLowerCase();
  renderSearchResults(q);
});

function renderSearchResults(q) {
  const body = document.getElementById('searchResultsBody');
  if (!q) {
    body.innerHTML = '<div class="search-empty"><div class="se-icon">🔍</div><p>Type to search stores & menu items</p></div>';
    return;
  }
  const storeHits = STORES.filter(s => s.name.toLowerCase().includes(q) || s.cuisine?.toLowerCase().includes(q));
  const itemHits  = [];
  STORES.forEach(s => s.menu?.forEach(m => {
    if (m.name.toLowerCase().includes(q) || m.desc?.toLowerCase().includes(q))
      itemHits.push({ ...m, storeName: s.name, storeEmoji: s.emoji, store: s });
  }));

  if (!storeHits.length && !itemHits.length) {
    body.innerHTML = `<div class="search-empty"><div class="se-icon">😕</div><p>No results for "<b>${q}</b>"</p></div>`;
    return;
  }

  let html = '';
  if (storeHits.length) {
    html += `<div class="search-result-section">Stores (${storeHits.length})</div>`;
    html += storeHits.map(s => `
      <div class="search-result-item" onclick="searchOverlay.style.display='none'; openStore(${s.id})">
        <div class="search-result-emoji">${s.emoji}</div>
        <div class="search-result-info"><div class="sr-name">${s.name}</div><div class="sr-sub">${s.cuisine} • ${s.time}</div></div>
        <span style="color:var(--success);font-size:12px;font-weight:700">${s.open?'Open':'Closed'}</span>
      </div>`).join('');
  }
  if (itemHits.length) {
    html += `<div class="search-result-section">Menu Items (${itemHits.length})</div>`;
    html += itemHits.slice(0,10).map(m => `
      <div class="search-result-item" onclick="searchOverlay.style.display='none'; openStore(m.store)">
        <div class="search-result-emoji">${m.emoji}</div>
        <div class="search-result-info"><div class="sr-name">${m.name}</div><div class="sr-sub">${m.storeName}</div></div>
        <span class="search-result-price">${m.price} EGP</span>
      </div>`).join('');
  }
  body.innerHTML = html;
}

// ===== FAVORITES TOGGLE on store cards =====
async function toggleFavorite(storeId, btn) {
  try {
    const userId = currentUser?.id || 1;
    const res = await API.favorites.toggle(userId, storeId);
    btn.textContent = res.added ? '❤️' : '🤍';
    btn.title = res.added ? 'Remove from favorites' : 'Add to favorites';
  } catch { btn.textContent = '❤️'; }
}

// ===== BOOTSTRAP =====
loadStoresFromAPI();
