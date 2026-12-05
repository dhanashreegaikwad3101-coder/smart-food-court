export const API_BASE = 'http://localhost:8080/SmartFoodCourtAPI/api';
export const REAL_UPI = 'dhanuugkwd20@oksbi';
export const REAL_PAYEE = 'Dhanashree Gaikwad';
export const LIVE_URL = 'https://dhanashreegaikwad3101-coder.github.io/smart-food-court/';

export const ITEM_IMAGES = {
  // Burgers (Distinct Veg vs Chicken)
  vegBurger: 'https://images.unsplash.com/photo-1550547660-d9450f859349?w=500&q=80',
  chickenBurger: 'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=500&q=80',
  fries: 'https://images.unsplash.com/photo-1576107232684-1279f390859f?w=500&q=80',
  // Pizzas
  margherita: 'https://images.unsplash.com/photo-1574071318508-1cdbab80d002?w=500&q=80',
  chickenPizza: 'https://images.unsplash.com/photo-1628840042765-356cda07504e?w=500&q=80',
  garlicBread: 'https://images.unsplash.com/photo-1619535860434-ba1d8fa12536?w=500&q=80',
  // Momos (Distinct Steamed, Tandoori, Fried)
  steamedMomos: 'https://images.unsplash.com/photo-1625220194771-7ebdea0b70b9?w=500&q=80',
  tandooriMomos: 'https://images.unsplash.com/photo-1534422298391-e4f8c172dddb?w=500&q=80',
  friedMomos: 'https://images.unsplash.com/photo-1496116218417-1a781b1c416c?w=500&q=80',
  // Asian Wok
  noodles: 'https://images.unsplash.com/photo-1585032226651-759b368d7246?w=500&q=80',
  friedRice: 'https://images.unsplash.com/photo-1603133872878-684f208fb84b?w=500&q=80',
  // Cool Cream
  chocolateIceCream: 'https://images.unsplash.com/photo-1563805042-7684c019e1cb?w=500&q=80',
  strawberryIceCream: 'https://images.unsplash.com/photo-1497034825429-c343d7c6a68f?w=500&q=80',
  waffle: 'https://images.unsplash.com/photo-1562376552-0d160a2f238d?w=500&q=80',
  // Rolls Nation
  paneerRoll: 'https://images.unsplash.com/photo-1626700051175-6818013e1d4f?w=500&q=80',
  chickenRoll: 'https://images.unsplash.com/photo-1633321702518-7feccafb94d5?w=500&q=80',
};

export const OUTLET_IMAGES_BY_ID = {
  1: ITEM_IMAGES.vegBurger,
  2: ITEM_IMAGES.margherita,
  3: ITEM_IMAGES.noodles,
  4: ITEM_IMAGES.chocolateIceCream,
  5: ITEM_IMAGES.paneerRoll,
  6: ITEM_IMAGES.steamedMomos,
};

export const FALLBACK_OUTLETS = [
  { outletId: 1, name: 'Burger Cafe', rating: 4.8, activeOrdersCount: 2, img: ITEM_IMAGES.vegBurger, tag: 'Gourmet Burgers & Fries' },
  { outletId: 2, name: 'Pizza Place', rating: 4.7, activeOrdersCount: 1, img: ITEM_IMAGES.margherita, tag: 'Wood-Fired Pizzas' },
  { outletId: 3, name: 'Asian Wok', rating: 4.8, activeOrdersCount: 2, img: ITEM_IMAGES.noodles, tag: 'Wok Noodles & Fried Rice' },
  { outletId: 4, name: 'Cool Cream', rating: 4.9, activeOrdersCount: 0, img: ITEM_IMAGES.chocolateIceCream, tag: 'Artisanal Ice Creams' },
  { outletId: 5, name: 'Rolls Nation', rating: 4.6, activeOrdersCount: 1, img: ITEM_IMAGES.paneerRoll, tag: 'Stuffed Kathi Rolls' },
  { outletId: 6, name: 'Momo Junction', rating: 4.9, activeOrdersCount: 1, img: ITEM_IMAGES.steamedMomos, tag: 'Steamed & Tandoori Momos' },
];

export const FALLBACK_MENU = [
  // 1. Burger Cafe
  { itemId: 1, outletId: 1, outletName: 'Burger Cafe', category: 'Burgers', itemName: 'Classic Aloo Tikki & Cheese Burger', price: 149, stockQty: 25, img: ITEM_IMAGES.vegBurger },
  { itemId: 2, outletId: 1, outletName: 'Burger Cafe', category: 'Burgers', itemName: 'Crispy Chicken Zinger Burger', price: 189, stockQty: 18, img: ITEM_IMAGES.chickenBurger },
  { itemId: 3, outletId: 1, outletName: 'Burger Cafe', category: 'Sides', itemName: 'Peri Peri French Fries', price: 99, stockQty: 20, img: ITEM_IMAGES.fries },
  // 2. Pizza Place
  { itemId: 4, outletId: 2, outletName: 'Pizza Place', category: 'Pizzas', itemName: 'Margherita Basil Cheese Pizza', price: 249, stockQty: 15, img: ITEM_IMAGES.margherita },
  { itemId: 5, outletId: 2, outletName: 'Pizza Place', category: 'Pizzas', itemName: 'BBQ Chicken Pepperoni Pizza', price: 319, stockQty: 12, img: ITEM_IMAGES.chickenPizza },
  { itemId: 6, outletId: 2, outletName: 'Pizza Place', category: 'Sides', itemName: 'Stuffed Cheese Garlic Bread', price: 139, stockQty: 20, img: ITEM_IMAGES.garlicBread },
  // 3. Asian Wok
  { itemId: 7, outletId: 3, outletName: 'Asian Wok', category: 'Noodles', itemName: 'Veg Hakka Schezwan Noodles', price: 169, stockQty: 22, img: ITEM_IMAGES.noodles },
  { itemId: 8, outletId: 3, outletName: 'Asian Wok', category: 'Rice', itemName: 'Chicken Burnt Garlic Fried Rice', price: 199, stockQty: 16, img: ITEM_IMAGES.friedRice },
  // 4. Cool Cream
  { itemId: 9, outletId: 4, outletName: 'Cool Cream', category: 'Ice Cream', itemName: 'Belgian Dark Chocolate Sundae', price: 149, stockQty: 30, img: ITEM_IMAGES.chocolateIceCream },
  { itemId: 10, outletId: 4, outletName: 'Cool Cream', category: 'Ice Cream', itemName: 'Fresh Strawberry Scoop Trio', price: 129, stockQty: 25, img: ITEM_IMAGES.strawberryIceCream },
  { itemId: 11, outletId: 4, outletName: 'Cool Cream', category: 'Waffles', itemName: 'Nutella Crunch Ice Cream Waffle', price: 179, stockQty: 14, img: ITEM_IMAGES.waffle },
  // 5. Rolls Nation
  { itemId: 12, outletId: 5, outletName: 'Rolls Nation', category: 'Rolls', itemName: 'Paneer Tikka Masala Kathi Roll', price: 159, stockQty: 19, img: ITEM_IMAGES.paneerRoll },
  { itemId: 13, outletId: 5, outletName: 'Rolls Nation', category: 'Rolls', itemName: 'Double Egg Chicken Bhuna Roll', price: 189, stockQty: 14, img: ITEM_IMAGES.chickenRoll },
  // 6. Momo Junction
  { itemId: 14, outletId: 6, outletName: 'Momo Junction', category: 'Steamed Momos', itemName: 'Steamed Veg Darjeeling Momos (8 pcs)', price: 119, stockQty: 30, img: ITEM_IMAGES.steamedMomos },
  { itemId: 15, outletId: 6, outletName: 'Momo Junction', category: 'Tandoori Momos', itemName: 'Paneer Tikka Tandoori Momos (8 pcs)', price: 159, stockQty: 22, img: ITEM_IMAGES.tandooriMomos },
  { itemId: 16, outletId: 6, outletName: 'Momo Junction', category: 'Fried Momos', itemName: 'Crispy Veg Kurkure Momos (8 pcs)', price: 149, stockQty: 20, img: ITEM_IMAGES.friedMomos },
  { itemId: 17, outletId: 6, outletName: 'Momo Junction', category: 'Steamed Momos', itemName: 'Steamed Juicy Chicken Momos (8 pcs)', price: 139, stockQty: 28, img: ITEM_IMAGES.steamedMomos },
  { itemId: 18, outletId: 6, outletName: 'Momo Junction', category: 'Tandoori Momos', itemName: 'Tandoori Chicken Malai Momos (8 pcs)', price: 189, stockQty: 15, img: ITEM_IMAGES.tandooriMomos },
  { itemId: 19, outletId: 6, outletName: 'Momo Junction', category: 'Fried Momos', itemName: 'Peri-Peri Fried Chicken Momos (8 pcs)', price: 169, stockQty: 18, img: ITEM_IMAGES.friedMomos },
];

export const PROMO_SLIDES = [
  { badge: 'FLAT 25% OFF', title: 'Momo Junction Fest', sub: 'Use Foodie Coins on Steamed & Tandoori Momos', bg: 'linear-gradient(135deg, #141416 0%, #ff5722 140%)', img: ITEM_IMAGES.steamedMomos },
  { badge: 'COMBO DEAL', title: 'Burger Cafe + Fries', sub: 'Earn 2X Foodie Coins on every Dine-In order', bg: 'linear-gradient(135deg, #1e1b4b 0%, #e11d48 140%)', img: ITEM_IMAGES.vegBurger },
  { badge: 'SWEET TREAT', title: 'Cool Cream Sundaes', sub: 'Flat ₹30 OFF with Loyalty Discount Points', bg: 'linear-gradient(135deg, #064e3b 0%, #f59e0b 140%)', img: ITEM_IMAGES.chocolateIceCream },
];

export const DEFAULT_PROFILES = [
  { outletId: 0, outletLabel: 'Central Food Court', merchantName: 'Dhanashree Gaikwad (Food Court Central)', upiId: 'foodcourt.central@oksbi', bankName: 'SBI Central Escrow', accountNumber: 'XXXX-6945', ifscCode: 'SBIN0001892' },
  { outletId: 1, outletLabel: 'Burger Cafe', merchantName: 'Dhanashree Gaikwad — Burger Cafe', upiId: 'burgercafe.sfc@oksbi', bankName: 'SBI (Burger Cafe A/C)', accountNumber: 'XXXX-1041', ifscCode: 'SBIN0001892' },
  { outletId: 2, outletLabel: 'Pizza Place', merchantName: 'Dhanashree Gaikwad — Pizza Place', upiId: 'pizzaplace.sfc@oksbi', bankName: 'SBI (Pizza Place A/C)', accountNumber: 'XXXX-2082', ifscCode: 'SBIN0001892' },
  { outletId: 3, outletLabel: 'Asian Wok', merchantName: 'Dhanashree Gaikwad — Asian Wok', upiId: 'asianwok.sfc@oksbi', bankName: 'SBI (Asian Wok A/C)', accountNumber: 'XXXX-3093', ifscCode: 'SBIN0001892' },
  { outletId: 4, outletLabel: 'Cool Cream', merchantName: 'Dhanashree Gaikwad — Cool Cream', upiId: 'coolcream.sfc@oksbi', bankName: 'SBI (Cool Cream A/C)', accountNumber: 'XXXX-4014', ifscCode: 'SBIN0001892' },
  { outletId: 5, outletLabel: 'Rolls Nation', merchantName: 'Dhanashree Gaikwad — Rolls Nation', upiId: 'rollsnation.sfc@oksbi', bankName: 'SBI (Rolls Nation A/C)', accountNumber: 'XXXX-5025', ifscCode: 'SBIN0001892' },
  { outletId: 6, outletLabel: 'Momo Junction', merchantName: 'Dhanashree Gaikwad — Momo Junction', upiId: 'momojunction.sfc@oksbi', bankName: 'SBI (Momo Junction A/C)', accountNumber: 'XXXX-6036', ifscCode: 'SBIN0001892' },
];

export const getFoodImage = (item) => {
  if (item.img) return item.img;
  const n = (item.itemName || '').toLowerCase();
  if (n.includes('tandoori') && n.includes('momo')) return ITEM_IMAGES.tandooriMomos;
  if ((n.includes('fried') || n.includes('kurkure')) && n.includes('momo')) return ITEM_IMAGES.friedMomos;
  if (n.includes('momo')) return ITEM_IMAGES.steamedMomos;
  if (n.includes('chicken') && n.includes('burger')) return ITEM_IMAGES.chickenBurger;
  if (n.includes('burger')) return ITEM_IMAGES.vegBurger;
  if (n.includes('fries')) return ITEM_IMAGES.fries;
  if ((n.includes('chicken') || n.includes('pepperoni')) && n.includes('pizza')) return ITEM_IMAGES.chickenPizza;
  if (n.includes('pizza')) return ITEM_IMAGES.margherita;
  if (n.includes('garlic')) return ITEM_IMAGES.garlicBread;
  if (n.includes('noodle')) return ITEM_IMAGES.noodles;
  if (n.includes('rice')) return ITEM_IMAGES.friedRice;
  if (n.includes('strawberry')) return ITEM_IMAGES.strawberryIceCream;
  if (n.includes('waffle')) return ITEM_IMAGES.waffle;
  if (n.includes('ice cream') || n.includes('sundae')) return ITEM_IMAGES.chocolateIceCream;
  if ((n.includes('chicken') || n.includes('egg')) && n.includes('roll')) return ITEM_IMAGES.chickenRoll;
  if (n.includes('roll')) return ITEM_IMAGES.paneerRoll;
  return ITEM_IMAGES.steamedMomos;
};
export const API_BASE = 'http://localhost:8080/SmartFoodCourtAPI/api';
export const REAL_UPI = 'dhanuugkwd20@oksbi';
export const REAL_PAYEE = 'Dhanashree Gaikwad';
export const LIVE_URL = 'https://dhanashreegaikwad3101-coder.github.io/smart-food-court/';

export const ITEM_IMAGES = {
  // 1. Burger Cafe (Distinct Veg vs Double Mutton, Salted vs Peri-Peri, Brownie, Cold Coffee)
  vegBurger: 'https://images.unsplash.com/photo-1550547660-d9450f859349?w=500&q=80',
  muttonSmashBurger: 'https://images.unsplash.com/photo-1594212699903-ec8a3eca50f5?w=500&q=80',
  saltedFries: 'https://images.unsplash.com/photo-1573080496219-bb080dd4f877?w=500&q=80',
  periPeriFries: 'https://images.unsplash.com/photo-1630384060421-cb20d0e0649d?w=500&q=80',
  chocoLavaBrownie: 'https://images.unsplash.com/photo-1606313564200-e75d5e30476c?w=500&q=80',
  coldCoffee: 'https://images.unsplash.com/photo-1461023058943-07fcbe16d735?w=500&q=80',

  // 2. Pizza Place (Only Pizza & Garlic Bread)
  margheritaPizza: 'https://images.unsplash.com/photo-1574071318508-1cdbab80d002?w=500&q=80',
  bbqChickenPizza: 'https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?w=500&q=80',
  garlicBread: 'https://images.unsplash.com/photo-1619535860434-ba1d8fa12536?w=500&q=80',

  // 3. Asian Wok (Noodles, Ramen, Triple Rice, Chicken Chilli Starters - NO MOMOS)
  hakkaNoodles: 'https://images.unsplash.com/photo-1585032226651-759b368d7246?w=500&q=80',
  spicyRamen: 'https://images.unsplash.com/photo-1569718212165-3a8278d5f624?w=500&q=80',
  tripleRice: 'https://images.unsplash.com/photo-1603133872878-684f208fb84b?w=500&q=80',
  chickenChilli: 'https://images.unsplash.com/photo-1525755662778-989d0524087e?w=500&q=80',

  // 4. Cool Cream
  chocolateSundae: 'https://images.unsplash.com/photo-1563805042-7684c019e1cb?w=500&q=80',
  strawberryScoop: 'https://images.unsplash.com/photo-1497034825429-c343d7c6a68f?w=500&q=80',
  nutellaWaffle: 'https://images.unsplash.com/photo-1562376552-0d160a2f238d?w=500&q=80',

  // 5. Rolls Nation
  paneerRoll: 'https://images.unsplash.com/photo-1626700051175-6818013e1d4f?w=500&q=80',
  chickenRoll: 'https://images.unsplash.com/photo-1633321702518-7feccafb94d5?w=500&q=80',

  // 6. Momo Junction (ONLY Momos: Steamed, Tandoori, Fried, Kurkure, Afghani, Malai)
  steamedMomos: 'https://images.unsplash.com/photo-1625220194771-7ebdea0b70b9?w=500&q=80',
  tandooriMomos: 'https://images.unsplash.com/photo-1534422298391-e4f8c172dddb?w=500&q=80',
  friedMomos: 'https://images.unsplash.com/photo-1496116218417-1a781b1c416c?w=500&q=80',
  kurkureMomos: 'https://images.unsplash.com/photo-1541696432-82c6da8ce7bf?w=500&q=80',
  afghaniMomos: 'https://images.unsplash.com/photo-1601050690597-df0568f70950?w=500&q=80',
  malaiMomos: 'https://images.unsplash.com/photo-1563245372-f21724e3856d?w=500&q=80',
};

export const OUTLET_IMAGES_BY_ID = {
  1: ITEM_IMAGES.vegBurger,
  2: ITEM_IMAGES.bbqChickenPizza,
  3: ITEM_IMAGES.spicyRamen,
  4: ITEM_IMAGES.chocolateSundae,
  5: ITEM_IMAGES.paneerRoll,
  6: ITEM_IMAGES.steamedMomos,
};

export const FALLBACK_OUTLETS = [
  { outletId: 1, name: 'Burger Cafe', rating: 4.8, activeOrdersCount: 2, img: ITEM_IMAGES.vegBurger, tag: 'Burgers, Fries & Shakes' },
  { outletId: 2, name: 'Pizza Place', rating: 4.7, activeOrdersCount: 1, img: ITEM_IMAGES.bbqChickenPizza, tag: 'Wood-Fired Pizza & Garlic Bread' },
  { outletId: 3, name: 'Asian Wok', rating: 4.8, activeOrdersCount: 2, img: ITEM_IMAGES.spicyRamen, tag: 'Noodles, Ramen & Chilli Starters' },
  { outletId: 4, name: 'Cool Cream', rating: 4.9, activeOrdersCount: 0, img: ITEM_IMAGES.chocolateSundae, tag: 'Artisanal Ice Creams & Waffles' },
  { outletId: 5, name: 'Rolls Nation', rating: 4.6, activeOrdersCount: 1, img: ITEM_IMAGES.paneerRoll, tag: 'Stuffed Kathi Rolls' },
  { outletId: 6, name: 'Momo Junction', rating: 4.9, activeOrdersCount: 1, img: ITEM_IMAGES.steamedMomos, tag: 'Steamed, Tandoori & Afghani Momos' },
];

export const FALLBACK_MENU = [
  // 1. BURGER CAFE (Only Burger, French Fries, Desserts, Beverages)
  { itemId: 101, outletId: 1, outletName: 'Burger Cafe', category: 'Burger', itemName: 'Crispy Veg Patty Cheese Burger', price: 149, stockQty: 25, isNonVeg: false, img: ITEM_IMAGES.vegBurger },
  { itemId: 102, outletId: 1, outletName: 'Burger Cafe', category: 'Burger', itemName: 'Double Mutton Smash Burger', price: 229, stockQty: 18, isNonVeg: true, img: ITEM_IMAGES.muttonSmashBurger },
  { itemId: 103, outletId: 1, outletName: 'Burger Cafe', category: 'French Fries', itemName: 'Classic Salted French Fries', price: 99, stockQty: 25, isNonVeg: false, img: ITEM_IMAGES.saltedFries },
  { itemId: 104, outletId: 1, outletName: 'Burger Cafe', category: 'French Fries', itemName: 'Fiery Peri-Peri French Fries', price: 119, stockQty: 22, isNonVeg: false, img: ITEM_IMAGES.periPeriFries },
  { itemId: 105, outletId: 1, outletName: 'Burger Cafe', category: 'Desserts', itemName: 'Choco Lava Brownie', price: 139, stockQty: 20, isNonVeg: false, img: ITEM_IMAGES.chocoLavaBrownie },
  { itemId: 106, outletId: 1, outletName: 'Burger Cafe', category: 'Beverages', itemName: 'Classic Cold Coffee', price: 129, stockQty: 30, isNonVeg: false, img: ITEM_IMAGES.coldCoffee },

  // 2. PIZZA PLACE (Only Pizza & Garlic Bread)
  { itemId: 201, outletId: 2, outletName: 'Pizza Place', category: 'Pizza', itemName: 'Margherita Basil Cheese Pizza', price: 249, stockQty: 15, isNonVeg: false, img: ITEM_IMAGES.margheritaPizza },
  { itemId: 202, outletId: 2, outletName: 'Pizza Place', category: 'Pizza', itemName: 'BBQ Chicken Tikka Pizza', price: 329, stockQty: 12, isNonVeg: true, img: ITEM_IMAGES.bbqChickenPizza },
  { itemId: 203, outletId: 2, outletName: 'Pizza Place', category: 'Garlic Bread', itemName: 'Stuffed Cheese Garlic Bread', price: 149, stockQty: 20, isNonVeg: false, img: ITEM_IMAGES.garlicBread },

  // 3. ASIAN WOK (Only Noodles, Ramen, Rice, Starters — NO MOMOS)
  { itemId: 301, outletId: 3, outletName: 'Asian Wok', category: 'Noodles', itemName: 'Veg Hakka Schezwan Noodles', price: 169, stockQty: 22, isNonVeg: false, img: ITEM_IMAGES.hakkaNoodles },
  { itemId: 302, outletId: 3, outletName: 'Asian Wok', category: 'Ramen', itemName: 'Spicy Chicken Miso Ramen', price: 239, stockQty: 15, isNonVeg: true, img: ITEM_IMAGES.spicyRamen },
  { itemId: 303, outletId: 3, outletName: 'Asian Wok', category: 'Rice', itemName: 'Veg Triple Schezwan Fried Rice', price: 199, stockQty: 18, isNonVeg: false, img: ITEM_IMAGES.tripleRice },
  { itemId: 304, outletId: 3, outletName: 'Asian Wok', category: 'Starters', itemName: 'Crispy Chicken Chilli Starter', price: 219, stockQty: 16, isNonVeg: true, img: ITEM_IMAGES.chickenChilli },

  // 4. COOL CREAM
  { itemId: 401, outletId: 4, outletName: 'Cool Cream', category: 'Ice Cream', itemName: 'Belgian Dark Chocolate Sundae', price: 149, stockQty: 30, isNonVeg: false, img: ITEM_IMAGES.chocolateSundae },
  { itemId: 402, outletId: 4, outletName: 'Cool Cream', category: 'Ice Cream', itemName: 'Fresh Strawberry Scoop Trio', price: 129, stockQty: 25, isNonVeg: false, img: ITEM_IMAGES.strawberryScoop },
  { itemId: 403, outletId: 4, outletName: 'Cool Cream', category: 'Waffles', itemName: 'Nutella Crunch Ice Cream Waffle', price: 179, stockQty: 14, isNonVeg: false, img: ITEM_IMAGES.nutellaWaffle },

  // 5. ROLLS NATION
  { itemId: 501, outletId: 5, outletName: 'Rolls Nation', category: 'Rolls', itemName: 'Paneer Tikka Masala Kathi Roll', price: 159, stockQty: 19, isNonVeg: false, img: ITEM_IMAGES.paneerRoll },
  { itemId: 502, outletId: 5, outletName: 'Rolls Nation', category: 'Rolls', itemName: 'Double Egg Chicken Bhuna Roll', price: 189, stockQty: 14, isNonVeg: true, img: ITEM_IMAGES.chickenRoll },

  // 6. MOMO JUNCTION (ONLY MOMOS: Steamed, Tandoori, Fried, Kurkure, Afghani, Malai)
  { itemId: 601, outletId: 6, outletName: 'Momo Junction', category: 'Steamed Momos', itemName: 'Steamed Veg Darjeeling Momos (8 pcs)', price: 119, stockQty: 30, isNonVeg: false, img: ITEM_IMAGES.steamedMomos },
  { itemId: 602, outletId: 6, outletName: 'Momo Junction', category: 'Tandoori Momos', itemName: 'Tandoori Paneer Tikka Momos (8 pcs)', price: 159, stockQty: 22, isNonVeg: false, img: ITEM_IMAGES.tandooriMomos },
  { itemId: 603, outletId: 6, outletName: 'Momo Junction', category: 'Fried Momos', itemName: 'Golden Fried Chicken Momos (8 pcs)', price: 149, stockQty: 20, isNonVeg: true, img: ITEM_IMAGES.friedMomos },
  { itemId: 604, outletId: 6, outletName: 'Momo Junction', category: 'Kurkure Momos', itemName: 'Crunchy Veg Kurkure Momos (8 pcs)', price: 159, stockQty: 24, isNonVeg: false, img: ITEM_IMAGES.kurkureMomos },
  { itemId: 605, outletId: 6, outletName: 'Momo Junction', category: 'Afghani Momos', itemName: 'Creamy Afghani Chicken Momos (8 pcs)', price: 189, stockQty: 18, isNonVeg: true, img: ITEM_IMAGES.afghaniMomos },
  { itemId: 606, outletId: 6, outletName: 'Momo Junction', category: 'Malai Momos', itemName: 'Cheesy Chicken Malai Momos (8 pcs)', price: 199, stockQty: 16, isNonVeg: true, img: ITEM_IMAGES.malaiMomos },
];

export const PROMO_SLIDES = [
  { badge: 'FLAT 25% OFF', title: 'Momo Junction Fest', sub: 'Steamed, Tandoori & Afghani Momos with Foodie Coins', bg: 'linear-gradient(135deg, #141416 0%, #ff5722 140%)', img: ITEM_IMAGES.steamedMomos },
  { badge: 'BURGER DEAL', title: 'Burger Cafe Specials', sub: 'Double Mutton Smash & Peri-Peri Fries • 2X Points', bg: 'linear-gradient(135deg, #1e1b4b 0%, #e11d48 140%)', img: ITEM_IMAGES.muttonSmashBurger },
  { badge: 'ASIAN FEAST', title: 'Asian Wok Ramen & Chilli', sub: 'Flat ₹40 OFF on Spicy Ramen & Triple Rice', bg: 'linear-gradient(135deg, #064e3b 0%, #f59e0b 140%)', img: ITEM_IMAGES.spicyRamen },
];

export const DEFAULT_PROFILES = [
  { outletId: 0, outletLabel: 'Central Food Court', merchantName: 'Dhanashree Gaikwad (Food Court Central)', upiId: 'foodcourt.central@oksbi', bankName: 'SBI Central Escrow', accountNumber: 'XXXX-6945', ifscCode: 'SBIN0001892' },
  { outletId: 1, outletLabel: 'Burger Cafe', merchantName: 'Dhanashree Gaikwad — Burger Cafe', upiId: 'burgercafe.sfc@oksbi', bankName: 'SBI (Burger Cafe A/C)', accountNumber: 'XXXX-1041', ifscCode: 'SBIN0001892' },
  { outletId: 2, outletLabel: 'Pizza Place', merchantName: 'Dhanashree Gaikwad — Pizza Place', upiId: 'pizzaplace.sfc@oksbi', bankName: 'SBI (Pizza Place A/C)', accountNumber: 'XXXX-2082', ifscCode: 'SBIN0001892' },
  { outletId: 3, outletLabel: 'Asian Wok', merchantName: 'Dhanashree Gaikwad — Asian Wok', upiId: 'asianwok.sfc@oksbi', bankName: 'SBI (Asian Wok A/C)', accountNumber: 'XXXX-3093', ifscCode: 'SBIN0001892' },
  { outletId: 4, outletLabel: 'Cool Cream', merchantName: 'Dhanashree Gaikwad — Cool Cream', upiId: 'coolcream.sfc@oksbi', bankName: 'SBI (Cool Cream A/C)', accountNumber: 'XXXX-4014', ifscCode: 'SBIN0001892' },
  { outletId: 5, outletLabel: 'Rolls Nation', merchantName: 'Dhanashree Gaikwad — Rolls Nation', upiId: 'rollsnation.sfc@oksbi', bankName: 'SBI (Rolls Nation A/C)', accountNumber: 'XXXX-5025', ifscCode: 'SBIN0001892' },
  { outletId: 6, outletLabel: 'Momo Junction', merchantName: 'Dhanashree Gaikwad — Momo Junction', upiId: 'momojunction.sfc@oksbi', bankName: 'SBI (Momo Junction A/C)', accountNumber: 'XXXX-6036', ifscCode: 'SBIN0001892' },
];

export const getFoodImage = (item) => {
  if (item.img) return item.img;
  const n = (item.itemName || '').toLowerCase();
  if (n.includes('afghani')) return ITEM_IMAGES.afghaniMomos;
  if (n.includes('malai')) return ITEM_IMAGES.malaiMomos;
  if (n.includes('kurkure')) return ITEM_IMAGES.kurkureMomos;
  if (n.includes('tandoori') && n.includes('momo')) return ITEM_IMAGES.tandooriMomos;
  if (n.includes('fried') && n.includes('momo')) return ITEM_IMAGES.friedMomos;
  if (n.includes('momo')) return ITEM_IMAGES.steamedMomos;
  if (n.includes('mutton') || n.includes('chicken burger')) return ITEM_IMAGES.muttonSmashBurger;
  if (n.includes('burger')) return ITEM_IMAGES.vegBurger;
  if (n.includes('peri')) return ITEM_IMAGES.periPeriFries;
  if (n.includes('fries')) return ITEM_IMAGES.saltedFries;
  if (n.includes('brownie') || n.includes('lava')) return ITEM_IMAGES.chocoLavaBrownie;
  if (n.includes('coffee')) return ITEM_IMAGES.coldCoffee;
  if (n.includes('bbq') || n.includes('tikka pizza')) return ITEM_IMAGES.bbqChickenPizza;
  if (n.includes('pizza')) return ITEM_IMAGES.margheritaPizza;
  if (n.includes('garlic')) return ITEM_IMAGES.garlicBread;
  if (n.includes('ramen')) return ITEM_IMAGES.spicyRamen;
  if (n.includes('noodle')) return ITEM_IMAGES.hakkaNoodles;
  if (n.includes('rice')) return ITEM_IMAGES.tripleRice;
  if (n.includes('chilli')) return ITEM_IMAGES.chickenChilli;
  if (n.includes('strawberry')) return ITEM_IMAGES.strawberryScoop;
  if (n.includes('waffle')) return ITEM_IMAGES.nutellaWaffle;
  if (n.includes('sundae') || n.includes('ice cream')) return ITEM_IMAGES.chocolateSundae;
  if (n.includes('chicken') && n.includes('roll')) return ITEM_IMAGES.chickenRoll;
  if (n.includes('roll')) return ITEM_IMAGES.paneerRoll;
  return ITEM_IMAGES.vegBurger;
};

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