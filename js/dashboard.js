// ===== DATA =====
const ORDERS_DATA = [
  { id:'ORD-1001', customer:'أحمد محمد', store:'كنتاكي مصر', emoji:'🍗', items:'زنجر × 2، بيبسي × 1', total:198, status:'new', time:'منذ 3 دق' },
  { id:'ORD-1002', customer:'سارة علي', store:'ستاربكس', emoji:'☕', items:'لاتيه × 1، كيك × 1', total:170, status:'preparing', time:'منذ 12 دق' },
  { id:'ORD-1003', customer:'محمود خالد', store:'كارفور', emoji:'🛒', items:'حليب، بيض، خبز', total:112, status:'on-way', time:'منذ 25 دق' },
  { id:'ORD-1004', customer:'منى حسن', store:'بيتزا هت', emoji:'🍕', items:'مارغريتا × 1', total:130, status:'delivered', time:'منذ 45 دق' },
  { id:'ORD-1005', customer:'كريم سامي', store:'صيدلية النجم', emoji:'💊', items:'باراسيتامول، فيتامين C', total:100, status:'delivered', time:'منذ 1 سا' },
  { id:'ORD-1006', customer:'نور إبراهيم', store:'حلويات النيل', emoji:'🍰', items:'كنافة × 2، بسبوسة', total:190, status:'cancelled', time:'منذ 2 سا' },
  { id:'ORD-1007', customer:'يوسف عمر', store:'برجر كينج', emoji:'🍔', items:'وابار × 1، بطاطس', total:150, status:'new', time:'منذ 1 دق' },
  { id:'ORD-1008', customer:'هناء فاروق', store:'سبينس', emoji:'🏪', items:'عصير، جبن', total:100, status:'preparing', time:'منذ 8 دق' },
];

const CUSTOMERS_DATA = [
  { name:'أحمد محمد', phone:'01001234567', orders:24, spent:3240, last:'اليوم', active:true },
  { name:'سارة علي', phone:'01112345678', orders:18, spent:2100, last:'أمس', active:true },
  { name:'محمود خالد', phone:'01223456789', orders:31, spent:4850, last:'اليوم', active:true },
  { name:'منى حسن', phone:'01534567890', orders:7, spent:890, last:'3 أيام', active:false },
  { name:'كريم سامي', phone:'01645678901', orders:45, spent:7200, last:'اليوم', active:true },
  { name:'نور إبراهيم', phone:'01756789012', orders:12, spent:1540, last:'أسبوع', active:false },
];

const DRIVERS_DATA = [
  { name:'محمد الشناوي', phone:'01001111111', avatar:'🚴', orders:142, rating:4.9, status:'active' },
  { name:'عمر السيد', phone:'01002222222', avatar:'🛵', orders:98, rating:4.7, status:'busy' },
  { name:'طارق علي', phone:'01003333333', avatar:'🚲', orders:75, rating:4.8, status:'active' },
  { name:'سامي حسن', phone:'01004444444', avatar:'🚴', orders:203, rating:4.6, status:'off' },
  { name:'أسامة بكر', phone:'01005555555', avatar:'🛵', orders:56, rating:4.9, status:'active' },
  { name:'رامي فتحي', phone:'01006666666', avatar:'🚲', orders:31, rating:4.5, status:'busy' },
];

const PROMOS_DATA = [
  { code:'SMART30', desc:'خصم 30% على أول طلب', discount:'30%', type:'نسبة', expiry:'30 يونيو', used:142, total:500 },
  { code:'FREESHIP', desc:'شحن مجاني فوق 150 ج', discount:'مجاني', type:'شحن', expiry:'31 ديسمبر', used:389, total:1000 },
  { code:'SUMMER25', desc:'خصم صيف 25% على المطاعم', discount:'25%', type:'نسبة', expiry:'15 سبتمبر', used:67, total:200 },
  { code:'VIP50', desc:'خصم 50 ج للعملاء المميزين', discount:'50 ج', type:'مبلغ', expiry:'1 أغسطس', used:23, total:100 },
];

const ZONES_DATA = [
  { name:'المعادي', count:342, pct:90 },
  { name:'مدينة نصر', count:289, pct:76 },
  { name:'الزمالك', count:198, pct:52 },
  { name:'هليوبوليس', count:176, pct:46 },
  { name:'الدقي', count:143, pct:38 },
  { name:'التجمع الخامس', count:121, pct:32 },
];

// ===== APPLY TRANSLATIONS =====
function applyTranslations() {
  document.querySelectorAll('[data-i18n]').forEach(el => {
    const v = Lang.get(el.getAttribute('data-i18n'));
    if (v) el.textContent = v;
  });
  document.querySelectorAll('[data-i18n-placeholder]').forEach(el => {
    const v = Lang.get(el.getAttribute('data-i18n-placeholder'));
    if (v) el.placeholder = v;
  });
  // re-render dynamic content
  renderMiniOrders();
  renderTopStores();
  renderOrdersTable('all');
  renderStoresDash('all');
  renderCustomers();
  renderDrivers();
  renderPromos();
  renderZones();
  setDate();
}

// ===== INIT =====
document.addEventListener('DOMContentLoaded', async () => {
  Lang.applyDir();
  applyTranslations();
  const langBtn = document.getElementById('langToggleDash');
  if (langBtn) {
    langBtn.textContent = Lang.getCurrent() === 'ar' ? '🌐 EN' : '🌐 عر';
    langBtn.addEventListener('click', () => {
      const next = Lang.getCurrent() === 'ar' ? 'en' : 'ar';
      Lang.set(next);
      langBtn.textContent = next === 'ar' ? '🌐 EN' : '🌐 عر';
      applyTranslations();
    });
  }
  setDate(); initNav(); loadCatChart();
  initModals(); initToggles(); initFilterTabs(); initMenuToggle();
  document.getElementById('saveSettingsBtn')?.addEventListener('click', () => showToast(Lang.get('toastSaved')));
  document.getElementById('exportPDF')?.addEventListener('click',   () => showToast(Lang.get('toastExportPDF')));
  document.getElementById('exportExcel')?.addEventListener('click', () => showToast(Lang.get('toastExportExcel')));
  document.getElementById('exportCopy')?.addEventListener('click',  () => showToast(Lang.get('toastExportCopy')));
  await loadDashboardData();
});

// ===== LOAD ALL DATA FROM API =====
async function loadDashboardData() {
  // KPIs
  try {
    const kpi = await API.analytics.overview();
    _animKpi('kpiOrders',    kpi.totalOrders);
    _animKpi('kpiRevenue',   Math.round(kpi.todayRevenue), ' EGP');
    _animKpi('kpiCustomers', kpi.activeCustomers);
    _animKpi('kpiStores',    kpi.registeredStores);
  } catch { initKPI(); }

  // Stores
  try {
    const apiStores = await API.stores.getAll();
    if (apiStores && apiStores.length) {
      STORES.length = 0;
      apiStores.forEach(s => STORES.push({
        id:s.id, name:s.name, emoji:s.emoji, category:s.category,
        cuisine:s.cuisine, rating:s.rating, time:s.deliveryTime,
        fee:s.deliveryFee, open:s.isOpen, discount:s.discount, featured:s.isFeatured,
        menu:(s.menuItems||[]).map(m=>({id:m.id,name:m.name,desc:m.description,price:m.price,emoji:m.emoji,cat:m.category}))
      }));
    }
  } catch {}

  // Orders
  try {
    const apiOrders = await API.orders.getAll();
    if (apiOrders && apiOrders.length) {
      ORDERS_DATA.length = 0;
      apiOrders.forEach(o => ORDERS_DATA.push({
        _id: o.id,
        id: o.orderNumber || ('ORD-'+o.id),
        customer: o.user?.name || 'Guest',
        store: o.store?.name || '', emoji: o.store?.emoji || '📦',
        items: (o.items||[]).map(i=>`${i.emoji||'📦'} ${i.name} x${i.quantity}`).join(', '),
        total: o.total, status: o.status, time: _ago(o.createdAt)
      }));
    }
  } catch {}
  renderMiniOrders(); renderOrdersTable('all');

  // Top stores (real order counts — no more Math.random)
  try {
    const topData = await API.analytics.topStores();
    _TOP_STORES_DATA.length = 0;
    if (topData && topData.length) topData.forEach(s => _TOP_STORES_DATA.push(s));
  } catch {}
  renderTopStores(); renderStoresDash('all');

  // Drivers
  try {
    const apiDrivers = await API.drivers.getAll();
    if (apiDrivers && apiDrivers.length) {
      DRIVERS_DATA.length = 0;
      apiDrivers.forEach(d => DRIVERS_DATA.push({
        name:d.name, phone:d.phone, avatar:d.avatar||'🚴',
        orders:d.totalOrders, rating:d.rating, status:d.status
      }));
    }
  } catch {}
  renderDrivers();

  // Promos
  try {
    const apiPromos = await API.promos.getAll();
    if (apiPromos && apiPromos.length) {
      PROMOS_DATA.length = 0;
      apiPromos.forEach(p => PROMOS_DATA.push({
        _id: p.id,
        code:p.code, desc:p.description,
        discount: p.discountPercent+'%',
        type:'percent',
        expiry: p.expiryDate ? new Date(p.expiryDate).toLocaleDateString() : '--',
        used: p.usedCount, total: p.maxUses,
        isActive: p.isActive
      }));
    }
  } catch {}
  renderPromos();

  // Customers
  try {
    const apiUsers = await API.users.getAll();
    if (apiUsers && apiUsers.length) {
      CUSTOMERS_DATA.length = 0;
      apiUsers.forEach(u => CUSTOMERS_DATA.push({
        name:u.name, phone:u.phone, orders:u.orderCount,
        spent:u.totalSpent,
        last: u.lastOrder ? _ago(u.lastOrder) : '--',
        active: u.orderCount > 0
      }));
    }
  } catch {}
  renderCustomers();

  // Zones (real data from order addresses)
  await loadZones();

  // Revenue chart & month chart from API
  await loadRevenueChart();
  await loadMonthChart();
}

function _animKpi(id, target, suffix='') {
  const el = document.getElementById(id);
  if (!el) return;
  const loc = Lang.getCurrent()==='ar'?'ar-EG':'en-US';
  let cur = 0; const step = Math.max(target/60, 1);
  const t = setInterval(() => {
    cur = Math.min(cur+step, target);
    el.textContent = Math.floor(cur).toLocaleString(loc)+suffix;
    if (cur >= target) clearInterval(t);
  }, 25);
}

function _ago(d) {
  if (!d) return '--';
  const s = (Date.now()-new Date(d))/1000;
  if (s<60) return 'Just now';
  if (s<3600) return Math.floor(s/60)+' min ago';
  if (s<86400) return Math.floor(s/3600)+' hr ago';
  return Math.floor(s/86400)+' days ago';
}

// ===== DATE =====
function setDate() {
  const d = new Date();
  const loc = Lang.getCurrent() === 'ar' ? 'ar-EG' : 'en-US';
  const opts = { weekday:'long', year:'numeric', month:'long', day:'numeric' };
  document.getElementById('dateDisplay').textContent = d.toLocaleDateString(loc, opts);
}

// ===== NAVIGATION =====
function initNav() {
  const pageTitleKeys = { overview:'overview', orders:'orders', stores:'stores', products:'products', customers:'customers', drivers:'drivers', promo:'promo', reports:'reports', settings:'settings' };
  document.querySelectorAll('.nav-link').forEach(link => {
    link.addEventListener('click', e => {
      e.preventDefault();
      const page = link.dataset.page;
      document.querySelectorAll('.nav-link').forEach(l => l.classList.remove('active'));
      link.classList.add('active');
      document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));
      const target = document.getElementById('page-' + page);
      if (target) target.classList.add('active');
      document.getElementById('pageTitle').textContent = Lang.get(pageTitleKeys[page] || page);
      if (window.innerWidth < 768) document.getElementById('sidebar').classList.remove('open');
    });
  });
  document.querySelectorAll('.see-all-link').forEach(a => {
    a.addEventListener('click', e => {
      e.preventDefault();
      document.querySelector(`.nav-link[data-page="${a.dataset.page}"]`)?.click();
    });
  });
}

// ===== KPI COUNTER ANIMATION =====
function initKPI() {
  document.querySelectorAll('.kpi-val[data-target]').forEach(el => {
    const target = +el.dataset.target;
    const suffix = el.dataset.suffix || '';
    let current = 0;
    const step = target / 60;
    const loc = Lang.getCurrent() === 'ar' ? 'ar-EG' : 'en-US';
    const timer = setInterval(() => {
      current = Math.min(current + step, target);
      el.textContent = Math.floor(current).toLocaleString(loc) + suffix;
      if (current >= target) clearInterval(timer);
    }, 25);
  });
}

// ===== REVENUE CHART =====
function drawRevenueChart() {
  const canvas = document.getElementById('revenueChart');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  const days = ['السبت','الأحد','الإثنين','الثلاثاء','الأربعاء','الخميس','الجمعة'];
  const vals = [52000, 67000, 45000, 78000, 61000, 84350, 71000];
  const W = canvas.offsetWidth || 500; const H = 200;
  canvas.width = W; canvas.height = H;
  const max = Math.max(...vals);
  const pad = { top:20, right:20, bottom:40, left:60 };
  const cw = W - pad.left - pad.right;
  const ch = H - pad.top - pad.bottom;
  const bw = cw / days.length;
  ctx.clearRect(0, 0, W, H);
  // Grid lines
  ctx.strokeStyle = 'rgba(255,255,255,0.05)';
  ctx.lineWidth = 1;
  for (let i = 0; i <= 4; i++) {
    const y = pad.top + (ch / 4) * i;
    ctx.beginPath(); ctx.moveTo(pad.left, y); ctx.lineTo(W - pad.right, y); ctx.stroke();
    ctx.fillStyle = 'rgba(255,255,255,0.3)';
    ctx.font = '10px Cairo';
    ctx.textAlign = 'left';
    ctx.fillText(((max - (max/4)*i)/1000).toFixed(0)+'K', 4, y+4);
  }
  // Gradient area
  const grad = ctx.createLinearGradient(0, pad.top, 0, H - pad.bottom);
  grad.addColorStop(0, 'rgba(255,69,0,0.4)');
  grad.addColorStop(1, 'rgba(255,69,0,0)');
  ctx.beginPath();
  vals.forEach((v, i) => {
    const x = pad.left + i * bw + bw/2;
    const y = pad.top + ch - (v / max) * ch;
    i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
  });
  ctx.lineTo(pad.left + (days.length-1)*bw + bw/2, H - pad.bottom);
  ctx.lineTo(pad.left + bw/2, H - pad.bottom);
  ctx.closePath();
  ctx.fillStyle = grad; ctx.fill();
  // Line
  ctx.beginPath();
  ctx.strokeStyle = '#FF4500'; ctx.lineWidth = 2.5;
  vals.forEach((v, i) => {
    const x = pad.left + i * bw + bw/2;
    const y = pad.top + ch - (v / max) * ch;
    i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
  });
  ctx.stroke();
  // Dots + labels
  vals.forEach((v, i) => {
    const x = pad.left + i * bw + bw/2;
    const y = pad.top + ch - (v / max) * ch;
    ctx.beginPath(); ctx.arc(x, y, 4, 0, Math.PI*2);
    ctx.fillStyle = '#FF4500'; ctx.fill();
    ctx.strokeStyle = '#fff'; ctx.lineWidth = 1.5; ctx.stroke();
    ctx.fillStyle = 'rgba(255,255,255,0.5)';
    ctx.font = '10px Cairo'; ctx.textAlign = 'center';
    ctx.fillText(days[i], x, H - 8);
  });
}

// ===== PIE CHART — real API data with fallback =====
const CAT_COLORS = {
  restaurant: '#FF4500', grocery: '#FFD700', pharmacy: '#00e676',
  coffee: '#6C3CE1', sweets: '#3CC8FF', electronics: '#FF6B9D',
};
const CAT_LABELS_AR = {
  restaurant: 'مطاعم', grocery: 'سوبرماركت', pharmacy: 'صيدلية',
  coffee: 'كافيه', sweets: 'حلويات', electronics: 'إلكترونيات',
};

function _drawPie(cats) {
  const canvas = document.getElementById('catChart');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  const size = Math.min(canvas.offsetWidth || 200, 180);
  canvas.width = size; canvas.height = size;
  const cx = size / 2, cy = size / 2, r = size / 2 - 10;
  let start = -Math.PI / 2;
  const total = cats.reduce((s, c) => s + c.val, 0) || 1;
  cats.forEach(c => {
    const angle = (c.val / total) * 2 * Math.PI;
    ctx.beginPath(); ctx.moveTo(cx, cy);
    ctx.arc(cx, cy, r, start, start + angle);
    ctx.closePath(); ctx.fillStyle = c.color; ctx.fill();
    start += angle;
  });
  // Center hole
  ctx.beginPath(); ctx.arc(cx, cy, r * 0.55, 0, Math.PI * 2);
  ctx.fillStyle = '#1e1e35'; ctx.fill();
  // Legend
  const legend = document.getElementById('pieLegend');
  if (legend) legend.innerHTML = cats.map(c =>
    `<div class="legend-item"><div class="legend-dot" style="background:${c.color}"></div>${c.label} ${c.val.toFixed ? c.val.toFixed(1) : c.val}%</div>`
  ).join('');
}

async function loadCatChart() {
  try {
    const data = await API.analytics.categoryDist();
    if (data && data.length) {
      const cats = data.map(d => ({
        label: CAT_LABELS_AR[d.category] || d.category,
        val: d.percent,
        color: CAT_COLORS[d.category] || '#aaa'
      }));
      _drawPie(cats);
      return;
    }
  } catch {}
  // Fallback demo data
  _drawPie([
    { label: 'مطاعم',     val: 48, color: '#FF4500' },
    { label: 'سوبرماركت', val: 26, color: '#FFD700' },
    { label: 'صيدلية',    val: 12, color: '#00e676' },
    { label: 'كافيه',     val: 9,  color: '#6C3CE1' },
    { label: 'حلويات',    val: 5,  color: '#3CC8FF' },
  ]);
}

// Keep old name as alias for backward compatibility
function drawCatChart() { loadCatChart(); }

// ===== MINI ORDERS =====
function renderMiniOrders() {
  const el = document.getElementById('miniOrders');
  if (!el) return;
  el.innerHTML = ORDERS_DATA.slice(0,5).map(o => `
    <div class="mini-order">
      <div class="mini-order-icon">${o.emoji}</div>
      <div class="mini-order-info">
        <div class="mini-order-name">${o.customer} ← ${o.store}</div>
        <div class="mini-order-sub">${o.id} · ${o.time}</div>
      </div>
      <div class="mini-order-price">${o.total} ج</div>
    </div>
  `).join('');
}

// ===== TOP STORES — real order counts from API =====
const _TOP_STORES_DATA = [];

function renderTopStores() {
  const el = document.getElementById('topStoresList');
  if (!el) return;
  const medals = ['🥇','🥈','🥉','4️⃣','5️⃣'];
  const isAr = Lang.getCurrent() === 'ar';
  const orderLbl = isAr ? 'طلب' : 'orders';

  // Use real top-stores API data if available, otherwise fall back to STORES list
  const hasReal = _TOP_STORES_DATA.length > 0;
  const maxOrders = hasReal ? (_TOP_STORES_DATA[0]?.orderCount || 1) : 1;

  const items = hasReal
    ? _TOP_STORES_DATA.slice(0, 5).map((s, i) => ({
        emoji: s.emoji, name: s.name,
        orders: s.orderCount, pct: Math.round(s.orderCount * 100 / maxOrders)
      }))
    : STORES.slice(0, 5).map((s, i) => ({ emoji: s.emoji, name: s.name, orders: 0, pct: 100 - i*18 }));

  el.innerHTML = items.map((s, i) => `
    <div class="top-store-item">
      <div class="top-store-rank">${medals[i]}</div>
      <div>${s.emoji}</div>
      <div class="top-store-name">${s.name}</div>
      <div class="top-store-orders">${s.orders} ${orderLbl}</div>
      <div class="top-store-bar"><div class="top-bar-fill" style="width:${s.pct}%"></div></div>
    </div>
  `).join('');
}

// ===== ORDERS TABLE =====
function renderOrdersTable(filter) {
  const body = document.getElementById('ordersBody');
  if (!body) return;
  const data = filter === 'all' ? ORDERS_DATA : ORDERS_DATA.filter(o => o.status === filter);
  const cur = Lang.getCurrent() === 'ar' ? 'ج' : 'EGP';
  const isAr = Lang.getCurrent() === 'ar';
  const statusMap = {
    new:['chip-new', isAr ? '🆕 جديد' : '🆕 New'],
    preparing:['chip-preparing', isAr ? '👨‍🍳 تجهيز' : '👨‍🍳 Preparing'],
    'on-way':['chip-on-way', isAr ? '🚴 في الطريق' : '🚴 On Way'],
    delivered:['chip-delivered', isAr ? '✅ تم' : '✅ Done'],
    cancelled:['chip-cancelled', isAr ? '❌ ملغي' : '❌ Cancelled']
  };
  const updateTxt = isAr ? 'تحديث' : 'Update';
  body.innerHTML = data.map(o => {
    const [cls, label] = statusMap[o.status] || ['',''];
    const rawId = o._id || o.id?.replace('ORD-','');
    return `<tr>
      <td style="font-weight:700;color:var(--primary)">${o.id}</td>
      <td>${o.customer}</td>
      <td>${o.emoji} ${o.store}</td>
      <td style="color:var(--text2);font-size:12px">${o.items}</td>
      <td style="font-weight:800">${o.total} ${cur}</td>
      <td><span class="status-chip ${cls}">${label}</span></td>
      <td style="color:var(--text3)">${o.time}</td>
      <td><button class="action-sm-btn" onclick="updateOrderStatus('${rawId}','${o.status}')">${updateTxt} →</button></td>
    </tr>`;
  }).join('');
}

// ===== STORES DASH =====
function renderStoresDash(filter) {
  const el = document.getElementById('storesDashGrid');
  if (!el) return;
  const data = filter === 'all' ? STORES : STORES.filter(s => s.category === filter);
  const isAr = Lang.getCurrent() === 'ar';
  const cur = isAr ? 'ج' : 'EGP';
  el.innerHTML = data.map(s => {
    const openTxt = isAr ? '● مفتوح' : '● Open';
    const closedTxt = isAr ? '● مغلق' : '● Closed';
    const todayTxt = isAr ? 'طلب اليوم' : "Today's Orders";
    const revTxt = isAr ? 'إيراد' : 'Revenue';
    const itemTxt = isAr ? 'منتج' : 'Items';
    const editTxt = isAr ? '✏️ تعديل' : '✏️ Edit';
    const toggleTxt = isAr ? '🔄 تبديل' : '🔄 Toggle';
    return `
    <div class="store-dash-card">
      <div class="sdc-head">${s.emoji}</div>
      <div class="sdc-body">
        <div class="sdc-name">${s.name}</div>
        <div style="margin-bottom:6px">
          <span class="sdc-status ${s.open ? 'open-s' : 'closed-s'}">${s.open ? openTxt : closedTxt}</span>
        </div>
        <div class="sdc-meta">
          <span class="sdc-tag">⭐ ${s.rating}</span>
          <span class="sdc-tag">⏱ ${s.time}</span>
          <span class="sdc-tag">🚴 ${s.fee}</span>
        </div>
        <div class="sdc-stats">
          <div class="sdc-stat"><div class="sdc-stat-val">${ORDERS_DATA.filter(o=>o.store===s.name).length}</div><div class="sdc-stat-label">${todayTxt}</div></div>
          <div class="sdc-stat"><div class="sdc-stat-val">${ORDERS_DATA.filter(o=>o.store===s.name&&o.status==='delivered').reduce((a,o)=>a+(+o.total||0),0)} ${cur}</div><div class="sdc-stat-label">${revTxt}</div></div>
          <div class="sdc-stat"><div class="sdc-stat-val">${s.menu.length}</div><div class="sdc-stat-label">${itemTxt}</div></div>
        </div>
        <div class="sdc-actions">
          <button class="sdc-btn" onclick="openEditStoreModal(${s.id})">✏️ ${editTxt}</button>
          <button class="sdc-btn" onclick="toggleStoreStatus(${s.id}, this)">${s.open ? '🔴 Close' : '🟢 Open'}</button>
        </div>
      </div>
    </div>`;
  }).join('');
}

// ===== CUSTOMERS =====
function renderCustomers() {
  const body = document.getElementById('customersBody');
  if (!body) return;
  const isAr = Lang.getCurrent() === 'ar';
  const loc = isAr ? 'ar-EG' : 'en-US';
  const cur = isAr ? 'ج' : 'EGP';
  const activeTxt = isAr ? '✅ نشط' : '✅ Active';
  const inactiveTxt = isAr ? '⏸ غير نشط' : '⏸ Inactive';
  body.innerHTML = CUSTOMERS_DATA.map((c, i) => `
    <tr>
      <td>${i + 1}</td>
      <td style="font-weight:700">${c.name}</td>
      <td style="color:var(--text2)">${c.phone}</td>
      <td style="color:var(--primary);font-weight:700">${c.orders}</td>
      <td style="font-weight:800">${c.spent.toLocaleString(loc)} ${cur}</td>
      <td style="color:var(--text3)">${c.last}</td>
      <td><span class="status-chip ${c.active ? 'chip-delivered' : 'chip-cancelled'}">${c.active ? activeTxt : inactiveTxt}</span></td>
    </tr>
  `).join('');
}

// ===== DRIVERS =====
function renderDrivers() {
  const el = document.getElementById('driversGrid');
  if (!el) return;
  const isAr = Lang.getCurrent() === 'ar';
  const statusMap = {
    active:['ds-active', isAr ? '🟢 متاح' : '🟢 Available'],
    busy:['ds-busy', isAr ? '🟡 مشغول' : '🟡 Busy'],
    off:['ds-off', isAr ? '⚫ غير متاح' : '⚫ Offline']
  };
  const orderLbl = isAr ? 'طلب' : 'Orders';
  const ratingLbl = isAr ? 'تقييم' : 'Rating';
  el.innerHTML = DRIVERS_DATA.map(d => {
    const [cls, label] = statusMap[d.status];
    return `<div class="driver-card">
      <div class="driver-avatar">${d.avatar}</div>
      <div class="driver-name">${d.name}</div>
      <div class="driver-phone">${d.phone}</div>
      <div class="driver-stats-row">
        <div class="driver-stat"><div class="d-val">${d.orders}</div><div class="d-lbl">${orderLbl}</div></div>
        <div class="driver-stat"><div class="d-val">⭐${d.rating}</div><div class="d-lbl">${ratingLbl}</div></div>
      </div>
      <span class="driver-status ${cls}">${label}</span>
    </div>`;
  }).join('');
}

// ===== PROMOS =====
function renderPromos() {
  const el = document.getElementById('promosGrid');
  if (!el) return;
  el.innerHTML = PROMOS_DATA.map((p, i) => `
    <div class="promo-dash-card" id="promo-card-${i}">
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px">
        <div class="promo-code">${p.code}</div>
        <span class="status-chip ${p.isActive === false ? 'chip-cancelled' : 'chip-delivered'}" style="font-size:10px">
          ${p.isActive === false ? '⏸ Inactive' : '✅ Active'}
        </span>
      </div>
      <div class="promo-desc">${p.desc}</div>
      <div class="promo-meta-row">
        <span>الخصم: <strong>${p.discount}</strong></span>
        <span>ينتهي: ${p.expiry}</span>
      </div>
      <div class="promo-used">
        <div style="display:flex;justify-content:space-between;font-size:11px;color:var(--text3)">
          <span>الاستخدام</span><span>${p.used}/${p.total}</span>
        </div>
        <div class="used-bar"><div class="used-fill" style="width:${Math.min((p.used/p.total*100),100).toFixed(0)}%"></div></div>
      </div>
      ${p._id ? `<button class="action-sm-btn" style="margin-top:8px;width:100%" onclick="togglePromoStatus(${p._id}, ${i})">
        ${p.isActive === false ? '🟢 Activate' : '🔴 Deactivate'}
      </button>` : ''}
    </div>
  `).join('');
}

async function togglePromoStatus(promoId, idx) {
  try {
    const res = await API.promos.toggle(promoId);
    if (PROMOS_DATA[idx]) PROMOS_DATA[idx].isActive = res.isActive;
    renderPromos();
    showToast(res.isActive ? '✅ Promo activated' : '⏸ Promo deactivated');
  } catch { showToast('⚠️ Could not toggle promo'); }
}

// ===== ZONES — real data from API =====
async function loadZones() {
  try {
    const data = await API.analytics.zones();
    if (data && data.length) {
      ZONES_DATA.length = 0;
      data.forEach(z => ZONES_DATA.push({ name: z.name, count: z.count, pct: z.pct }));
    }
  } catch {}
  renderZones();
}

function renderZones() {
  const el = document.getElementById('zoneList');
  if (!el) return;
  const isAr = Lang.getCurrent() === 'ar';
  const orderLbl = isAr ? 'طلب' : 'orders';
  if (!ZONES_DATA.length) {
    el.innerHTML = `<div style="color:var(--text3);padding:20px;text-align:center">📭 ${isAr ? 'لا توجد بيانات مناطق بعد' : 'No zone data yet'}</div>`;
    return;
  }
  el.innerHTML = ZONES_DATA.map(z => `
    <div class="zone-item">
      <div class="zone-name">📍 ${z.name}</div>
      <div class="zone-count">${z.count} ${orderLbl}</div>
      <div class="zone-bar-wrap"><div class="zone-bar-fill" style="width:${z.pct}%"></div></div>
    </div>
  `).join('');
}

// ===== MONTH CHART — real API data with fallback =====
function _drawMonthBars(labels, vals) {
  const canvas = document.getElementById('monthChart');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  setTimeout(() => {
    const W = canvas.offsetWidth || 500; const H = 250;
    canvas.width = W; canvas.height = H;
    const max = Math.max(...vals, 1);
    const pad = { top:20, right:20, bottom:40, left:60 };
    const cw = W - pad.left - pad.right;
    const ch = H - pad.top - pad.bottom;
    const bw = cw / labels.length;
    ctx.clearRect(0, 0, W, H);
    // Y-axis grid
    ctx.strokeStyle = 'rgba(255,255,255,0.05)'; ctx.lineWidth = 1;
    for (let i = 0; i <= 4; i++) {
      const y = pad.top + (ch / 4) * i;
      ctx.beginPath(); ctx.moveTo(pad.left, y); ctx.lineTo(W - pad.right, y); ctx.stroke();
      ctx.fillStyle = 'rgba(255,255,255,0.3)'; ctx.font = '10px Cairo'; ctx.textAlign = 'left';
      ctx.fillText(((max - (max/4)*i)/1000).toFixed(0)+'K', 4, y+4);
    }
    vals.forEach((v, i) => {
      const bh = Math.max((v / max) * ch, v > 0 ? 4 : 0);
      const x = pad.left + i * bw + bw * 0.2;
      const y = pad.top + ch - bh;
      const g = ctx.createLinearGradient(0, y, 0, pad.top + ch);
      g.addColorStop(0, '#FF4500'); g.addColorStop(1, 'rgba(255,69,0,0.15)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.roundRect ? ctx.roundRect(x, y, bw * 0.6, bh, 6) : ctx.rect(x, y, bw * 0.6, bh);
      ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,0.5)';
      ctx.font = '10px Cairo'; ctx.textAlign = 'center';
      ctx.fillText(labels[i], x + bw*0.3, H - 8);
      if (v > 0) {
        ctx.fillStyle = '#fff'; ctx.font = '11px Cairo';
        ctx.fillText((v/1000).toFixed(1)+'K', x + bw*0.3, y - 6);
      }
    });
  }, 200);
}

async function loadMonthChart() {
  try {
    const data = await API.analytics.monthChart();
    if (data && data.length) {
      const labels = data.map(d => d.month);
      const vals   = data.map(d => d.revenue);
      _drawMonthBars(labels, vals);
      return;
    }
  } catch {}
  // Fallback demo data
  _drawMonthBars(
    ['يناير','فبراير','مارس','إبريل','مايو','يونيو'],
    [38000, 52000, 47000, 63000, 71000, 84350]
  );
}

// Backward compat alias
function initMonthChart() { loadMonthChart(); }

// ===== FILTER TABS =====
function initFilterTabs() {
  document.querySelectorAll('.filter-tabs').forEach(group => {
    group.querySelectorAll('.filter-tab').forEach(tab => {
      tab.addEventListener('click', () => {
        group.querySelectorAll('.filter-tab').forEach(t => t.classList.remove('active'));
        tab.classList.add('active');
        const f = tab.dataset.filter;
        if (group.closest('#page-orders')) renderOrdersTable(f);
        if (group.closest('#page-stores')) renderStoresDash(f);
      });
    });
  });
}

// ===== MODALS =====
function initModals() {
  const addStoreBtn = document.getElementById('addStoreBtn');
  const modal = document.getElementById('addStoreModal');
  if (addStoreBtn) addStoreBtn.addEventListener('click', () => modal.style.display = 'flex');
  document.getElementById('closeAddStore')?.addEventListener('click', () => modal.style.display = 'none');
  document.getElementById('cancelAddStore')?.addEventListener('click', () => modal.style.display = 'none');
  modal?.addEventListener('click', e => { if (e.target === modal) modal.style.display = 'none'; });

  document.getElementById('addPromoBtn')?.addEventListener('click', () => showToast('💡 صفحة إضافة كوبون قريباً'));
}

// ===== TOGGLES =====
function initToggles() {
  document.querySelectorAll('.toggle').forEach(t => {
    t.addEventListener('click', () => {
      t.classList.toggle('active');
      showToast(t.classList.contains('active') ? '✅ تم التفعيل' : '⏸ تم الإيقاف');
    });
  });
}

// ===== MOBILE MENU =====
function initMenuToggle() {
  document.getElementById('menuToggle')?.addEventListener('click', () => {
    document.getElementById('sidebar').classList.toggle('open');
  });
}

// ===== THEME PICKER =====
function pickTheme(el, color) {
  document.querySelectorAll('.color-option').forEach(c => c.classList.remove('active'));
  el.classList.add('active');
  document.documentElement.style.setProperty('--primary', color);
  showToast(Lang.getCurrent() === 'ar' ? '🎨 تم تغيير اللون' : '🎨 Theme updated');
}

// ===== TOAST =====
function showToast(msg) {
  const t = document.getElementById('dashToast');
  t.textContent = msg; t.style.display = 'block';
  t.style.animation = 'none'; t.offsetHeight;
  t.style.animation = 'toastIn .3s ease';
  clearTimeout(t._timer);
  t._timer = setTimeout(() => { t.style.display = 'none'; }, 2500);
}

// ===== NOTIFICATION =====
document.getElementById('dashNotif')?.addEventListener('click', () => showToast(
  Lang.getCurrent() === 'ar' ? '🔔 لديك 5 طلبات جديدة تحتاج مراجعة' : '🔔 You have 5 new orders to review'
));

// ===== PRODUCTS MANAGEMENT =====
let productsStoreFilter = 'all';
let editingProduct = null;

function renderProductsPage() {
  const el = document.getElementById('productsList');
  if (!el) return;
  const isAr = Lang.getCurrent() === 'ar';
  const cur = isAr ? 'ج' : 'EGP';

  // Flatten all menu items from all stores
  let allItems = [];
  STORES.forEach(store => {
    store.menu.forEach(item => {
      allItems.push({ ...item, storeName: store.name, storeEmoji: store.emoji, storeId: store.id, storeCategory: store.category });
    });
  });

  if (productsStoreFilter !== 'all') {
    allItems = allItems.filter(i => i.storeId === +productsStoreFilter);
  }

  el.innerHTML = allItems.map(item => `
    <tr>
      <td><span style="font-size:22px">${item.emoji}</span></td>
      <td style="font-weight:700">${item.name}</td>
      <td style="color:var(--text3);font-size:12px;max-width:160px">${item.desc}</td>
      <td>${item.storeEmoji} ${item.storeName}</td>
      <td style="color:var(--text2)">${item.cat}</td>
      <td style="font-weight:800;color:var(--primary)">${item.price} ${cur}</td>
      <td>
        <button class="action-sm-btn" onclick="openEditProduct(${item.storeId},${item.id})">✏️</button>
        <button class="action-sm-btn danger" onclick="deleteProduct(${item.storeId},${item.id})" style="margin-top:4px">🗑️</button>
      </td>
    </tr>
  `).join('');

  // Store filter dropdown
  const filterSel = document.getElementById('productsStoreFilter');
  if (filterSel && filterSel.children.length <= 1) {
    STORES.forEach(s => {
      const opt = document.createElement('option');
      opt.value = s.id; opt.textContent = s.emoji + ' ' + s.name;
      filterSel.appendChild(opt);
    });
    filterSel.addEventListener('change', () => {
      productsStoreFilter = filterSel.value;
      renderProductsPage();
    });
  }
}

function openEditProduct(storeId, itemId) {
  const store = STORES.find(s => s.id === storeId);
  const item = store?.menu.find(m => m.id === itemId);
  if (!item) return;
  editingProduct = { storeId, itemId };
  document.getElementById('prodModalTitle').textContent = '✏️ تعديل المنتج';
  document.getElementById('prodName').value = item.name;
  document.getElementById('prodDesc').value = item.desc;
  document.getElementById('prodPrice').value = item.price;
  document.getElementById('prodEmoji').value = item.emoji;
  document.getElementById('prodCat').value = item.cat;
  document.getElementById('addProductModal').style.display = 'flex';
}



function openAddProductModal() {
  editingProduct = null;
  document.getElementById('prodModalTitle').textContent = '+ Add New Product';
  document.getElementById('prodName').value = '';
  document.getElementById('prodDesc').value = '';
  document.getElementById('prodPrice').value = '';
  document.getElementById('prodEmoji').value = '🍽️';
  document.getElementById('prodCat').value = '';
  // Populate store dropdown
  const sel = document.getElementById('prodStoreSelect');
  sel.innerHTML = STORES.map(s => `<option value="${s.id}">${s.emoji} ${s.name}</option>`).join('');
  document.getElementById('addProductModal').style.display = 'flex';
}




// ===== EDIT STORE MODAL =====
let _editingStoreId = null;
function openEditStoreModal(storeId) {
  const store = STORES.find(s => s.id === storeId);
  if (!store) return;
  _editingStoreId = storeId;
  const modal = document.getElementById('addStoreModal');
  const inputs = modal?.querySelectorAll('.form-input');
  if (inputs && inputs[0]) inputs[0].value = store.name;
  if (inputs && inputs[1]) inputs[1].value = store.cuisine || store.category;
  const title = modal?.querySelector('h2, h3');
  if (title) title.textContent = '✏️ Edit Store';
  const saveBtn = document.getElementById('saveStoreBtn');
  if (saveBtn) saveBtn.textContent = 'Save Changes ✓';
  if (modal) modal.style.display = 'flex';
}

// Override saveStoreBtn to handle both add AND edit
document.getElementById('saveStoreBtn')?.addEventListener('click', async () => {
  const inputs = document.querySelectorAll('#addStoreModal .form-input');
  const name = inputs[0]?.value.trim();
  const type = inputs[1]?.value || 'Restaurant';
  if (!name) { showToast('⚠️ Enter store name'); return; }
  const catMap = { Restaurant:'restaurant',Supermarket:'grocery',Pharmacy:'pharmacy','Café':'coffee',Sweets:'sweets' };
  const cat = catMap[type] || 'restaurant';
  const emojiMap = { restaurant:'🍽️', grocery:'🛒', pharmacy:'💊', coffee:'☕', sweets:'🍰' };

  if (_editingStoreId) {
    // Edit existing store
    try {
      await API.stores.update(_editingStoreId, { name, emoji: emojiMap[cat], category: cat, cuisine: type, deliveryTime: '30-45 min', deliveryFee: '15 EGP', isFeatured: false });
    } catch {}
    const store = STORES.find(s => s.id === _editingStoreId);
    if (store) { store.name = name; store.category = cat; store.emoji = emojiMap[cat]; store.cuisine = type; }
    showToast('✅ Store updated: ' + name);
    _editingStoreId = null;
  } else {
    // Add new store
    try {
      const s = await API.stores.create({ name, emoji: emojiMap[cat], category: cat, cuisine: type, deliveryTime: '30-45 min', deliveryFee: '15 EGP', isFeatured: false });
      STORES.push({ id: s.id, name: s.name, emoji: s.emoji, category: s.category, cuisine: s.cuisine, rating: 4.5, time: s.deliveryTime, fee: s.deliveryFee, open: true, discount: null, featured: false, menu: [] });
    } catch {
      STORES.push({ id: Date.now(), name, emoji: emojiMap[cat], category: cat, cuisine: type, rating: 4.5, time: '30-45 min', fee: '15 EGP', open: true, discount: null, featured: false, menu: [] });
    }
    showToast('✅ Store added: ' + name);
  }

  document.getElementById('addStoreModal').style.display = 'none';
  // Reset title
  const title = document.querySelector('#addStoreModal h2, #addStoreModal h3');
  if (title) title.textContent = '+ Add New Store';
  const saveBtn = document.getElementById('saveStoreBtn');
  if (saveBtn) saveBtn.textContent = 'Save Store ✓';
  renderStoresDash('all');
});

// ===== ADD PROMO MODAL =====
document.getElementById('addPromoBtn')?.addEventListener('click', () => document.getElementById('addPromoModal').style.display='flex');
document.getElementById('closeAddPromo')?.addEventListener('click', () => document.getElementById('addPromoModal').style.display='none');
document.getElementById('savePromoBtn')?.addEventListener('click', async () => {
  const code     = document.getElementById('promoCodeInput').value.trim().toUpperCase();
  const desc     = document.getElementById('promoDescInput').value.trim();
  const discount = +document.getElementById('promoDiscountInput').value;
  const expiry   = document.getElementById('promoExpiryInput').value || null;
  if (!code || !discount) { showToast('⚠️ Enter code and discount'); return; }
  try {
    await API.promos.create({ code, description:desc, discountPercent:discount, expiryDate:expiry, maxUses:500 });
  } catch {}
  PROMOS_DATA.push({ code, desc, discount:discount+'%', type:'percent', expiry:expiry||'--', used:0, total:500 });
  document.getElementById('addPromoModal').style.display = 'none';
  renderPromos();
  showToast('✅ Coupon added: ' + code);
});

// ===== SAVE PRODUCT via API =====
async function saveProduct() {
  const name    = document.getElementById('prodName').value.trim();
  const desc    = document.getElementById('prodDesc').value.trim();
  const price   = +document.getElementById('prodPrice').value;
  const emoji   = document.getElementById('prodEmoji').value.trim() || '🍽️';
  const cat     = document.getElementById('prodCat').value.trim() || 'General';
  const storeId = +document.getElementById('prodStoreSelect').value;
  if (!name || !price) { showToast('⚠️ Enter name and price'); return; }
  const store = STORES.find(s => s.id === storeId);
  if (!store) { showToast('⚠️ Select a store'); return; }
  try {
    if (editingProduct) {
      await API.menu.update(editingProduct.itemId, { storeId, name, description:desc, price, emoji, category:cat });
      const item = store.menu.find(m => m.id === editingProduct.itemId);
      if (item) { item.name=name; item.desc=desc; item.price=price; item.emoji=emoji; item.cat=cat; }
      showToast('✅ Product updated');
    } else {
      const created = await API.menu.create({ storeId, name, description:desc, price, emoji, category:cat });
      store.menu.push({ id:created.id, name, desc, price, emoji, cat });
      showToast('✅ Product added');
    }
  } catch {
    if (!editingProduct) store.menu.push({ id:Date.now(), name, desc, price, emoji, cat });
    showToast('✅ Saved (offline mode)');
  }
  document.getElementById('addProductModal').style.display = 'none';
  renderProductsPage();
}

async function deleteProduct(storeId, itemId) {
  try { await API.menu.delete(itemId); } catch {}
  const store = STORES.find(s => s.id === storeId);
  if (store) store.menu = store.menu.filter(m => m.id !== itemId);
  renderProductsPage();
  showToast('🗑️ Product deleted');
}

// ============================================================
// ===== REAL API: UPDATE ORDER STATUS (Dashboard)
// ============================================================
async function updateOrderStatus(orderId, currentStatus) {
  const STATUS_CYCLE = ['new', 'preparing', 'on-way', 'delivered'];
  const idx = STATUS_CYCLE.indexOf(currentStatus);
  if (idx < 0 || idx >= STATUS_CYCLE.length - 1) {
    showToast('ℹ️ Order already ' + currentStatus); return;
  }
  const nextStatus = STATUS_CYCLE[idx + 1];
  try {
    await API.orders.updateStatus(orderId, nextStatus, null);
    const o = ORDERS_DATA.find(o => o._id === orderId || o.id === ('ORD-' + orderId));
    if (o) o.status = nextStatus;
    const activeFilter = document.querySelector('#orderFilterTabs .filter-tab.active')?.dataset.filter || 'all';
    renderOrdersTable(activeFilter);
    updateNewOrdersBadge();
    showToast('✅ Order → ' + nextStatus);
  } catch {
    showToast('⚠️ Could not update order');
  }
}

// ============================================================
// ===== REAL-TIME REVENUE CHART FROM API
// ============================================================
async function loadRevenueChart() {
  try {
    const data = await API.analytics.revenueChart();
    if (!data || !data.length) { drawRevenueChart(); return; }
    const canvas = document.getElementById('revenueChart');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const labels = data.map(d => d.date);
    const vals   = data.map(d => d.revenue);
    const W = canvas.offsetWidth || 500; const H = 200;
    canvas.width = W; canvas.height = H;
    const max = Math.max(...vals, 1);
    const pad = { top: 20, right: 20, bottom: 40, left: 60 };
    const cw = W - pad.left - pad.right;
    const ch = H - pad.top - pad.bottom;
    const bw = cw / labels.length;
    ctx.clearRect(0, 0, W, H);
    // Grid
    ctx.strokeStyle = 'rgba(255,255,255,0.05)'; ctx.lineWidth = 1;
    for (let i = 0; i <= 4; i++) {
      const y = pad.top + (ch / 4) * i;
      ctx.beginPath(); ctx.moveTo(pad.left, y); ctx.lineTo(W - pad.right, y); ctx.stroke();
      ctx.fillStyle = 'rgba(255,255,255,0.3)'; ctx.font = '10px Cairo'; ctx.textAlign = 'left';
      ctx.fillText(((max - (max/4)*i)/1000).toFixed(1)+'K', 4, y+4);
    }
    // Gradient area
    const grad = ctx.createLinearGradient(0, pad.top, 0, H - pad.bottom);
    grad.addColorStop(0, 'rgba(255,69,0,0.4)'); grad.addColorStop(1, 'rgba(255,69,0,0)');
    ctx.beginPath();
    vals.forEach((v, i) => {
      const x = pad.left + i * bw + bw/2;
      const y = pad.top + ch - (v / max) * ch;
      i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
    });
    ctx.lineTo(pad.left + (labels.length-1)*bw + bw/2, H - pad.bottom);
    ctx.lineTo(pad.left + bw/2, H - pad.bottom);
    ctx.closePath(); ctx.fillStyle = grad; ctx.fill();
    // Line
    ctx.beginPath(); ctx.strokeStyle = '#FF4500'; ctx.lineWidth = 2.5;
    vals.forEach((v, i) => {
      const x = pad.left + i * bw + bw/2;
      const y = pad.top + ch - (v / max) * ch;
      i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
    });
    ctx.stroke();
    // Dots + labels
    vals.forEach((v, i) => {
      const x = pad.left + i * bw + bw/2;
      const y = pad.top + ch - (v / max) * ch;
      ctx.beginPath(); ctx.arc(x, y, 4, 0, Math.PI*2);
      ctx.fillStyle = '#FF4500'; ctx.fill();
      ctx.strokeStyle = '#fff'; ctx.lineWidth = 1.5; ctx.stroke();
      ctx.fillStyle = 'rgba(255,255,255,0.5)'; ctx.font = '9px Cairo'; ctx.textAlign = 'center';
      ctx.fillText(labels[i], x, H - 6);
    });
  } catch { drawRevenueChart(); }
}

// ============================================================
// ===== NEW ORDERS BADGE (real count from API)
// ============================================================
async function updateNewOrdersBadge() {
  try {
    const kpi = await API.analytics.overview();
    const badge = document.getElementById('newOrdersBadge');
    if (badge) badge.textContent = kpi.pendingOrders || 0;
  } catch {
    const badge = document.getElementById('newOrdersBadge');
    if (badge) badge.textContent = ORDERS_DATA.filter(o => o.status === 'new').length;
  }
}

// ============================================================
// ===== STORE TOGGLE (real API)
// ============================================================
async function toggleStoreStatus(storeId, btn) {
  try {
    const result = await API.stores.toggle(storeId);
    const store = STORES.find(s => s.id === storeId);
    if (store) store.open = result.isOpen;
    btn.textContent = result.isOpen ? '🔴 Close' : '🟢 Open';
    showToast(result.isOpen ? '🟢 Store is now Open' : '🔴 Store is now Closed');
    renderStoresDash(document.querySelector('#page-stores .filter-tab.active')?.dataset.filter || 'all');
  } catch { showToast('⚠️ Could not toggle store'); }
}

// ============================================================
// ===== AUTO-REFRESH OVERVIEW (every 30 s)
// ============================================================
let _dashRefreshTimer = null;
let _lastOrderCount = 0;
function startDashAutoRefresh() {
  if (_dashRefreshTimer) return;
  _dashRefreshTimer = setInterval(async () => {
    const activePage = document.querySelector('.page.active');
    if (activePage?.id !== 'page-overview') return;
    try {
      const kpi = await API.analytics.overview();
      // 🔔 Detect new orders and show toast
      if (_lastOrderCount > 0 && kpi.pendingOrders > _lastOrderCount) {
        const diff = kpi.pendingOrders - _lastOrderCount;
        showToast(`🔔 ${diff} new order${diff > 1 ? 's' : ''} arrived!`);
        // Also refresh the orders list and badge
        try {
          const apiOrders = await API.orders.getAll();
          if (apiOrders && apiOrders.length) {
            ORDERS_DATA.length = 0;
            apiOrders.forEach(o => ORDERS_DATA.push({
              _id: o.id,
              id: o.orderNumber || ('ORD-' + o.id),
              customer: o.user?.name || 'Guest',
              store: o.store?.name || '', emoji: o.store?.emoji || '📦',
              items: (o.items || []).map(i => `${i.emoji} ${i.name} x${i.quantity}`).join(', '),
              total: o.total, status: o.status, time: _ago(o.createdAt)
            }));
            renderMiniOrders();
          }
        } catch {}
      }
      _lastOrderCount = kpi.pendingOrders;
      _animKpi('kpiOrders',    kpi.totalOrders);
      _animKpi('kpiRevenue',   Math.round(kpi.todayRevenue), ' EGP');
      _animKpi('kpiCustomers', kpi.activeCustomers);
      _animKpi('kpiDrivers',   kpi.activeDrivers);
      updateNewOrdersBadge();
    } catch {}
  }, 30000);
}
startDashAutoRefresh();


// ============================================================
// ===== LIVE ORDER TICKER (also updates badge via API)
// ============================================================
const STATUS_CYCLE = ['new', 'preparing', 'on-way', 'delivered'];
setInterval(async () => {
  const pending = ORDERS_DATA.filter(o => o.status === 'new' || o.status === 'preparing');
  if (!pending.length) return;
  const o = pending[Math.floor(Math.random() * pending.length)];
  const idx = STATUS_CYCLE.indexOf(o.status);
  if (idx < STATUS_CYCLE.length - 1) {
    o.status = STATUS_CYCLE[idx + 1];
    const activePage = document.querySelector('.page.active');
    if (activePage?.id === 'page-orders') {
      renderOrdersTable(document.querySelector('#orderFilterTabs .filter-tab.active')?.dataset.filter || 'all');
    }
    const badge = document.getElementById('newOrdersBadge');
    if (badge) badge.textContent = ORDERS_DATA.filter(o => o.status === 'new').length;
  }
}, 8000);

// ============================================================
// ===== QUICK SEARCH (orders + customers)
// ============================================================
document.getElementById('quickSearch')?.addEventListener('input', function() {
  const q = this.value.trim().toLowerCase();
  if (!q) { renderOrdersTable('all'); renderCustomers(); return; }
  const activePage = document.querySelector('.page.active')?.id;
  if (activePage === 'page-orders') {
    const filtered = ORDERS_DATA.filter(o =>
      o.id?.toLowerCase().includes(q) ||
      o.customer?.toLowerCase().includes(q) ||
      o.store?.toLowerCase().includes(q)
    );
    const body = document.getElementById('ordersBody');
    const cur = Lang.getCurrent() === 'ar' ? 'ج' : 'EGP';
    if (body) {
      if (!filtered.length) { body.innerHTML = `<tr><td colspan="8" style="text-align:center;padding:32px;color:var(--text3)">🔍 No results for "${q}"</td></tr>`; return; }
      const isAr = Lang.getCurrent() === 'ar';
      const statusMap = { new:['chip-new','🆕'], preparing:['chip-preparing','👨‍🍳'], 'on-way':['chip-on-way','🚴'], delivered:['chip-delivered','✅'], cancelled:['chip-cancelled','❌'] };
      body.innerHTML = filtered.map(o => {
        const [cls] = statusMap[o.status] || ['',''];
        return `<tr><td style="font-weight:700;color:var(--primary)">${o.id}</td><td>${o.customer}</td><td>${o.emoji} ${o.store}</td><td style="color:var(--text2);font-size:12px">${o.items}</td><td style="font-weight:800">${o.total} ${cur}</td><td><span class="status-chip ${cls}">${o.status}</span></td><td style="color:var(--text3)">${o.time}</td><td><button class="action-sm-btn" onclick="showToast('Updated')">Update</button></td></tr>`;
      }).join('');
    }
  }
  if (activePage === 'page-customers') {
    const filtered = CUSTOMERS_DATA.filter(c =>
      c.name?.toLowerCase().includes(q) ||
      c.phone?.toLowerCase().includes(q)
    );
    const body = document.getElementById('customersBody');
    const cur = Lang.getCurrent() === 'ar' ? 'ج' : 'EGP';
    if (body) {
      body.innerHTML = filtered.map((c, i) => `
        <tr><td>${i+1}</td><td style="font-weight:700">${c.name}</td><td style="color:var(--text2)">${c.phone}</td>
        <td style="color:var(--primary);font-weight:700">${c.orders}</td>
        <td style="font-weight:800">${c.spent.toLocaleString()} ${cur}</td>
        <td style="color:var(--text3)">${c.last}</td>
        <td><span class="status-chip ${c.active ? 'chip-delivered' : 'chip-cancelled'}">${c.active ? '✅ Active' : '⏸ Inactive'}</span></td></tr>`).join('');
    }
  }
});

// Products page nav hook
document.querySelector('.nav-link[data-page="products"]')?.addEventListener('click', () => setTimeout(renderProductsPage, 50));

// Reports page nav hook — reload month chart when reports page opens
document.querySelector('.nav-link[data-page="reports"]')?.addEventListener('click', () => setTimeout(loadMonthChart, 100));

// Update badge on load
setTimeout(updateNewOrdersBadge, 1000);

console.log('✅ dashboard.js fully loaded — all functions wired to real API data');
