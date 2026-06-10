// ============================================================
// sync.js — Full real-data synchronisation layer
// Replaces ALL static/demo data with live API calls.
// Persists: stores, favorites, notifications, profile, promos
// ============================================================

// ─── current logged-in user (populated after auth) ──────────
window.currentUser = null;

// ============================================================
// 1. AUTH — persist user from login/OTP to DB
// ============================================================

// Extend guestBtn to create real guest user via API
(function patchAuth() {
  const guestBtn = document.getElementById('guestBtn');
  if (guestBtn) {
    const origClick = guestBtn.onclick;
    guestBtn.onclick = null;
    guestBtn.addEventListener('click', async (e) => {
      e.stopImmediatePropagation();
      guestBtn.disabled = true;
      guestBtn.textContent = '⏳ Connecting...';
      try {
        const res = await API.auth.guest();
        window.currentUser = res;
        localStorage.setItem('sdUser',    JSON.stringify(res));
        localStorage.setItem('sdUserId',  res.id);
      } catch {
        window.currentUser = { id: 1, name: 'Guest', isGuest: true };
        localStorage.setItem('sdUser',   JSON.stringify(window.currentUser));
        localStorage.setItem('sdUserId', '1');
      }
      guestBtn.textContent = '👤 Continue as Guest';
      guestBtn.disabled = false;
      document.getElementById('loginScreen').style.display = 'none';
      launchApp();
    });
  }

  // Patch OTP verify to create real user
  const verifyBtn = document.getElementById('verifyOtpBtn');
  if (verifyBtn) {
    verifyBtn.addEventListener('click', async () => {
      const code  = [...document.querySelectorAll('.otp-box')].map(b => b.value).join('');
      if (code.length < 4) return;
      const phone = document.getElementById('phoneInput')?.value?.trim() || '';
      verifyBtn.disabled = true; verifyBtn.textContent = '⏳ Verifying...';
      try {
        const res = await API.auth.login(phone, null);
        window.currentUser = res;
        localStorage.setItem('sdUser',   JSON.stringify(res));
        localStorage.setItem('sdUserId', res.id);
      } catch {
        const saved = { id: Date.now() % 1000 + 10, name: 'User', phone, isGuest: false };
        window.currentUser = saved;
        localStorage.setItem('sdUser',   JSON.stringify(saved));
        localStorage.setItem('sdUserId', saved.id);
      }
      verifyBtn.textContent = 'Verify Code ✓';
      verifyBtn.disabled = false;
    }, true); // capture — runs before app.js handler
  }

  // Restore session on reload
  const saved = localStorage.getItem('sdUser');
  if (saved) {
    try { window.currentUser = JSON.parse(saved); } catch {}
  }
})();

// ─── Helper: get current user id ────────────────────────────
function _uid() {
  return window.currentUser?.id || +localStorage.getItem('sdUserId') || 1;
}

// ============================================================
// 2. STORES — load from API, replace STORES array
// ============================================================
async function syncStores() {
  try {
    const apiStores = await API.stores.getAll();
    if (!apiStores || !apiStores.length) return;

    // Clear and repopulate the global STORES array (defined in data.js)
    if (typeof STORES !== 'undefined') {
      STORES.length = 0;
      apiStores.forEach(s => STORES.push({
        id:       s.id,
        name:     s.name,
        emoji:    s.emoji,
        category: s.category,
        cuisine:  s.cuisine,
        rating:   s.rating,
        time:     s.deliveryTime,
        fee:      s.deliveryFee,
        open:     s.isOpen,
        discount: s.discount,
        featured: s.isFeatured,
        menu:     (s.menuItems || []).map(m => ({
          id:    m.id,
          name:  m.name,
          desc:  m.description,
          price: m.price,
          emoji: m.emoji,
          cat:   m.category
        }))
      }));
    }

    // Re-render home screen if already visible
    if (typeof renderFeatured === 'function') renderFeatured();
    if (typeof renderNearby  === 'function') renderNearby(typeof activeCategory !== 'undefined' ? activeCategory : 'all');
  } catch (e) {
    console.warn('syncStores failed, using local data:', e.message);
  }
}

// ============================================================
// 3. FAVORITES — load from API, persist on toggle
// ============================================================
async function syncFavorites() {
  try {
    const uid = _uid();
    if (!uid) return;
    const data = await API.favorites.getByUser(uid);
    if (!Array.isArray(data)) return;

    // Populate the in-memory Set used by app.js
    // favorites returns array of store objects OR store IDs
    if (typeof favorites !== 'undefined') {
      favorites.clear();
      data.forEach(item => {
        // API returns store objects: { id, name, ... }
        const id = (typeof item === 'object') ? item.id : item;
        if (id) favorites.add(+id);
      });
    }

    // Re-render to show heart state
    if (typeof renderFeatured === 'function') renderFeatured();
  } catch (e) {
    console.warn('syncFavorites failed:', e.message);
  }
}

// Patch toggleFav to also persist to API
(function patchToggleFav() {
  const origToggleFav = window.toggleFav;
  window.toggleFav = async function(id, btn) {
    // Call original to update UI immediately
    if (typeof origToggleFav === 'function') origToggleFav(id, btn);
    // Persist to API
    try {
      const uid = _uid();
      await API.favorites.toggle(uid, id);
    } catch { /* offline — UI already updated */ }
  };
})();

// ============================================================
// 4. NOTIFICATIONS — load from API, mark-read persisted
// ============================================================
async function syncNotifications() {
  try {
    const uid = _uid();
    const data = await API.notifications.getByUser(uid);
    if (!data || !data.length) return;

    // Replace static array
    if (typeof NOTIFICATIONS !== 'undefined') {
      NOTIFICATIONS.length = 0;
      data.forEach(n => NOTIFICATIONS.push({
        _id:   n.id,
        icon:  n.icon || '🔔',
        title: n.title,
        body:  n.body,
        time:  _ago(n.createdAt),
        unread:!n.isRead
      }));
    }

    // Update badge
    const unread = data.filter(n => !n.isRead).length;
    const badge  = document.getElementById('notifBadge');
    if (badge) {
      badge.textContent = unread;
      badge.style.display = unread > 0 ? 'flex' : 'none';
    }
  } catch (e) {
    console.warn('syncNotifications failed:', e.message);
  }
}

// Patch markNotifRead to persist to API
(function patchMarkRead() {
  const origMark = window.markNotifRead;
  window.markNotifRead = async function(i) {
    if (typeof origMark === 'function') origMark(i);
    const notif = (typeof NOTIFICATIONS !== 'undefined') ? NOTIFICATIONS[i] : null;
    if (notif?._id) {
      try { await API.notifications.markRead(notif._id); } catch {}
    }
  };
})();

// ============================================================
// 5. PROFILE PAGE — real data from API
// ============================================================
async function loadProfilePage() {
  const uid = _uid();
  const el  = document.getElementById('page-profile');
  const cur = (typeof Lang !== 'undefined') ? Lang.get('currency') : 'EGP';

  try {
    const stats = await API.users.stats(uid);

    // ── Update profile modal elements (api-hooks.js layout) ──
    const modalName  = document.getElementById('profileName');
    const modalPhone = document.getElementById('profilePhone');
    if (modalName)  modalName.textContent  = stats.name  || (stats.isGuest ? 'Guest User' : 'User');
    if (modalPhone) modalPhone.textContent = stats.phone || (stats.isGuest ? 'Browsing as Guest' : '');
    const statOrders = document.getElementById('statOrders');
    const statSpent  = document.getElementById('statSpent');
    const statFavs   = document.getElementById('statFavs');
    if (statOrders) statOrders.textContent = stats.totalOrders;
    if (statSpent)  statSpent.textContent  = Math.round(stats.totalSpent);
    if (statFavs)   statFavs.textContent   = stats.favCount;

    // ── Update bottom-nav page-profile view ──
    if (!el) return;

    const nameEl  = el.querySelector('.profile-name, .profile-hero .profile-name');
    const phoneEl = el.querySelector('.profile-phone');
    if (nameEl)  nameEl.textContent  = stats.name  || (stats.isGuest ? 'Guest User' : 'User');
    if (phoneEl) phoneEl.textContent = stats.phone || (stats.isGuest ? 'Browsing as Guest' : '');

    // Inject / update stats grid
    const insertTarget = el.querySelector('.profile-menu') || el.firstElementChild;
    let sg = el.querySelector('.profile-stats-grid');
    if (!sg) {
      sg = document.createElement('div');
      sg.className = 'profile-stats-grid';
      insertTarget?.before(sg);
    }
    sg.innerHTML = `
      <div class="ps-card"><div class="ps-val">${stats.totalOrders}</div><div class="ps-lbl">Orders</div></div>
      <div class="ps-card"><div class="ps-val">${Math.round(stats.totalSpent)}</div><div class="ps-lbl">${cur} Spent</div></div>
      <div class="ps-card"><div class="ps-val">${stats.favCount}</div><div class="ps-lbl">Favourites</div></div>
      <div class="ps-card"><div class="ps-val">${stats.ratingCount}</div><div class="ps-lbl">Reviews</div></div>`;

    // Member since badge
    let ms = el.querySelector('.member-since');
    if (!ms) { ms = document.createElement('div'); ms.className = 'member-since'; sg.after(ms); }
    ms.textContent = `🗓️ Member since ${stats.memberSince}`;

    // Edit name button
    const menu = el.querySelector('.profile-menu');
    if (menu && !menu.querySelector('.edit-name-item')) {
      const editItem = document.createElement('div');
      editItem.className = 'profile-menu-item edit-name-item';
      editItem.innerHTML = `<span class="menu-item-icon">✏️</span><div><div class="menu-item-label">Edit Name</div><div style="font-size:11px;color:var(--text3)">${stats.name || 'Tap to set your name'}</div></div><span class="menu-item-arrow">‹</span>`;
      editItem.onclick = () => openEditNameModal(stats.name, uid);
      menu.prepend(editItem);
    }
  } catch (e) {
    console.warn('loadProfilePage stats failed:', e.message);
  }
}

// ─── Edit Name Modal ────────────────────────────────────────
function openEditNameModal(currentName, uid) {
  let overlay = document.getElementById('editNameOverlay');
  if (!overlay) {
    overlay = document.createElement('div');
    overlay.id = 'editNameOverlay';
    overlay.style.cssText = 'position:fixed;inset:0;z-index:999;background:rgba(0,0,0,0.7);display:flex;align-items:center;justify-content:center;padding:20px;';
    overlay.innerHTML = `
      <div style="background:var(--bg2);border-radius:20px;padding:28px 24px;width:100%;max-width:380px;">
        <h3 style="font-size:17px;font-weight:800;margin-bottom:16px">✏️ Edit Your Name</h3>
        <input id="editNameInput" style="width:100%;padding:12px 16px;border-radius:12px;border:1.5px solid var(--border);background:var(--card);color:var(--text);font-size:15px;font-family:inherit;box-sizing:border-box;" placeholder="Your full name" value="${currentName || ''}"/>
        <div style="display:flex;gap:10px;margin-top:16px;">
          <button onclick="document.getElementById('editNameOverlay').remove()" style="flex:1;padding:12px;border:1.5px solid var(--border);border-radius:12px;background:var(--card);color:var(--text2);font-size:14px;font-weight:700;cursor:pointer;font-family:inherit;">Cancel</button>
          <button id="saveNameBtn" style="flex:2;padding:12px;background:linear-gradient(135deg,var(--primary),var(--secondary));border:none;border-radius:12px;color:#fff;font-size:14px;font-weight:700;cursor:pointer;font-family:inherit;">Save Name ✓</button>
        </div>
      </div>`;
    document.body.appendChild(overlay);
    overlay.addEventListener('click', e => { if (e.target === overlay) overlay.remove(); });
    document.getElementById('saveNameBtn').onclick = async () => {
      const name = document.getElementById('editNameInput').value.trim();
      if (!name) return;
      try {
        await API.users.updateProfile(uid, { name });
        if (window.currentUser) window.currentUser.name = name;
        const saved = localStorage.getItem('sdUser');
        if (saved) { try { const u = JSON.parse(saved); u.name = name; localStorage.setItem('sdUser', JSON.stringify(u)); } catch {} }
        overlay.remove();
        if (typeof showToast === 'function') showToast('✅ Name updated!');
        loadProfilePage(); // Refresh
      } catch {
        if (typeof showToast === 'function') showToast('⚠️ Could not save. Try again.');
      }
    };
  } else {
    overlay.style.display = 'flex';
  }
}

// ============================================================
// 6. PROMO CODES — validate via API (replaces hardcoded list)
// ============================================================
(function patchPromoValidation() {
  const origApplyPromo = window.applyPromo;
  window.applyPromo = async function() {
    const input    = document.getElementById('promoInput');
    const resultEl = document.getElementById('promoResult');
    if (!input || !resultEl) return;
    const code = input.value.trim().toUpperCase();
    if (!code) return;

    resultEl.style.display = 'block';
    resultEl.textContent = '⏳ Checking...';
    resultEl.className = 'promo-result';

    // Calculate current cart subtotal
    const subtotal = (typeof cart !== 'undefined')
      ? cart.reduce((s, c) => s + c.price * c.qty, 0)
      : 0;

    try {
      const res = await API.promos.validate(code, subtotal);
      if (res?.valid) {
        window.promoDiscount = res.discountPercent;
        window.promoApplied  = code;
        resultEl.className = 'promo-result success';
        resultEl.textContent = `✅ "${code}" applied — ${res.discountPercent}% off (saves ${Math.round(res.discountAmount)} EGP)`;
      } else {
        window.promoDiscount = 0;
        window.promoApplied  = '';
        resultEl.className = 'promo-result error';
        resultEl.textContent = '❌ ' + (res?.message || 'Invalid or expired code');
      }
    } catch {
      // Fallback to local list
      const LOCAL = { 'SMART30': 30, 'FRIDAY20': 20, 'FREE15': 15 };
      if (LOCAL[code]) {
        window.promoDiscount = LOCAL[code];
        window.promoApplied  = code;
        resultEl.className = 'promo-result success';
        resultEl.textContent = `✅ "${code}" applied — ${LOCAL[code]}% off`;
      } else {
        window.promoDiscount = 0;
        window.promoApplied  = '';
        resultEl.className = 'promo-result error';
        resultEl.textContent = '❌ Invalid or expired code';
      }
    }
  };
})();

// ============================================================
// 7. ADDRESS — persist to localStorage (user-specific)
// ============================================================
function loadSavedAddresses() {
  const uid = _uid();
  try {
    const saved = JSON.parse(localStorage.getItem(`sdAddresses_${uid}`) || 'null');
    if (saved && Array.isArray(saved) && saved.length) {
      if (typeof ADDRESSES !== 'undefined') {
        ADDRESSES.length = 0;
        saved.forEach(a => ADDRESSES.push(a));
      }
    }
  } catch {}
}

function saveAddress(address) {
  const uid = _uid();
  if (typeof ADDRESSES !== 'undefined') {
    ADDRESSES.push(address);
    localStorage.setItem(`sdAddresses_${uid}`, JSON.stringify(ADDRESSES));
  }
}

// Patch "New Address" option in checkout to actually save
(function patchAddressAdd() {
  const origSelectAddress = window.selectAddress;
  window.selectAddress = function(i) {
    if (typeof origSelectAddress === 'function') origSelectAddress(i);
    if (typeof ADDRESSES !== 'undefined' && ADDRESSES[i]?.label === 'New Address') {
      const addr = prompt('Enter your new address:');
      if (addr?.trim()) {
        const newAddr = { icon: '📍', label: addr.trim().split(',')[0] || 'New', detail: addr.trim() };
        saveAddress(newAddr);
        if (typeof renderCheckoutStep === 'function') renderCheckoutStep();
      }
    }
  };
})();

// ============================================================
// 8. HOOK — profile nav click → reload real data
// ============================================================
document.querySelectorAll('.nav-item').forEach(btn => {
  if (btn.dataset.page === 'profile') {
    btn.addEventListener('click', () => setTimeout(loadProfilePage, 200));
  }
});

// ============================================================
// 9. HELPERS
// ============================================================
function _ago(d) {
  if (!d) return '';
  const s = (Date.now() - new Date(d)) / 1000;
  if (s < 60)    return 'Just now';
  if (s < 3600)  return Math.floor(s/60) + ' min ago';
  if (s < 86400) return Math.floor(s/3600) + ' hr ago';
  return Math.floor(s/86400) + ' days ago';
}

// ============================================================
// 10. BOOT SEQUENCE — run after splash hides
// ============================================================
(function bootSync() {
  // Wait for app to be visible
  const observer = new MutationObserver(() => {
    const app = document.getElementById('app');
    if (app && app.style.display !== 'none' && app.style.display !== '') {
      observer.disconnect();
      runSync();
    }
  });
  observer.observe(document.getElementById('app') || document.body, { attributes: true, attributeFilter: ['style'] });

  // Also run after 3s as fallback
  setTimeout(runSync, 3000);
  let _synced = false;

  async function runSync() {
    if (_synced) return;
    _synced = true;
    loadSavedAddresses();
    await syncStores();          // Load real stores → re-render
    await syncFavorites();       // Load user's favourites
    await syncNotifications();   // Load notifications + badge
  }
})();

console.log('✅ sync.js loaded — live data enabled');
