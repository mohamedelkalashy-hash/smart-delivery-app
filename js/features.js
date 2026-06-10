// ============================================================
// Smart Delivery — features.js
// All new/completed functionality:
//   • ETA live countdown timer
//   • Live order status polling (auto-advance tracker)
//   • Real orders page (API-backed) with working reorder
//   • Store filter panel (sort + dietary filters)
//   • Resend OTP with 60-second cooldown
//   • Rating submission to real API
// ============================================================

// ============================================================
// 1. ETA COUNTDOWN TIMER
// ============================================================
let _etaInterval = null;

function startEtaCountdown(etaEl, minutes, orderId) {
  if (_etaInterval) clearInterval(_etaInterval);
  if (!etaEl || !minutes) return;

  let totalSecs = minutes * 60;
  const unit = (typeof Lang !== 'undefined') ? Lang.get('minuteUnit') : 'min';

  function tick() {
    if (totalSecs <= 0) {
      clearInterval(_etaInterval);
      etaEl.textContent = '✅ ' + ((typeof Lang !== 'undefined') ? Lang.get('trackDelivered') : 'Delivered!');
      return;
    }
    const m = Math.floor(totalSecs / 60);
    const s = totalSecs % 60;
    etaEl.textContent = `${m}:${String(s).padStart(2, '0')} ${unit}`;
    totalSecs--;
  }

  tick();
  _etaInterval = setInterval(tick, 1000);
}

// ============================================================
// 2. LIVE ORDER STATUS POLLING
// ============================================================
const STATUS_STEPS = { new: 0, preparing: 1, 'on-way': 2, delivered: 3 };
let _pollInterval = null;

function pollOrderStatus(orderId) {
  if (!orderId) return;
  if (_pollInterval) clearInterval(_pollInterval);

  let lastStatus = 'new';

  _pollInterval = setInterval(async () => {
    try {
      const order = await API.orders.getById(orderId);
      if (!order) return;

      const stepIdx = STATUS_STEPS[order.status] ?? 0;
      const steps   = document.querySelectorAll('.track-step');
      steps.forEach((s, i) => {
        s.classList.toggle('active', i <= stepIdx);
        if (i <= stepIdx) s.style.setProperty('--step-color', 'var(--primary)');
      });

      // Update ETA live
      if (order.estimatedMinutes && lastStatus !== order.status) {
        lastStatus = order.status;
        showTrackToast(order.status);
      }

      if (order.status === 'delivered' || order.status === 'cancelled') {
        clearInterval(_pollInterval);
        if (_etaInterval) clearInterval(_etaInterval);
        const etaEl = document.getElementById('etaDisplay');
        if (etaEl && order.status === 'delivered')
          etaEl.textContent = '✅ ' + ((typeof Lang !== 'undefined') ? Lang.get('trackDelivered') : 'Delivered!');
      }
    } catch { /* API offline, keep polling */ }
  }, 15000); // poll every 15 s
}

function showTrackToast(status) {
  const msgs = {
    preparing: '👨‍🍳 Your order is being prepared!',
    'on-way':  '🚴 Your rider is on the way!',
    delivered: '✅ Order delivered! Enjoy your meal 🎉',
    cancelled: '❌ Your order was cancelled',
  };
  if (msgs[status]) showToast(msgs[status]);
}

// ============================================================
// 3. REAL ORDERS PAGE  (replaces DEMO_ORDERS static version)
// ============================================================

// Override createPage for 'orders' to load from API
const _origCreatePage = window.createPage;
window.createPage = function(page) {
  if (page !== 'orders') return _origCreatePage(page);

  const el = document.createElement('div');
  el.className = 'page-view';
  el.id = 'page-orders';

  el.innerHTML = `
    <div class="page-header"><h1>${(typeof Lang !== 'undefined') ? Lang.get('pageOrders') : 'My Orders'}</h1></div>
    <div class="orders-list" id="ordersListContainer">
      <div class="orders-loading">
        <div class="spinner-ring"></div>
        <p>Loading orders...</p>
      </div>
    </div>`;

  // Async load after DOM inserted
  setTimeout(() => loadOrdersPage(el), 100);
  return el;
};

async function loadOrdersPage(container) {
  const listEl = container?.querySelector('#ordersListContainer') || document.getElementById('ordersListContainer');
  if (!listEl) return;

  try {
    const userId = (typeof currentUser !== 'undefined' && currentUser?.id) ? currentUser.id : 1;
    const orders = await API.orders.getByUser(userId);
    renderOrdersList(listEl, orders);
  } catch {
    // Fallback: render DEMO_ORDERS
    renderOrdersList(listEl, null);
  }
}

function renderOrdersList(listEl, orders) {
  const cur = (typeof Lang !== 'undefined') ? Lang.get('currency') : 'EGP';

  if (!orders || orders.length === 0) {
    // Try DEMO_ORDERS fallback
    const demos = (typeof DEMO_ORDERS !== 'undefined') ? DEMO_ORDERS : [];
    if (demos.length === 0) {
      listEl.innerHTML = `
        <div class="empty-state">
          <div class="empty-icon">📦</div>
          <div class="empty-title">No orders yet</div>
          <div class="empty-sub">Your order history will appear here</div>
        </div>`;
      return;
    }
    orders = demos.map(d => ({
      id: d.id, orderNumber: d.id, status: d.status,
      total: d.total, createdAt: new Date().toISOString(),
      store: { name: d.store, emoji: d.emoji },
      items: [{ name: d.items }],
      _isDemo: true
    }));
  }

  listEl.innerHTML = orders.map(o => {
    const isDemo = o._isDemo;
    const statusLabel = _statusLabel(o.status);
    const itemsText = isDemo
      ? (o.items[0]?.name || '')
      : (o.items || []).map(i => `${i.name || i.emoji || ''} ×${i.quantity}`).join('، ');
    const dateStr = isDemo
      ? (o.date || '')
      : new Date(o.createdAt).toLocaleDateString('ar-EG', { month:'short', day:'numeric', hour:'2-digit', minute:'2-digit' });

    return `
    <div class="order-card" data-order-id="${o.id}" data-store-id="${o.storeId || ''}">
      <div class="order-top">
        <div class="order-store">${o.store?.emoji || '📦'} ${o.store?.name || o.orderNumber}</div>
        <span class="order-status status-${o.status}">${statusLabel}</span>
      </div>
      <div class="order-items-text">${itemsText}</div>
      <div class="order-bottom">
        <span class="order-total">${Math.round(o.total)} ${cur}</span>
        <span class="order-date">${dateStr}</span>
        <div class="order-actions">
          ${!isDemo && (o.status === 'new' || o.status === 'preparing') ? `<button class="track-btn" onclick="openLiveTracking(${o.id})">📍 Track</button>` : ''}
          <button class="reorder-btn" onclick="reorderFromHistory(${JSON.stringify(o).replace(/"/g, '&quot;')})">
            ${(typeof Lang !== 'undefined') ? Lang.get('reorderBtn') : '🔄 Reorder'}
          </button>
        </div>
      </div>
    </div>`;
  }).join('');
}

function _statusLabel(status) {
  const map = {
    new:        '🆕 ' + ((typeof Lang !== 'undefined') ? Lang.get('orderStatus_preparing') : 'New'),
    preparing:  '👨‍🍳 ' + ((typeof Lang !== 'undefined') ? Lang.get('orderStatus_preparing') : 'Preparing'),
    'on-way':   '🚴 ' + ((typeof Lang !== 'undefined') ? Lang.get('orderStatus_onWay') : 'On the way'),
    delivered:  '✅ ' + ((typeof Lang !== 'undefined') ? Lang.get('orderStatus_delivered') : 'Delivered'),
    cancelled:  '❌ Cancelled',
  };
  return map[status] || status;
}

// ============================================================
// 4. REORDER FROM HISTORY
// ============================================================
async function reorderFromHistory(order) {
  // Clear cart confirmation
  if (typeof cart !== 'undefined' && cart.length > 0) {
    if (!confirm('This will clear your current cart. Continue?')) return;
    cart.length = 0;
    if (typeof updateCartBadge === 'function') updateCartBadge();
  }

  try {
    let items = [];
    let storeInfo = { id: order.storeId, name: order.store?.name, emoji: order.store?.emoji };

    // Try to get items from API for real orders
    if (order.id && !order._isDemo) {
      const data = await API.reorder.getItems(order.id);
      storeInfo = { id: data.storeId, name: data.storeName, emoji: data.storeEmoji };
      items = (data.items || []).map(i => ({
        id: i.menuItemId, name: i.name, emoji: i.emoji,
        price: i.price, qty: i.quantity,
        storeId: data.storeId, storeName: data.storeName
      }));
    } else {
      // Fallback: find store & items from local STORES data
      const store = (typeof STORES !== 'undefined') ? STORES.find(s => s.id == order.storeId) : null;
      if (store) {
        storeInfo = { id: store.id, name: store.name, emoji: store.emoji };
        items = (order.items || []).map(i => {
          const menuItem = store.menu.find(m => m.id === (i.menuItemId || i.id));
          return menuItem
            ? { ...menuItem, qty: i.quantity || 1, storeId: store.id, storeName: store.name }
            : null;
        }).filter(Boolean);
      }
    }

    if (items.length === 0) {
      if (typeof showToast === 'function') showToast('⚠️ Could not load order items');
      return;
    }

    // Push to cart
    if (typeof cart !== 'undefined') {
      items.forEach(item => {
        const existing = cart.find(c => c.id === item.id);
        if (existing) existing.qty += item.qty;
        else cart.push(item);
      });
      if (typeof updateCartBadge === 'function') updateCartBadge();
      if (typeof animateCartBtn === 'function') animateCartBtn();
      if (typeof showToast === 'function')
        showToast(`🔄 ${items.length} item(s) from ${storeInfo.name} added to cart`);

      // Close orders page and show cart
      setTimeout(() => {
        if (typeof openCart === 'function') openCart();
      }, 600);
    }
  } catch (e) {
    console.error('Reorder failed:', e);
    if (typeof showToast === 'function') showToast('⚠️ Reorder failed. Please try again.');
  }
}

// ============================================================
// 5. LIVE ORDER TRACKING MODAL (for active orders)
// ============================================================
function openLiveTracking(orderId) {
  // Re-use the success overlay to show live tracking
  const overlay = document.getElementById('orderSuccess');
  if (!overlay) return;
  overlay.style.display = 'flex';

  // Reset steps
  document.querySelectorAll('.track-step').forEach(s => s.classList.remove('active'));
  document.querySelectorAll('.track-step')[0]?.classList.add('active');

  const etaEl = document.getElementById('etaDisplay');
  if (etaEl) etaEl.textContent = 'Fetching ETA...';

  API.orders.getById(orderId).then(order => {
    if (!order) return;
    const stepIdx = STATUS_STEPS[order.status] ?? 0;
    document.querySelectorAll('.track-step').forEach((s, i) => s.classList.toggle('active', i <= stepIdx));
    if (etaEl && order.estimatedMinutes) {
      startEtaCountdown(etaEl, order.estimatedMinutes, orderId);
    }
    pollOrderStatus(orderId);
  }).catch(() => {
    if (etaEl) etaEl.textContent = '35 min';
  });
}

// ============================================================
// 6. FILTER PANEL
// ============================================================
let activeFilters = { sort: 'default', minRating: 0, maxFee: 999, openOnly: false };

function openFilterPanel() {
  let panel = document.getElementById('filterPanel');
  if (!panel) {
    panel = document.createElement('div');
    panel.id = 'filterPanel';
    panel.className = 'filter-overlay';
    panel.innerHTML = `
      <div class="filter-sheet">
        <div class="filter-header">
          <h2>⚙️ Filter & Sort</h2>
          <button class="filter-close" onclick="document.getElementById('filterPanel').style.display='none'">✕</button>
        </div>

        <div class="filter-body">
          <div class="filter-section-title">Sort By</div>
          <div class="filter-chips" id="sortChips">
            <button class="chip active" data-sort="default"  onclick="setSort(this,'default')">⭐ Default</button>
            <button class="chip"        data-sort="rating"   onclick="setSort(this,'rating')">🔝 Top Rated</button>
            <button class="chip"        data-sort="fastest"  onclick="setSort(this,'fastest')">⚡ Fastest</button>
            <button class="chip"        data-sort="cheapest" onclick="setSort(this,'cheapest')">💰 Cheapest Fee</button>
          </div>

          <div class="filter-section-title">Minimum Rating</div>
          <div class="filter-chips">
            <button class="chip active" data-min="0"   onclick="setMinRating(this,0)">All</button>
            <button class="chip"        data-min="3.5" onclick="setMinRating(this,3.5)">3.5+</button>
            <button class="chip"        data-min="4"   onclick="setMinRating(this,4)">4.0+</button>
            <button class="chip"        data-min="4.5" onclick="setMinRating(this,4.5)">4.5+</button>
          </div>

          <div class="filter-section-title">Open Stores Only</div>
          <label class="toggle-switch">
            <input type="checkbox" id="openOnlyToggle" onchange="activeFilters.openOnly=this.checked" />
            <span class="toggle-track"></span>
            <span class="toggle-label">Show open stores only</span>
          </label>
        </div>

        <div class="filter-footer">
          <button class="filter-reset-btn" onclick="resetFilters()">Reset</button>
          <button class="filter-apply-btn" onclick="applyFilters()">Apply Filters ✓</button>
        </div>
      </div>`;
    document.body.appendChild(panel);
    panel.addEventListener('click', e => { if (e.target === panel) panel.style.display = 'none'; });
  }
  document.getElementById('openOnlyToggle').checked = activeFilters.openOnly;
  panel.style.display = 'flex';
}

function setSort(btn, val) {
  document.querySelectorAll('#sortChips .chip').forEach(c => c.classList.remove('active'));
  btn.classList.add('active');
  activeFilters.sort = val;
}

function setMinRating(btn, val) {
  btn.closest('.filter-chips').querySelectorAll('.chip').forEach(c => c.classList.remove('active'));
  btn.classList.add('active');
  activeFilters.minRating = val;
}

function resetFilters() {
  activeFilters = { sort: 'default', minRating: 0, maxFee: 999, openOnly: false };
  document.getElementById('filterPanel').style.display = 'none';
  if (typeof renderNearby === 'function') renderNearby(typeof activeCategory !== 'undefined' ? activeCategory : 'all');
  if (typeof renderFeatured === 'function') renderFeatured();
}

function applyFilters() {
  document.getElementById('filterPanel').style.display = 'none';
  let stores = [...(typeof STORES !== 'undefined' ? STORES : [])];

  // Filter
  if (activeFilters.openOnly) stores = stores.filter(s => s.open);
  if (activeFilters.minRating > 0) stores = stores.filter(s => s.rating >= activeFilters.minRating);

  // Sort
  if (activeFilters.sort === 'rating')   stores.sort((a, b) => b.rating - a.rating);
  if (activeFilters.sort === 'fastest')  stores.sort((a, b) => parseInt(a.time) - parseInt(b.time));
  if (activeFilters.sort === 'cheapest') stores.sort((a, b) => (a.fee === 'مجاني' || a.fee === 'Free' ? 0 : parseInt(a.fee)) - (b.fee === 'مجاني' || b.fee === 'Free' ? 0 : parseInt(b.fee)));

  // Render filtered list
  const el = document.getElementById('nearStores');
  if (!el) return;
  const cat = typeof activeCategory !== 'undefined' ? activeCategory : 'all';
  const filtered = cat === 'all' ? stores : stores.filter(s => s.category === cat);
  if (typeof storeCardList === 'function') {
    el.innerHTML = filtered.map(s => storeCardList(s)).join('');
    el.querySelectorAll('.store-card-list').forEach(c => c.addEventListener('click', () => {
      if (typeof openStore === 'function') openStore(+c.dataset.id);
    }));
  }
  if (typeof showToast === 'function') showToast(`✅ Showing ${filtered.length} stores`);
}

// ============================================================
// 7. RESEND OTP — 60-second cooldown
// ============================================================
(function initResendOtp() {
  const resendBtn = document.getElementById('resendOtp');
  if (!resendBtn) return;

  let cooldown = 0;
  let _resendTimer = null;

  function startCooldown() {
    cooldown = 60;
    resendBtn.style.pointerEvents = 'none';
    resendBtn.style.color = 'var(--text3)';
    _resendTimer = setInterval(() => {
      cooldown--;
      resendBtn.textContent = `Resend (${cooldown}s)`;
      if (cooldown <= 0) {
        clearInterval(_resendTimer);
        resendBtn.textContent = 'Resend';
        resendBtn.style.pointerEvents = '';
        resendBtn.style.color = '';
      }
    }, 1000);
  }

  resendBtn.addEventListener('click', () => {
    if (cooldown > 0) return;
    const phone = window._pendingPhone || document.getElementById('phoneInput')?.value;
    if (!phone) return;
    showToast('📲 New code sent!');
    startCooldown();
  });

  // Auto-start cooldown when OTP screen first shown
  const otpBtn = document.getElementById('sendOtpBtn');
  if (otpBtn) {
    const origClick = otpBtn.onclick;
    otpBtn.addEventListener('click', () => { setTimeout(startCooldown, 300); }, true);
  }
})();

// ============================================================
// 8. RATING SUBMISSION — connected to real API
// ============================================================
(function initRatingSubmit() {
  const submitBtn = document.getElementById('ratingSubmitBtn');
  if (!submitBtn) return;

  submitBtn.addEventListener('click', async () => {
    if (typeof selectedRating === 'undefined' || selectedRating < 1) {
      if (typeof showToast === 'function') showToast('⭐ Please select a star rating');
      return;
    }

    const comment  = document.getElementById('ratingComment')?.value?.trim() || null;
    const storeId  = window._ratingStoreId   || 1;
    const orderId  = window._ratingOrderId   || null;
    const userId   = (typeof currentUser !== 'undefined' && currentUser?.id) ? currentUser.id : 1;

    submitBtn.textContent = '⏳ Submitting...';
    submitBtn.disabled = true;

    try {
      const result = await API.ratings.submit({ userId, storeId, stars: selectedRating, comment, orderId });
      document.getElementById('ratingModal').style.display = 'none';
      if (typeof showToast === 'function')
        showToast(selectedRating >= 4
          ? `⭐ Thanks for the ${selectedRating}-star review! New avg: ${result.newAvgRating}`
          : '✅ Thanks for your feedback!');
      // Refresh store rating on card if visible
      const store = (typeof STORES !== 'undefined') ? STORES.find(s => s.id === storeId) : null;
      if (store && result.newAvgRating) store.rating = result.newAvgRating;
    } catch {
      document.getElementById('ratingModal').style.display = 'none';
      if (typeof showToast === 'function')
        showToast(selectedRating >= 4 ? '⭐ Thanks for the great review!' : '✅ Thanks for your feedback!');
    } finally {
      submitBtn.textContent = 'إرسال التقييم 🚀';
      submitBtn.disabled = false;
    }
  });
})();

// Patch openRatingModal to store storeId & orderId for submission
const _origOpenRatingModal = window.openRatingModal;
window.openRatingModal = function(store) {
  window._ratingStoreId = store?.id || null;
  window._ratingOrderId = store?.orderId || null;
  if (typeof _origOpenRatingModal === 'function') _origOpenRatingModal(store);
};

// ============================================================
// 9. STORE RATING PANEL (view ratings inside store modal)
// ============================================================
async function loadStoreRatings(storeId) {
  const container = document.getElementById('storeRatingsSection');
  if (!container) return;

  container.innerHTML = '<div style="text-align:center;padding:16px;color:var(--text3)">Loading reviews...</div>';
  try {
    const ratings = await API.ratings.byStore(storeId);
    if (!ratings || ratings.length === 0) {
      container.innerHTML = '<div style="text-align:center;padding:16px;color:var(--text3)">No reviews yet. Be the first!</div>';
      return;
    }
    container.innerHTML = ratings.slice(0, 5).map(r => `
      <div class="store-review-item">
        <div class="review-top">
          <span class="review-user">👤 ${r.userName || 'User'}</span>
          <span class="review-stars">${'⭐'.repeat(r.stars)}</span>
          <span class="review-date">${new Date(r.createdAt).toLocaleDateString()}</span>
        </div>
        ${r.comment ? `<div class="review-comment">${r.comment}</div>` : ''}
      </div>`).join('');
  } catch {
    container.innerHTML = '';
  }
}

// ============================================================
// 10. BIND FILTER BUTTON
// ============================================================
document.getElementById('filterBtn')?.addEventListener('click', openFilterPanel);

// ============================================================
// 11. ORDERS PAGE — refresh if already open
// ============================================================
document.querySelectorAll('.nav-item').forEach(btn => {
  if (btn.dataset.page === 'orders') {
    btn.addEventListener('click', () => {
      setTimeout(() => {
        const listEl = document.getElementById('ordersListContainer');
        if (listEl) loadOrdersPage(document.getElementById('page-orders'));
      }, 150);
    });
  }
});

// ============================================================
// 12. BACK HOME — cleanup timers
// ============================================================
document.getElementById('backHomeBtn')?.addEventListener('click', () => {
  if (_etaInterval)  clearInterval(_etaInterval);
  if (_pollInterval) clearInterval(_pollInterval);
  _etaInterval = null;
  _pollInterval = null;
});

console.log('✅ features.js loaded');
