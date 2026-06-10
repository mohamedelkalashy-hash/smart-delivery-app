// ===== INTERNATIONALIZATION (i18n) =====
// Smart Delivery – Arabic / English support

const TRANSLATIONS = {
  ar: {
    // App meta
    appName: 'سمارت ديليفري',
    appTagline: 'كل اللي تحتاجه في مكان واحد',

    // Header
    deliverTo: 'توصيل إلى',
    home: 'المنزل',

    // Search
    searchPlaceholder: 'ابحث عن مطعم أو منتج...',

    // Promo banner
    promoTag1: 'عرض اليوم',
    promoH1: 'خصم 30% على أول طلب 🎉',
    promoP1: 'استخدم كود: SMART30',
    promoBtn1: 'احصل عليه',

    promoTag2: 'سوبرماركت',
    promoH2: 'توصيل مجاني للبقالة 🛍️',
    promoP2: 'فوق 150 جنيه',
    promoBtn2: 'اطلب الآن',

    promoTag3: 'جديد',
    promoH3: 'محلات صيدليات 💊',
    promoP3: 'توصيل خلال 30 دقيقة',
    promoBtn3: 'اكتشف',

    // Categories
    catAll: '🏠 الكل',
    catRestaurant: '🍽️ مطاعم',
    catGrocery: '🛒 سوبرماركت',
    catPharmacy: '💊 صيدلية',
    catCoffee: '☕ كافيهات',
    catSweets: '🍰 حلويات',
    catElectronics: '📱 إلكترونيات',

    // Sections
    fastestDelivery: '⚡ أسرع توصيل',
    nearYou: '📍 قريب منك',
    seeAll: 'عرض الكل',

    // Bottom nav
    navHome: 'الرئيسية',
    navOrders: 'طلباتي',
    navFavorites: 'المفضلة',
    navProfile: 'حسابي',

    // Store modal
    storeName: 'اسم المحل',
    storeMin: 'دق',
    storeFree: 'مجاني',

    // Cart
    cartTitle: '🛒 سلة الطلبات',
    subtotal: 'المجموع',
    delivery: 'التوصيل',
    total: 'الإجمالي',
    currency: 'ج',
    checkoutBtn: 'تأكيد الطلب 🚀',
    emptyCart: 'السلة فارغة 🛒',

    // Order success
    orderConfirmed: 'تم تأكيد طلبك!',
    orderPreparing: 'جاري تجهيز طلبك وسيصلك خلال',
    trackReceived: 'استلام',
    trackPreparing: 'تجهيز',
    trackOnWay: 'توصيل',
    trackDelivered: 'وصل',
    backHome: 'العودة للرئيسية',
    minuteUnit: 'دقيقة',

    // Pages
    pageOrders: '📦 طلباتي',
    pageFavorites: '❤️ المفضلة',
    orderStatus_delivered: '✅ تم التوصيل',
    orderStatus_onWay: '🚴 في الطريق',
    orderStatus_preparing: '👨‍🍳 جاري التجهيز',
    reorderBtn: 'إعادة الطلب',
    noFavorites: 'مفيش مفضلة لسه',
    noFavoritesSub: 'اضغط ❤️ على أي محل تعجبك',
    noResults: 'مفيش نتائج',
    noResultsSub: 'جرب كلمة تانية',
    profileName: 'أحمد محمد',
    profilePhone: '+20 100 000 0000',
    profileLinks: [
      ['📍', 'عناويني', 'إدارة عناوين التوصيل'],
      ['💳', 'طرق الدفع', 'بطاقاتي وكاش'],
      ['🎁', 'كوبونات الخصم', 'عروض وكودات'],
      ['⭐', 'تقييماتي', 'طلباتي السابقة'],
      ['🔔', 'الإشعارات', 'إعدادات التنبيهات'],
      ['🛡️', 'الخصوصية', 'بياناتي الشخصية'],
      ['❓', 'مساعدة', 'الدعم الفني'],
      ['🚪', 'تسجيل الخروج', ''],
    ],

    // Toasts
    toastAddedToFav: 'تم الإضافة للمفضلة ❤️',
    toastRemovedFromFav: 'تم الإزالة من المفضلة',
    toastAddedToCart: (name) => `تمت الإضافة: ${name} 🛒`,
    toastDifferentStore: (store1, store2) => `سلتك تحتوي على طلب من ${store1}. هتمسحه وتبدأ من ${store2}؟`,
    toastNotif: '🔔 لديك 3 إشعارات جديدة',
    toastLocation: '📍 تحديد الموقع قريباً',

    // Store cards
    open: 'مفتوح',
    closed: 'مغلق',
    discount: (d) => `خصم ${d}`,

    // Dashboard
    dashTitle: 'لوحة التحكم - سمارت ديليفري',
    overview: 'نظرة عامة',
    orders: 'الطلبات',
    stores: 'المحلات والمطاعم',
    products: 'المنتجات والقوائم',
    customers: 'العملاء',
    drivers: 'المناديب',
    promo: 'الكوبونات',
    reports: 'التقارير',
    settings: 'الإعدادات',
    adminName: 'أدمن النظام',

    // KPI
    totalOrders: 'إجمالي الطلبات',
    todayRevenue: 'الإيرادات اليوم',
    activeCustomers: 'عملاء نشطون',
    registeredStores: 'محلات مسجلة',
    kpiChange_orders: '↑ 12% من الأمس',
    kpiChange_revenue: '↑ 8% من الأمس',
    kpiChange_customers: '↑ 5% هذا الأسبوع',
    kpiChange_stores: '↑ 3 جديد هذا الشهر',

    // Charts
    chartRevenue: '📈 إيرادات آخر 7 أيام',
    chartLast7: 'آخر 7 أيام',
    chartLast30: 'آخر 30 يوم',
    chartDist: '🥧 توزيع الطلبات',
    recentOrders: '🕐 آخر الطلبات',
    topStores: '🏆 أفضل المحلات',
    seeAllLink: 'عرض الكل',

    // Orders page
    filterAll: 'الكل',
    filterNew: 'جديد',
    filterPreparing: 'جاري التجهيز',
    filterOnWay: 'في الطريق',
    filterDelivered: 'تم التوصيل',
    filterCancelled: 'ملغي',
    colOrderNum: 'رقم الطلب',
    colCustomer: 'العميل',
    colStore: 'المحل',
    colItems: 'المنتجات',
    colTotal: 'الإجمالي',
    colStatus: 'الحالة',
    colTime: 'الوقت',
    colAction: 'إجراء',

    // Stores page
    addStorBtn: '+ إضافة محل جديد',
    filterRestaurants: 'مطاعم',
    filterGrocery: 'سوبرماركت',
    filterPharmacy: 'صيدلية',
    filterCoffee: 'كافيه',

    // Drivers page
    addDriverBtn: '+ إضافة مندوب',

    // Promo page
    addPromoBtn: '+ كوبون جديد',

    // Reports page
    reportsSales: '📊 أداء المبيعات الشهرية',
    reportsZones: '🗺️ أكثر المناطق طلبات',
    reportsExport: '📥 تصدير التقارير',
    exportPDF: '📄 PDF',
    exportExcel: '📊 Excel',
    exportCopy: '📋 نسخ',
    toastExportPDF: '📄 جاري تصدير PDF...',
    toastExportExcel: '📊 جاري تصدير Excel...',
    toastExportCopy: '📋 جاري نسخ البيانات...',

    // Settings page
    settingsTitle: '⚙️ إعدادات التطبيق',
    labelAppName: 'اسم التطبيق',
    labelDeliveryFee: 'رسوم التوصيل الافتراضية',
    labelMinOrder: 'الحد الأدنى للطلب (ج)',
    labelDeliveryTime: 'وقت التوصيل الافتراضي (دقيقة)',
    labelAcceptOrders: 'قبول طلبات جديدة',
    labelMaintenance: 'وضع الصيانة',
    saveSettings: 'حفظ الإعدادات',
    toastSaved: '✅ تم حفظ الإعدادات',
    themeTitle: '🎨 مظهر التطبيق',

    // Modal add store
    addStoreTitle: '🏪 إضافة محل جديد',
    labelStoreName: 'اسم المحل',
    placeholderStoreName: 'مثل: مطعم الشيف',
    labelStoreType: 'نوع المحل',
    optRestaurant: 'مطعم',
    optGrocery: 'سوبرماركت',
    optPharmacy: 'صيدلية',
    optCoffee: 'كافيه',
    optSweets: 'حلويات',
    labelPhone: 'رقم التليفون',
    labelAddress: 'العنوان',
    placeholderAddress: 'العنوان الكامل',
    labelFee: 'رسوم التوصيل (ج)',
    placeholderFee: '0 = مجاني',
    labelTime: 'وقت التوصيل (دق)',
    labelDesc: 'وصف المحل',
    placeholderDesc: 'وصف مختصر للمحل...',
    cancelBtn: 'إلغاء',
    saveStoreBtn: 'حفظ المحل',
    toastStoreSaved: '✅ تم إضافة المحل بنجاح',

    // Dashboard topbar
    quickSearch: 'بحث سريع...',
    viewApp: '👁️ عرض التطبيق',
    customers_col: ['#', 'الاسم', 'التليفون', 'الطلبات', 'الإنفاق', 'آخر طلب', 'الحالة'],
  },

  en: {
    // App meta
    appName: 'Smart Delivery',
    appTagline: 'Everything you need in one place',

    // Header
    deliverTo: 'Deliver to',
    home: 'Home',

    // Search
    searchPlaceholder: 'Search restaurants or products...',

    // Promo banner
    promoTag1: "Today's Deal",
    promoH1: '30% off your first order 🎉',
    promoP1: 'Use code: SMART30',
    promoBtn1: 'Grab it',

    promoTag2: 'Supermarket',
    promoH2: 'Free grocery delivery 🛍️',
    promoP2: 'Over 150 EGP',
    promoBtn2: 'Order Now',

    promoTag3: 'New',
    promoH3: 'Pharmacy stores 💊',
    promoP3: 'Delivery in 30 minutes',
    promoBtn3: 'Discover',

    // Categories
    catAll: '🏠 All',
    catRestaurant: '🍽️ Restaurants',
    catGrocery: '🛒 Supermarket',
    catPharmacy: '💊 Pharmacy',
    catCoffee: '☕ Cafés',
    catSweets: '🍰 Sweets',
    catElectronics: '📱 Electronics',

    // Sections
    fastestDelivery: '⚡ Fastest Delivery',
    nearYou: '📍 Near You',
    seeAll: 'See All',

    // Bottom nav
    navHome: 'Home',
    navOrders: 'Orders',
    navFavorites: 'Favorites',
    navProfile: 'Profile',

    // Store modal
    storeName: 'Store name',
    storeMin: 'min',
    storeFree: 'Free',

    // Cart
    cartTitle: '🛒 Your Cart',
    subtotal: 'Subtotal',
    delivery: 'Delivery',
    total: 'Total',
    currency: 'EGP',
    checkoutBtn: 'Place Order 🚀',
    emptyCart: 'Your cart is empty 🛒',

    // Order success
    orderConfirmed: 'Order Confirmed!',
    orderPreparing: 'Your order is being prepared and will arrive in',
    trackReceived: 'Received',
    trackPreparing: 'Preparing',
    trackOnWay: 'On the way',
    trackDelivered: 'Delivered',
    backHome: 'Back to Home',
    minuteUnit: 'minutes',

    // Pages
    pageOrders: '📦 My Orders',
    pageFavorites: '❤️ Favorites',
    orderStatus_delivered: '✅ Delivered',
    orderStatus_onWay: '🚴 On the way',
    orderStatus_preparing: '👨‍🍳 Preparing',
    reorderBtn: 'Reorder',
    noFavorites: 'No favorites yet',
    noFavoritesSub: 'Tap ❤️ on any store you like',
    noResults: 'No results found',
    noResultsSub: 'Try a different word',
    profileName: 'Ahmed Mohamed',
    profilePhone: '+20 100 000 0000',
    profileLinks: [
      ['📍', 'My Addresses', 'Manage delivery addresses'],
      ['💳', 'Payment Methods', 'My cards & cash'],
      ['🎁', 'Discount Coupons', 'Offers & codes'],
      ['⭐', 'My Reviews', 'Previous orders'],
      ['🔔', 'Notifications', 'Alert settings'],
      ['🛡️', 'Privacy', 'My personal data'],
      ['❓', 'Help', 'Support center'],
      ['🚪', 'Sign Out', ''],
    ],

    // Toasts
    toastAddedToFav: 'Added to favorites ❤️',
    toastRemovedFromFav: 'Removed from favorites',
    toastAddedToCart: (name) => `Added: ${name} 🛒`,
    toastDifferentStore: (store1, store2) => `Your cart has items from ${store1}. Clear it and start from ${store2}?`,
    toastNotif: '🔔 You have 3 new notifications',
    toastLocation: '📍 Location coming soon',

    // Store cards
    open: 'Open',
    closed: 'Closed',
    discount: (d) => `${d} OFF`,

    // Dashboard
    dashTitle: 'Dashboard - Smart Delivery',
    overview: 'Overview',
    orders: 'Orders',
    stores: 'Stores & Restaurants',
    products: 'Products & Menus',
    customers: 'Customers',
    drivers: 'Drivers',
    promo: 'Coupons',
    reports: 'Reports',
    settings: 'Settings',
    adminName: 'System Admin',

    // KPI
    totalOrders: 'Total Orders',
    todayRevenue: "Today's Revenue",
    activeCustomers: 'Active Customers',
    registeredStores: 'Registered Stores',
    kpiChange_orders: '↑ 12% from yesterday',
    kpiChange_revenue: '↑ 8% from yesterday',
    kpiChange_customers: '↑ 5% this week',
    kpiChange_stores: '↑ 3 new this month',

    // Charts
    chartRevenue: '📈 Revenue – Last 7 Days',
    chartLast7: 'Last 7 days',
    chartLast30: 'Last 30 days',
    chartDist: '🥧 Order Distribution',
    recentOrders: '🕐 Recent Orders',
    topStores: '🏆 Top Stores',
    seeAllLink: 'See All',

    // Orders page
    filterAll: 'All',
    filterNew: 'New',
    filterPreparing: 'Preparing',
    filterOnWay: 'On the Way',
    filterDelivered: 'Delivered',
    filterCancelled: 'Cancelled',
    colOrderNum: 'Order #',
    colCustomer: 'Customer',
    colStore: 'Store',
    colItems: 'Items',
    colTotal: 'Total',
    colStatus: 'Status',
    colTime: 'Time',
    colAction: 'Action',

    // Stores page
    addStorBtn: '+ Add New Store',
    filterRestaurants: 'Restaurants',
    filterGrocery: 'Supermarket',
    filterPharmacy: 'Pharmacy',
    filterCoffee: 'Café',

    // Drivers page
    addDriverBtn: '+ Add Driver',

    // Promo page
    addPromoBtn: '+ New Coupon',

    // Reports page
    reportsSales: '📊 Monthly Sales Performance',
    reportsZones: '🗺️ Most Ordered Zones',
    reportsExport: '📥 Export Reports',
    exportPDF: '📄 PDF',
    exportExcel: '📊 Excel',
    exportCopy: '📋 Copy',
    toastExportPDF: '📄 Exporting PDF...',
    toastExportExcel: '📊 Exporting Excel...',
    toastExportCopy: '📋 Copying data...',

    // Settings page
    settingsTitle: '⚙️ App Settings',
    labelAppName: 'App Name',
    labelDeliveryFee: 'Default Delivery Fee',
    labelMinOrder: 'Minimum Order (EGP)',
    labelDeliveryTime: 'Default Delivery Time (min)',
    labelAcceptOrders: 'Accept New Orders',
    labelMaintenance: 'Maintenance Mode',
    saveSettings: 'Save Settings',
    toastSaved: '✅ Settings saved',
    themeTitle: '🎨 App Theme',

    // Modal add store
    addStoreTitle: '🏪 Add New Store',
    labelStoreName: 'Store Name',
    placeholderStoreName: 'e.g., Chef\'s Restaurant',
    labelStoreType: 'Store Type',
    optRestaurant: 'Restaurant',
    optGrocery: 'Supermarket',
    optPharmacy: 'Pharmacy',
    optCoffee: 'Café',
    optSweets: 'Sweets',
    labelPhone: 'Phone Number',
    labelAddress: 'Address',
    placeholderAddress: 'Full address',
    labelFee: 'Delivery Fee (EGP)',
    placeholderFee: '0 = Free',
    labelTime: 'Delivery Time (min)',
    labelDesc: 'Store Description',
    placeholderDesc: 'Brief description of the store...',
    cancelBtn: 'Cancel',
    saveStoreBtn: 'Save Store',
    toastStoreSaved: '✅ Store added successfully',

    // Dashboard topbar
    quickSearch: 'Quick search...',
    viewApp: '👁️ View App',
    customers_col: ['#', 'Name', 'Phone', 'Orders', 'Spending', 'Last Order', 'Status'],
  }
};

// ===== LANGUAGE MANAGER =====
const Lang = (() => {
  let current = localStorage.getItem('sdLang') || 'en';

  function get(key, ...args) {
    const t = TRANSLATIONS[current];
    if (!t) return key;
    const val = t[key];
    if (typeof val === 'function') return val(...args);
    return val !== undefined ? val : (TRANSLATIONS['ar'][key] || key);
  }

  function set(lang) {
    current = lang;
    localStorage.setItem('sdLang', lang);
    applyDir();
  }

  function getCurrent() { return current; }

  function applyDir() {
    const isAr = current === 'ar';
    document.documentElement.lang = current;
    document.documentElement.dir = isAr ? 'rtl' : 'ltr';
    // update toggle buttons on both pages
    document.querySelectorAll('.lang-toggle').forEach(btn => {
      btn.textContent = isAr ? '🌐 EN' : '🌐 عر';
      btn.title = isAr ? 'Switch to English' : 'التبديل للعربية';
    });
  }

  return { get, set, getCurrent, applyDir };
})();
