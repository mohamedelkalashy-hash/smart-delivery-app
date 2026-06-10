// ============================================================
// Smart Delivery — API Client
// Base URL is configured via /js/config.js (see that file).
// Local dev: http://localhost:5000
// Production: set window.__API_BASE in config.js
// ============================================================

const API_BASE = window.__API_BASE || 'http://localhost:5000';

const API = {

  // ===== INTERNAL HELPER =====
  async _fetch(path, opts = {}) {
    try {
      const res = await fetch(API_BASE + path, {
        headers: { 'Content-Type': 'application/json', ...opts.headers },
        ...opts,
        body: opts.body ? JSON.stringify(opts.body) : undefined,
      });
      if (!res.ok) {
        const err = await res.json().catch(() => ({ error: res.statusText }));
        throw new Error(err.error || `HTTP ${res.status}`);
      }
      return res.status === 204 ? null : res.json();
    } catch (e) {
      console.error('[API Error]', path, e.message);
      throw e;
    }
  },

  // ============================================================
  // STORES
  // ============================================================
  stores: {
    getAll:    (category) => API._fetch(`/api/stores${category ? `?category=${category}` : ''}`),
    getFeatured: ()       => API._fetch('/api/stores/featured'),
    getById:   (id)       => API._fetch(`/api/stores/${id}`),
    create:    (data)     => API._fetch('/api/stores',      { method:'POST', body:data }),
    update:    (id, data) => API._fetch(`/api/stores/${id}`,{ method:'PUT',  body:data }),
    toggle:    (id)       => API._fetch(`/api/stores/${id}/toggle`, { method:'POST' }),
    delete:    (id)       => API._fetch(`/api/stores/${id}`,{ method:'DELETE' }),
  },

  // ============================================================
  // MENU ITEMS
  // ============================================================
  menu: {
    getByStore: (storeId) => API._fetch(`/api/stores/${storeId}/menu`),
    create:    (data)     => API._fetch('/api/menu',       { method:'POST', body:data }),
    update:    (id, data) => API._fetch(`/api/menu/${id}`, { method:'PUT',  body:data }),
    toggle:    (id)       => API._fetch(`/api/menu/${id}/toggle`, { method:'PATCH' }),
    delete:    (id)       => API._fetch(`/api/menu/${id}`, { method:'DELETE' }),
  },

  // ============================================================
  // AUTH
  // ============================================================
  auth: {
    login:     (phone, name) => API._fetch('/api/auth/login',      { method:'POST', body:{ phone, name } }),
    guest:     ()            => API._fetch('/api/auth/guest',      { method:'POST' }),
    verifyOtp: (phone, otp)  => API._fetch('/api/auth/verify-otp?phone=' + phone + '&otp=' + otp, { method:'POST' }),
  },

  // ============================================================
  // ORDERS
  // ============================================================
  orders: {
    getAll:    (status)   => API._fetch(`/api/orders${status ? `?status=${status}` : ''}`),
    getByUser: (userId)   => API._fetch(`/api/orders/user/${userId}`),
    getById:   (id)       => API._fetch(`/api/orders/${id}`),
    place:     (data)     => API._fetch('/api/orders',             { method:'POST',  body:data }),
    updateStatus:(id,st,driverId)=> API._fetch(`/api/orders/${id}/status`, { method:'POST', body:{ status:st, driverId } }),
  },

  // ============================================================
  // USERS
  // ============================================================
  users: {
    getAll:        ()          => API._fetch('/api/users'),
    stats:         (id)        => API._fetch(`/api/users/${id}/stats`),
    updateProfile: (id, data)  => API._fetch(`/api/users/${id}`, { method:'PATCH', body:data }),
  },

  // ============================================================
  // DRIVERS
  // ============================================================
  drivers: {
    getAll:     ()          => API._fetch('/api/drivers'),
    create:     (data)      => API._fetch('/api/drivers',            { method:'POST',  body:data }),
    setStatus:  (id,status) => API._fetch(`/api/drivers/${id}/status?status=${status}`, { method:'PATCH' }),
    delete:     (id)        => API._fetch(`/api/drivers/${id}`,      { method:'DELETE' }),
  },

  // ============================================================
  // PROMO CODES
  // ============================================================
  promos: {
    getAll:   ()       => API._fetch('/api/promos'),
    create:   (data)   => API._fetch('/api/promos',         { method:'POST',  body:data }),
    validate: (code, subtotal) => API._fetch('/api/promos/validate', { method:'POST', body:{ code, subtotal } }),
    toggle:   (id)     => API._fetch(`/api/promos/${id}/toggle`, { method:'PATCH' }),
    delete:   (id)     => API._fetch(`/api/promos/${id}`,   { method:'DELETE' }),
  },

  // ============================================================
  // NOTIFICATIONS
  // ============================================================
  notifications: {
    getByUser: (userId) => API._fetch(`/api/notifications/${userId}`),
    markRead:  (id)     => API._fetch(`/api/notifications/${id}/read`, { method:'PATCH' }),
    markAllRead:(userId)=> API._fetch(`/api/notifications/user/${userId}/read-all`, { method:'PATCH' }),
  },

  // ============================================================
  // FAVORITES
  // ============================================================
  favorites: {
    getByUser: (userId)          => API._fetch(`/api/favorites/${userId}`),
    toggle:    (userId, storeId) => API._fetch('/api/favorites/toggle', { method:'POST', body:{ userId, storeId } }),
  },

  // ============================================================
  // RATINGS
  // ============================================================
  ratings: {
    submit:    (data)     => API._fetch('/api/ratings',                   { method:'POST', body:data }),
    byStore:   (storeId)  => API._fetch(`/api/ratings/store/${storeId}`),
    byUser:    (userId)   => API._fetch(`/api/ratings/user/${userId}`),
  },

  // ============================================================
  // ANALYTICS
  // ============================================================
  analytics: {
    overview:       () => API._fetch('/api/analytics/overview'),
    revenueChart:   () => API._fetch('/api/analytics/revenue-chart'),
    categoryDist:   () => API._fetch('/api/analytics/category-dist'),
    topStores:      () => API._fetch('/api/analytics/top-stores'),
    zones:          () => API._fetch('/api/analytics/zones'),
    monthChart:     () => API._fetch('/api/analytics/month-chart'),
  },

  // ============================================================
  // REORDER
  // ============================================================
  reorder: {
    getItems: (orderId) => API._fetch(`/api/orders/${orderId}/reorder`),
  },
};

// Check API health on load
API._fetch('/').then(d => console.log('✅ API connected:', d)).catch(() => console.warn('⚠️ API offline — using local data'));
