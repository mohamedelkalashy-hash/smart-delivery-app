// ===== STORES & MENU DATA =====
const STORES = [
  // RESTAURANTS
  { id: 1, name: "كنتاكي مصر", emoji: "🍗", category: "restaurant", cuisine: "وجبات سريعة", rating: 4.7, time: "20-30 دق", fee: "مجاني", open: true, discount: "20%", featured: true,
    menu: [
      { id: 101, name: "زنجر كلاسيك", desc: "دجاج مقرمش بالصوص الخاص", price: 89, emoji: "🍗", cat: "وجبات" },
      { id: 102, name: "وجبة عيلة", desc: "8 قطع دجاج + بطاطس + مشروبات", price: 259, emoji: "🪣", cat: "وجبات" },
      { id: 103, name: "بطاطس كبير", desc: "بطاطس مقلية مقرمشة", price: 35, emoji: "🍟", cat: "إضافات" },
      { id: 104, name: "بيبسي", desc: "مشروب غازي 500مل", price: 20, emoji: "🥤", cat: "مشروبات" },
    ]
  },
  { id: 2, name: "مطعم الشيف", emoji: "🍛", category: "restaurant", cuisine: "أكلات مصرية", rating: 4.9, time: "30-45 دق", fee: "10 ج", open: true, discount: null, featured: true,
    menu: [
      { id: 201, name: "كشري مصري", desc: "كشري بالصوص والدقة والبصل المقلي", price: 45, emoji: "🍲", cat: "أطباق رئيسية" },
      { id: 202, name: "فراخ مشوية", desc: "فراخ مشوية بالأعشاب مع سلطة", price: 120, emoji: "🍗", cat: "أطباق رئيسية" },
      { id: 203, name: "حمص بالطحينة", desc: "حمص كريمي بالطحينة والزيت", price: 30, emoji: "🥙", cat: "مقبلات" },
    ]
  },
  { id: 3, name: "بيتزا هت", emoji: "🍕", category: "restaurant", cuisine: "بيتزا", rating: 4.5, time: "35-50 دق", fee: "15 ج", open: true, discount: "15%", featured: false,
    menu: [
      { id: 301, name: "بيتزا مارغريتا", desc: "صلصة طماطم وجبن موزاريلا", price: 130, emoji: "🍕", cat: "بيتزا" },
      { id: 302, name: "بيتزا سبيشل", desc: "دجاج ورانش وخضار", price: 160, emoji: "🍕", cat: "بيتزا" },
      { id: 303, name: "باستا ألفريدو", desc: "معكرونة بصوص كريم وجبن", price: 95, emoji: "🍝", cat: "معكرونة" },
    ]
  },
  { id: 4, name: "برجر كينج", emoji: "🍔", category: "restaurant", cuisine: "برجر", rating: 4.6, time: "25-35 دق", fee: "مجاني", open: false, discount: null, featured: false,
    menu: [
      { id: 401, name: "وابار مشوي", desc: "برجر لهب كبير بالجبن والبيكون", price: 115, emoji: "🍔", cat: "برجر" },
      { id: 402, name: "تشيكن رويال", desc: "ساندوتش دجاج كريمي", price: 89, emoji: "🥪", cat: "ساندوتشات" },
    ]
  },

  // GROCERY
  { id: 5, name: "كارفور إكسبريس", emoji: "🛒", category: "grocery", cuisine: "سوبرماركت", rating: 4.3, time: "45-60 دق", fee: "20 ج", open: true, discount: null, featured: true,
    menu: [
      { id: 501, name: "حليب أبو قوس 1L", desc: "حليب كامل الدسم", price: 32, emoji: "🥛", cat: "ألبان" },
      { id: 502, name: "خبز توست", desc: "رغيف توست أبيض 500جم", price: 15, emoji: "🍞", cat: "مخبوزات" },
      { id: 503, name: "بيض طازج 30 حبة", desc: "بيض أبيض طازج", price: 65, emoji: "🥚", cat: "بروتين" },
      { id: 504, name: "موز كيلو", desc: "موز طازج", price: 22, emoji: "🍌", cat: "فاكهة" },
    ]
  },
  { id: 6, name: "سبينس", emoji: "🏪", category: "grocery", cuisine: "سوبرماركت", rating: 4.5, time: "40-55 دق", fee: "15 ج", open: true, discount: "10%", featured: false,
    menu: [
      { id: 601, name: "عصير تروبيكانا", desc: "عصير برتقال طبيعي 1L", price: 45, emoji: "🍊", cat: "مشروبات" },
      { id: 602, name: "جبن فيلادلفيا", desc: "جبن كريم 200جم", price: 55, emoji: "🧀", cat: "ألبان" },
    ]
  },

  // PHARMACY
  { id: 7, name: "صيدلية النجم", emoji: "💊", category: "pharmacy", cuisine: "صيدلية", rating: 4.8, time: "20-30 دق", fee: "مجاني", open: true, discount: null, featured: true,
    menu: [
      { id: 701, name: "باراسيتامول 500mg", desc: "مسكن ألم وخافض حرارة", price: 15, emoji: "💊", cat: "مسكنات" },
      { id: 702, name: "فيتامين C 1000mg", desc: "مكمل غذائي 30 قرص", price: 85, emoji: "🍋", cat: "فيتامينات" },
      { id: 703, name: "كريم ترطيب", desc: "كريم مرطب للبشرة الجافة", price: 120, emoji: "🧴", cat: "عناية" },
    ]
  },

  // COFFEE
  { id: 8, name: "ستاربكس", emoji: "☕", category: "coffee", cuisine: "كافيه", rating: 4.6, time: "25-35 دق", fee: "15 ج", open: true, discount: null, featured: true,
    menu: [
      { id: 801, name: "لاتيه كراميل", desc: "قهوة لاتيه بالكراميل والكريمة", price: 95, emoji: "☕", cat: "قهوة" },
      { id: 802, name: "فرابتشينو موكا", desc: "مشروب بارد بالشوكولا", price: 110, emoji: "🥤", cat: "مشروبات باردة" },
      { id: 803, name: "كيك ريد فيلفيت", desc: "كيك مخملي بالكريم", price: 75, emoji: "🍰", cat: "حلويات" },
    ]
  },

  // SWEETS
  { id: 9, name: "حلويات النيل", emoji: "🍰", category: "sweets", cuisine: "حلويات", rating: 4.7, time: "30-40 دق", fee: "10 ج", open: true, discount: "25%", featured: false,
    menu: [
      { id: 901, name: "كنافة بالجبن", desc: "كنافة طازجة بجبن وقطر", price: 75, emoji: "🍯", cat: "شرقية" },
      { id: 902, name: "تشيز كيك", desc: "تشيز كيك بالتوت الأزرق", price: 90, emoji: "🍰", cat: "كيك" },
      { id: 903, name: "بسبوسة", desc: "بسبوسة بالجوز والقطر", price: 40, emoji: "🍮", cat: "شرقية" },
    ]
  },
];

const DEMO_ORDERS = [
  { id: "ORD-001", store: "كنتاكي مصر", emoji: "🍗", items: "زنجر كلاسيك × 2، بيبسي × 1", total: 198, date: "اليوم 2:30م", status: "delivered" },
  { id: "ORD-002", store: "ستاربكس", emoji: "☕", items: "لاتيه كراميل × 1، كيك ريد فيلفيت × 1", total: 170, date: "أمس 5:00م", status: "delivered" },
  { id: "ORD-003", store: "كارفور إكسبريس", emoji: "🛒", items: "حليب، بيض، خبز توست", total: 112, date: "3 يونيو", status: "delivered" },
];
