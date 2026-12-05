export const API_BASE = 'http://localhost:8080/SmartFoodCourtAPI/api';
export const REAL_UPI = 'dhanuugkwd20@oksbi';
export const REAL_PAYEE = 'Dhanashree Gaikwad';
export const LIVE_URL = 'https://dhanashreegaikwad3101-coder.github.io/smart-food-court/';

export const FOOD_IMAGES = {
  Burgers: 'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=400&q=80',
  'French Fries': 'https://images.unsplash.com/photo-1576107232684-1279f390859f?w=400&q=80',
  Pizzas: 'https://images.unsplash.com/photo-1513104890138-7c749659a591?w=400&q=80',
  'Garlic Breads': 'https://images.unsplash.com/photo-1619535860434-ba1d8fa12536?w=400&q=80',
  Momos: 'https://images.unsplash.com/photo-1625220194771-7ebdea0b70b9?w=400&q=80',
  Chinese: 'https://images.unsplash.com/photo-1585032226651-759b368d7246?w=400&q=80',
  'Ice Cream': 'https://images.unsplash.com/photo-1563805042-7684c019e1cb?w=400&q=80',
  Desserts: 'https://images.unsplash.com/photo-1562376552-0d160a2f238d?w=400&q=80',
  Rolls: 'https://images.unsplash.com/photo-1626700051175-6818013e1d4f?w=400&q=80',
  Beverages: 'https://images.unsplash.com/photo-1461023058943-07fcbe16d735?w=400&q=80',
};

export const FALLBACK_OUTLETS = [
  { outletId: 1, name: 'Burger Hub', rating: 4.8, activeOrdersCount: 2, img: FOOD_IMAGES.Burgers },
  { outletId: 2, name: 'Pizza Corner', rating: 4.7, activeOrdersCount: 1, img: FOOD_IMAGES.Pizzas },
  { outletId: 3, name: 'Asian Wok', rating: 4.9, activeOrdersCount: 3, img: FOOD_IMAGES.Momos },
  { outletId: 4, name: 'Cool Treats', rating: 4.8, activeOrdersCount: 0, img: FOOD_IMAGES['Ice Cream'] },
  { outletId: 5, name: 'Roll Express', rating: 4.6, activeOrdersCount: 1, img: FOOD_IMAGES.Rolls },
  { outletId: 6, name: 'Beverage Point', rating: 4.7, activeOrdersCount: 0, img: FOOD_IMAGES.Beverages },
];

export const FALLBACK_MENU = [
  { itemId: 1, outletId: 1, outletName: 'Burger Hub', category: 'Burgers', itemName: 'Classic Veg Cheese Burger', price: 149, stockQty: 25, totalOrdered: 112 },
  { itemId: 2, outletId: 1, outletName: 'Burger Hub', category: 'Burgers', itemName: 'Crispy Chicken Zinger Burger', price: 189, stockQty: 18, totalOrdered: 140 },
  { itemId: 3, outletId: 1, outletName: 'Burger Hub', category: 'French Fries', itemName: 'Peri Peri French Fries', price: 99, stockQty: 4, totalOrdered: 98 },
  { itemId: 4, outletId: 2, outletName: 'Pizza Corner', category: 'Pizzas', itemName: 'Margherita Cheese Pizza', price: 249, stockQty: 15, totalOrdered: 105 },
  { itemId: 5, outletId: 2, outletName: 'Pizza Corner', category: 'Pizzas', itemName: 'BBQ Chicken Pepperoni Pizza', price: 319, stockQty: 12, totalOrdered: 120 },
  { itemId: 6, outletId: 3, outletName: 'Asian Wok', category: 'Momos', itemName: 'Steamed Veg Momos (8 pcs)', price: 119, stockQty: 30, totalOrdered: 135 },
  { itemId: 7, outletId: 3, outletName: 'Asian Wok', category: 'Momos', itemName: 'Paneer Tikka Tandoori Momos (8 pcs)', price: 159, stockQty: 22, totalOrdered: 118 },
  { itemId: 8, outletId: 3, outletName: 'Asian Wok', category: 'Momos', itemName: 'Crispy Veg Kurkure Momos (8 pcs)', price: 149, stockQty: 20, totalOrdered: 112 },
  { itemId: 9, outletId: 3, outletName: 'Asian Wok', category: 'Momos', itemName: 'Steamed Chicken Momos (8 pcs)', price: 139, stockQty: 28, totalOrdered: 148 },
  { itemId: 10, outletId: 3, outletName: 'Asian Wok', category: 'Momos', itemName: 'Peri-Peri Fried Chicken Momos (8 pcs)', price: 169, stockQty: 18, totalOrdered: 125 },
  { itemId: 11, outletId: 3, outletName: 'Asian Wok', category: 'Momos', itemName: 'Tandoori Chicken Malai Momos (8 pcs)', price: 189, stockQty: 15, totalOrdered: 132 },
  { itemId: 12, outletId: 3, outletName: 'Asian Wok', category: 'Chinese', itemName: 'Veg Hakka Noodles', price: 169, stockQty: 22, totalOrdered: 115 },
  { itemId: 13, outletId: 4, outletName: 'Cool Treats', category: 'Ice Cream', itemName: 'Belgian Dark Chocolate Sundae', price: 149, stockQty: 30, totalOrdered: 96 },
  { itemId: 14, outletId: 5, outletName: 'Roll Express', category: 'Rolls', itemName: 'Paneer Tikka Kathi Roll', price: 159, stockQty: 19, totalOrdered: 108 },
  { itemId: 15, outletId: 6, outletName: 'Beverage Point', category: 'Beverages', itemName: 'Classic Cold Coffee', price: 129, stockQty: 35, totalOrdered: 118 },
];

export const DEFAULT_PROFILES = [
  { outletId: 0, outletLabel: 'Central Food Court', merchantName: 'Dhanashree Gaikwad (Food Court Central)', upiId: 'foodcourt.central@oksbi', bankName: 'SBI Central Escrow', accountNumber: 'XXXX-6945', ifscCode: 'SBIN0001892' },
  { outletId: 1, outletLabel: 'Burger Hub', merchantName: 'Dhanashree Gaikwad — Burger Hub', upiId: 'burgerhub.sfc@oksbi', bankName: 'SBI (Burger Hub A/C)', accountNumber: 'XXXX-1041', ifscCode: 'SBIN0001892' },
  { outletId: 2, outletLabel: 'Pizza Corner', merchantName: 'Dhanashree Gaikwad — Pizza Corner', upiId: 'pizzacorner.sfc@oksbi', bankName: 'SBI (Pizza Corner A/C)', accountNumber: 'XXXX-2082', ifscCode: 'SBIN0001892' },
  { outletId: 3, outletLabel: 'Asian Wok', merchantName: 'Dhanashree Gaikwad — Asian Wok', upiId: 'asianwok.sfc@oksbi', bankName: 'SBI (Asian Wok A/C)', accountNumber: 'XXXX-3093', ifscCode: 'SBIN0001892' },
  { outletId: 4, outletLabel: 'Cool Treats', merchantName: 'Dhanashree Gaikwad — Cool Treats', upiId: 'cooltreats.sfc@oksbi', bankName: 'SBI (Cool Treats A/C)', accountNumber: 'XXXX-4014', ifscCode: 'SBIN0001892' },
  { outletId: 5, outletLabel: 'Roll Express', merchantName: 'Dhanashree Gaikwad — Roll Express', upiId: 'rollexpress.sfc@oksbi', bankName: 'SBI (Roll Express A/C)', accountNumber: 'XXXX-5025', ifscCode: 'SBIN0001892' },
  { outletId: 6, outletLabel: 'Beverage Point', merchantName: 'Dhanashree Gaikwad — Beverage Point', upiId: 'beveragepoint.sfc@oksbi', bankName: 'SBI (Beverage Point A/C)', accountNumber: 'XXXX-6036', ifscCode: 'SBIN0001892' },
];

export const getRealPaymentQr = (amount, note) =>
  `https://api.qrserver.com/v1/create-qr-code/?size=220x220&margin=8&data=${encodeURIComponent(
    `upi://pay?pa=${REAL_UPI}&pn=${encodeURIComponent(REAL_PAYEE)}&am=${Math.max(1, amount).toFixed(2)}&cu=INR&tn=${encodeURIComponent(note)}`
  )}`;

export const getRealTableQr = (tableNum) =>
  `https://api.qrserver.com/v1/create-qr-code/?size=200x200&margin=8&data=${encodeURIComponent(`${LIVE_URL}?table=${tableNum}`)}`;

export const playChime = () => {
  try {
    const ctx = new (window.AudioContext || window.webkitAudioContext)();
    const osc = ctx.createOscillator();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(880, ctx.currentTime);
    osc.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 0.18);
  } catch { /* Ignore */ }
};