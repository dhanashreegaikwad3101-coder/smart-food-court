export const API_BASE = 'http://localhost:8080/SmartFoodCourtAPI/api';
export const REAL_UPI = 'dhanuugkwd20@oksbi';
export const REAL_PAYEE = 'Dhanashree Gaikwad';
export const LIVE_URL = 'https://dhanashreegaikwad3101-coder.github.io/smart-food-court/';

export const ITEM_IMAGES = {
  // 1. Burger Cafe
  vegBurger: 'https://images.unsplash.com/photo-1550547660-d9450f859349?w=500&q=80',
  muttonSmashBurger: 'https://images.unsplash.com/photo-1594212699903-ec8a3eca50f5?w=500&q=80',
  paneerBurger: 'https://images.unsplash.com/photo-1571091718767-18b5b1457add?w=500&q=80',
  chickenZinger: 'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=500&q=80',
  saltedFries: 'https://images.unsplash.com/photo-1573080496219-bb080dd4f877?w=500&q=80',
  periPeriFries: 'https://images.unsplash.com/photo-1630384060421-cb20d0e0649d?w=500&q=80',
  cheesyFries: 'https://images.unsplash.com/photo-1585109649139-366815a0d713?w=500&q=80',
  chocoLavaBrownie: 'https://images.unsplash.com/photo-1606313564200-e75d5e30476c?w=500&q=80',
  coldCoffee: 'https://images.unsplash.com/photo-1461023058943-07fcbe16d735?w=500&q=80',
  icedLatte: 'https://images.unsplash.com/photo-1517701550927-30cf4ba1dba5?w=500&q=80',

  // 2. Pizza Place
  margheritaPizza: 'https://images.unsplash.com/photo-1574071318508-1cdbab80d002?w=500&q=80',
  bbqChickenPizza: 'https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?w=500&q=80',
  farmhousePizza: 'https://images.unsplash.com/photo-1513104890138-7c749659a591?w=500&q=80',
  pepperoniPizza: 'https://images.unsplash.com/photo-1628840042765-356cda07504e?w=500&q=80',
  garlicBread: 'https://images.unsplash.com/photo-1619535860434-ba1d8fa12536?w=500&q=80',
  jalapenoGarlicBread: 'https://images.unsplash.com/photo-1541745537411-b8046dc6d66c?w=500&q=80',

  // 3. Asian Wok
  hakkaNoodles: 'https://images.unsplash.com/photo-1585032226651-759b368d7246?w=500&q=80',
  chickenChowmein: 'https://images.unsplash.com/photo-1612929633738-8fe44f7ec841?w=500&q=80',
  spicyRamen: 'https://images.unsplash.com/photo-1569718212165-3a8278d5f624?w=500&q=80',
  tripleRice: 'https://images.unsplash.com/photo-1603133872878-684f208fb84b?w=500&q=80',
  chickenChilli: 'https://images.unsplash.com/photo-1525755662778-989d0524087e?w=500&q=80',
  honeyChilliPotato: 'https://images.unsplash.com/photo-1518013431117-eb1465fa5752?w=500&q=80',
  manchurian: 'https://images.unsplash.com/photo-1626804475297-41608ea09aeb?w=500&q=80',

  // 4. Cool Cream
  chocolateSundae: 'https://images.unsplash.com/photo-1563805042-7684c019e1cb?w=500&q=80',
  strawberryScoop: 'https://images.unsplash.com/photo-1497034825429-c343d7c6a68f?w=500&q=80',
  butterscotchIceCream: 'https://images.unsplash.com/photo-1501443762994-82bd5dace89a?w=500&q=80',
  nutellaWaffle: 'https://images.unsplash.com/photo-1562376552-0d160a2f238d?w=500&q=80',
  berryWaffle: 'https://images.unsplash.com/photo-1568051243851-f9b136146e97?w=500&q=80',
  oreoShake: 'https://images.unsplash.com/photo-1572490122747-3968b75cc699?w=500&q=80',

  // 5. Rolls Nation
  paneerRoll: 'https://images.unsplash.com/photo-1626700051175-6818013e1d4f?w=500&q=80',
  chickenRoll: 'https://images.unsplash.com/photo-1633321702518-7feccafb94d5?w=500&q=80',
  falafelWrap: 'https://images.unsplash.com/photo-1529006557810-274b9b2fc783?w=500&q=80',
  muttonKebabRoll: 'https://images.unsplash.com/photo-1561651823-34feb02250e4?w=500&q=80',
  cheeseCornWrap: 'https://images.unsplash.com/photo-1600891964092-4316c288032e?w=500&q=80',

  // 6. Momo Junction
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
  { outletId: 1, name: 'Burger Cafe', rating: 4.8, activeOrdersCount: 2, img: ITEM_IMAGES.vegBurger, tag: '20 Gourmet Burgers, Fries & Shakes' },
  { outletId: 2, name: 'Pizza Place', rating: 4.7, activeOrdersCount: 1, img: ITEM_IMAGES.bbqChickenPizza, tag: '20 Wood-Fired Pizzas & Garlic Breads' },
  { outletId: 3, name: 'Asian Wok', rating: 4.8, activeOrdersCount: 2, img: ITEM_IMAGES.spicyRamen, tag: '20 Noodles, Ramen, Rice & Starters' },
  { outletId: 4, name: 'Cool Cream', rating: 4.9, activeOrdersCount: 0, img: ITEM_IMAGES.chocolateSundae, tag: '20 Ice Creams, Waffles & Shakes' },
  { outletId: 5, name: 'Rolls Nation', rating: 4.6, activeOrdersCount: 1, img: ITEM_IMAGES.paneerRoll, tag: '20 Stuffed Kathi Rolls & Wraps' },
  { outletId: 6, name: 'Momo Junction', rating: 4.9, activeOrdersCount: 1, img: ITEM_IMAGES.steamedMomos, tag: '20 Steamed, Tandoori & Afghani Momos' },
];

const OUTLET_CATALOGS = {
  1: {
    name: 'Burger Cafe',
    items: [
      ['Burger', 'Crispy Veg Patty Cheese Burger', 149, false, ITEM_IMAGES.vegBurger],
      ['Burger', 'Double Mutton Smash Burger', 229, true, ITEM_IMAGES.muttonSmashBurger],
      ['Burger', 'Spicy Paneer Tandoori Burger', 179, false, ITEM_IMAGES.paneerBurger],
      ['Burger', 'Crispy Chicken Zinger Burger', 199, true, ITEM_IMAGES.chickenZinger],
      ['Burger', 'Aloo Tikki Herb Crunch Burger', 119, false, ITEM_IMAGES.vegBurger],
      ['Burger', 'Smoky BBQ Chicken Grill Burger', 219, true, ITEM_IMAGES.chickenZinger],
      ['Burger', 'Double Cheese Corn & Spinach Burger', 169, false, ITEM_IMAGES.paneerBurger],
      ['Burger', 'Fiery Peri-Peri Chicken Burger', 209, true, ITEM_IMAGES.muttonSmashBurger],
      ['Burger', 'Mexican Salsa Bean Burger', 159, false, ITEM_IMAGES.vegBurger],
      ['Burger', 'Loaded Lamb & Cheddar Smash', 249, true, ITEM_IMAGES.muttonSmashBurger],
      ['French Fries', 'Classic Salted French Fries', 99, false, ITEM_IMAGES.saltedFries],
      ['French Fries', 'Fiery Peri-Peri French Fries', 119, false, ITEM_IMAGES.periPeriFries],
      ['French Fries', 'Molten Cheese Jalapeno Fries', 149, false, ITEM_IMAGES.cheesyFries],
      ['French Fries', 'Tandoori Mayo Masala Fries', 139, false, ITEM_IMAGES.periPeriFries],
      ['Desserts', 'Choco Lava Brownie', 139, false, ITEM_IMAGES.chocoLavaBrownie],
      ['Desserts', 'Walnut Fudge Chocolate Brownie', 149, false, ITEM_IMAGES.chocoLavaBrownie],
      ['Beverages', 'Classic Cold Coffee', 129, false, ITEM_IMAGES.coldCoffee],
      ['Beverages', 'Hazelnut Frappe Cold Coffee', 149, false, ITEM_IMAGES.coldCoffee],
      ['Beverages', 'Caramel Iced Latte', 159, false, ITEM_IMAGES.icedLatte],
      ['Beverages', 'Belgian Mocha Iced Coffee', 169, false, ITEM_IMAGES.icedLatte],
    ],
  },
  2: {
    name: 'Pizza Place',
    items: [
      ['Pizza', 'Margherita Basil Cheese Pizza', 249, false, ITEM_IMAGES.margheritaPizza],
      ['Pizza', 'BBQ Chicken Tikka Pizza', 329, true, ITEM_IMAGES.bbqChickenPizza],
      ['Pizza', 'Farmhouse Veggie Supreme Pizza', 289, false, ITEM_IMAGES.farmhousePizza],
      ['Pizza', 'Double Pepperoni Cheese Pizza', 349, true, ITEM_IMAGES.pepperoniPizza],
      ['Pizza', 'Paneer Makhani Tandoori Pizza', 309, false, ITEM_IMAGES.farmhousePizza],
      ['Pizza', 'Peri-Peri Chicken Fiesta Pizza', 339, true, ITEM_IMAGES.bbqChickenPizza],
      ['Pizza', 'Four Cheese Quattro Formaggi Pizza', 319, false, ITEM_IMAGES.margheritaPizza],
      ['Pizza', 'Spicy Mexican Green Wave Pizza', 279, false, ITEM_IMAGES.farmhousePizza],
      ['Pizza', 'Chicken Keema & Onion Pizza', 329, true, ITEM_IMAGES.pepperoniPizza],
      ['Pizza', 'Golden Corn & Olive Cheese Pizza', 259, false, ITEM_IMAGES.margheritaPizza],
      ['Pizza', 'Smoked Chicken Sausage Pizza', 339, true, ITEM_IMAGES.bbqChickenPizza],
      ['Pizza', 'Mushroom & Truffle Oil Pizza', 319, false, ITEM_IMAGES.farmhousePizza],
      ['Pizza', 'Chicken Seekh Kebab Masala Pizza', 349, true, ITEM_IMAGES.pepperoniPizza],
      ['Pizza', 'Spinach & Feta Mediterranean Pizza', 299, false, ITEM_IMAGES.margheritaPizza],
      ['Garlic Bread', 'Stuffed Cheese Garlic Bread', 149, false, ITEM_IMAGES.garlicBread],
      ['Garlic Bread', 'Spicy Jalapeno & Corn Garlic Bread', 159, false, ITEM_IMAGES.jalapenoGarlicBread],
      ['Garlic Bread', 'Classic Herb Butter Garlic Sticks', 119, false, ITEM_IMAGES.garlicBread],
      ['Garlic Bread', 'Paneer Tikka Stuffed Garlic Bread', 179, false, ITEM_IMAGES.jalapenoGarlicBread],
      ['Garlic Bread', 'Chicken Pepperoni Stuffed Bread', 199, true, ITEM_IMAGES.jalapenoGarlicBread],
      ['Garlic Bread', 'Mozzarella Pull-Apart Garlic Loaf', 169, false, ITEM_IMAGES.garlicBread],
    ],
  },
  3: {
    name: 'Asian Wok',
    items: [
      ['Noodles', 'Veg Hakka Schezwan Noodles', 169, false, ITEM_IMAGES.hakkaNoodles],
      ['Noodles', 'Chicken Street-Style Chowmein', 199, true, ITEM_IMAGES.chickenChowmein],
      ['Noodles', 'Burnt Garlic Chilli Veg Noodles', 179, false, ITEM_IMAGES.hakkaNoodles],
      ['Noodles', 'Singapore Curry Chicken Noodles', 219, true, ITEM_IMAGES.chickenChowmein],
      ['Noodles', 'Pan-Fried Crispy Veg Noodles', 199, false, ITEM_IMAGES.hakkaNoodles],
      ['Ramen', 'Spicy Chicken Miso Ramen', 239, true, ITEM_IMAGES.spicyRamen],
      ['Ramen', 'Wild Mushroom & Tofu Veg Ramen', 219, false, ITEM_IMAGES.spicyRamen],
      ['Ramen', 'Korean Gochujang Chicken Ramen', 259, true, ITEM_IMAGES.spicyRamen],
      ['Ramen', 'Sweet Corn & Bok Choy Clear Ramen', 209, false, ITEM_IMAGES.spicyRamen],
      ['Ramen', 'Teriyaki Glazed Chicken Ramen', 249, true, ITEM_IMAGES.spicyRamen],
      ['Rice', 'Veg Triple Schezwan Fried Rice', 199, false, ITEM_IMAGES.tripleRice],
      ['Rice', 'Chicken Triple Schezwan Rice', 239, true, ITEM_IMAGES.tripleRice],
      ['Rice', 'Burnt Garlic Veg Fried Rice', 179, false, ITEM_IMAGES.tripleRice],
      ['Rice', 'Egg & Chicken Manchurian Rice', 219, true, ITEM_IMAGES.tripleRice],
      ['Rice', 'Thai Basil Spicy Veg Fried Rice', 189, false, ITEM_IMAGES.tripleRice],
      ['Starters', 'Crispy Chicken Chilli Starter', 219, true, ITEM_IMAGES.chickenChilli],
      ['Starters', 'Honey Chilli Crispy Potatoes', 169, false, ITEM_IMAGES.honeyChilliPotato],
      ['Starters', 'Veg Manchurian Dry Bowl', 179, false, ITEM_IMAGES.manchurian],
      ['Starters', 'Kung Pao Diced Chicken Dry', 229, true, ITEM_IMAGES.chickenChilli],
      ['Starters', 'Crispy Paneer Chilli Pepper', 209, false, ITEM_IMAGES.manchurian],
    ],
  },
  4: {
    name: 'Cool Cream',
    items: [
      ['Ice Cream', 'Belgian Dark Chocolate Sundae', 149, false, ITEM_IMAGES.chocolateSundae],
      ['Ice Cream', 'Fresh Strawberry Scoop Trio', 129, false, ITEM_IMAGES.strawberryScoop],
      ['Ice Cream', 'Roasted Almond Butterscotch Tub', 139, false, ITEM_IMAGES.butterscotchIceCream],
      ['Ice Cream', 'Hot Fudge Brownie Sundae', 179, false, ITEM_IMAGES.chocolateSundae],
      ['Ice Cream', 'Alphonso Mango Cream Sundae', 159, false, ITEM_IMAGES.butterscotchIceCream],
      ['Ice Cream', 'Black Forest Cherry Gelato', 149, false, ITEM_IMAGES.strawberryScoop],
      ['Ice Cream', 'Salted Caramel Praline Scoop', 139, false, ITEM_IMAGES.butterscotchIceCream],
      ['Ice Cream', 'Death By Chocolate Triple Sundae', 199, false, ITEM_IMAGES.chocolateSundae],
      ['Waffles', 'Nutella Crunch Ice Cream Waffle', 179, false, ITEM_IMAGES.nutellaWaffle],
      ['Waffles', 'Red Velvet Berry Cream Waffle', 189, false, ITEM_IMAGES.berryWaffle],
      ['Waffles', 'Belgian Dark Choco Overload Waffle', 169, false, ITEM_IMAGES.nutellaWaffle],
      ['Waffles', 'Lotus Biscoff Caramel Waffle', 199, false, ITEM_IMAGES.nutellaWaffle],
      ['Waffles', 'Strawberry Cheesecake Waffle', 189, false, ITEM_IMAGES.berryWaffle],
      ['Waffles', 'KitKat & Oreo Crunch Waffle', 179, false, ITEM_IMAGES.nutellaWaffle],
      ['Shakes', 'Oreo Choco-Chip Thick Shake', 159, false, ITEM_IMAGES.oreoShake],
      ['Shakes', 'Belgian Brownie Monster Shake', 179, false, ITEM_IMAGES.oreoShake],
      ['Shakes', 'Fresh Strawberry Cream Shake', 149, false, ITEM_IMAGES.strawberryScoop],
      ['Shakes', 'Butterscotch Crunch Thick Shake', 149, false, ITEM_IMAGES.butterscotchIceCream],
      ['Shakes', 'Ferrero Rocher Hazelnut Shake', 199, false, ITEM_IMAGES.oreoShake],
      ['Shakes', 'Vanilla Bean & Caramel Shake', 139, false, ITEM_IMAGES.butterscotchIceCream],
    ],
  },
  5: {
    name: 'Rolls Nation',
    items: [
      ['Rolls', 'Paneer Tikka Masala Kathi Roll', 159, false, ITEM_IMAGES.paneerRoll],
      ['Rolls', 'Double Egg Chicken Bhuna Roll', 189, true, ITEM_IMAGES.chickenRoll],
      ['Rolls', 'Crispy Veg Falafel Shawarma Roll', 149, false, ITEM_IMAGES.falafelWrap],
      ['Rolls', 'Mutton Seekh Kebab Rumali Roll', 229, true, ITEM_IMAGES.muttonKebabRoll],
      ['Rolls', 'Cheesy Corn & Mushroom Wrap', 149, false, ITEM_IMAGES.cheeseCornWrap],
      ['Rolls', 'Chicken Tikka Reshmi Kathi Roll', 199, true, ITEM_IMAGES.chickenRoll],
      ['Rolls', 'Achari Soya Chaap Rumali Roll', 159, false, ITEM_IMAGES.paneerRoll],
      ['Rolls', 'Peri-Peri Crispy Chicken Wrap', 189, true, ITEM_IMAGES.chickenRoll],
      ['Rolls', 'Aloo Masala & Mint Chutney Roll', 119, false, ITEM_IMAGES.falafelWrap],
      ['Rolls', 'Double Chicken Double Egg Roll', 219, true, ITEM_IMAGES.chickenRoll],
      ['Rolls', 'Paneer Makhani & Onion Kathi Roll', 169, false, ITEM_IMAGES.paneerRoll],
      ['Rolls', 'Lebanese Chicken Shawarma Wrap', 179, true, ITEM_IMAGES.muttonKebabRoll],
      ['Rolls', 'Mexican Bean & Salsa Tortilla Wrap', 149, false, ITEM_IMAGES.cheeseCornWrap],
      ['Rolls', 'Mughlai Malai Chicken Kebab Roll', 209, true, ITEM_IMAGES.muttonKebabRoll],
      ['Rolls', 'Hara Bhara Kebab & Cheese Roll', 149, false, ITEM_IMAGES.falafelWrap],
      ['Rolls', 'Barbecue Chicken & Slaw Wrap', 189, true, ITEM_IMAGES.chickenRoll],
      ['Rolls', 'Chilli Paneer Schezwan Kathi Roll', 169, false, ITEM_IMAGES.paneerRoll],
      ['Rolls', 'Smoky Mutton Galouti Rumali Wrap', 239, true, ITEM_IMAGES.muttonKebabRoll],
      ['Rolls', 'Tandoori Mushroom & Bell Pepper Roll', 159, false, ITEM_IMAGES.cheeseCornWrap],
      ['Rolls', 'Classic Masala Omelette Kathi Roll', 129, true, ITEM_IMAGES.chickenRoll],
    ],
  },
  6: {
    name: 'Momo Junction',
    items: [
      ['Steamed Momos', 'Steamed Veg Darjeeling Momos (8 pcs)', 119, false, ITEM_IMAGES.steamedMomos],
      ['Steamed Momos', 'Steamed Juicy Chicken Momos (8 pcs)', 139, true, ITEM_IMAGES.steamedMomos],
      ['Steamed Momos', 'Steamed Paneer & Coriander Momos (8 pcs)', 139, false, ITEM_IMAGES.steamedMomos],
      ['Steamed Momos', 'Steamed Cheese & Sweet Corn Momos (8 pcs)', 149, false, ITEM_IMAGES.steamedMomos],
      ['Tandoori Momos', 'Tandoori Paneer Tikka Momos (8 pcs)', 159, false, ITEM_IMAGES.tandooriMomos],
      ['Tandoori Momos', 'Tandoori Smoky Chicken Momos (8 pcs)', 179, true, ITEM_IMAGES.tandooriMomos],
      ['Tandoori Momos', 'Hariyali Mint Tandoori Veg Momos (8 pcs)', 159, false, ITEM_IMAGES.tandooriMomos],
      ['Tandoori Momos', 'Peri-Peri Tandoori Chicken Momos (8 pcs)', 189, true, ITEM_IMAGES.tandooriMomos],
      ['Fried Momos', 'Golden Fried Chicken Momos (8 pcs)', 149, true, ITEM_IMAGES.friedMomos],
      ['Fried Momos', 'Crispy Fried Veg Classic Momos (8 pcs)', 129, false, ITEM_IMAGES.friedMomos],
      ['Fried Momos', 'Schezwan Tossed Fried Veg Momos (8 pcs)', 149, false, ITEM_IMAGES.friedMomos],
      ['Fried Momos', 'Chilli Garlic Fried Chicken Momos (8 pcs)', 169, true, ITEM_IMAGES.friedMomos],
      ['Kurkure Momos', 'Crunchy Veg Kurkure Momos (8 pcs)', 159, false, ITEM_IMAGES.kurkureMomos],
      ['Kurkure Momos', 'Crispy Chicken Kurkure Momos (8 pcs)', 179, true, ITEM_IMAGES.kurkureMomos],
      ['Kurkure Momos', 'Paneer Cheese Kurkure Momos (8 pcs)', 169, false, ITEM_IMAGES.kurkureMomos],
      ['Afghani Momos', 'Creamy Afghani Chicken Momos (8 pcs)', 189, true, ITEM_IMAGES.afghaniMomos],
      ['Afghani Momos', 'Rich Cashew Afghani Veg Momos (8 pcs)', 169, false, ITEM_IMAGES.afghaniMomos],
      ['Malai Momos', 'Cheesy Chicken Malai Momos (8 pcs)', 199, true, ITEM_IMAGES.malaiMomos],
      ['Malai Momos', 'Creamy Paneer Malai Momos (8 pcs)', 179, false, ITEM_IMAGES.malaiMomos],
      ['Malai Momos', 'Mughlai Malai Pepper Chicken Momos (8 pcs)', 209, true, ITEM_IMAGES.malaiMomos],
    ],
  },
};

export const FALLBACK_MENU = Object.entries(OUTLET_CATALOGS).flatMap(([idStr, data]) => {
  const outletId = Number(idStr);
  return data.items.map(([category, itemName, price, isNonVeg, img], idx) => ({
    itemId: outletId * 100 + idx + 1,
    outletId,
    outletName: data.name,
    category,
    itemName,
    price,
    stockQty: 25,
    isNonVeg,
    img,
  }));
});

export const PROMO_SLIDES = [
  { badge: 'FLAT 25% OFF', title: 'Momo Junction Fest', sub: '20 Varieties: Steamed, Tandoori, Kurkure & Afghani Momos', bg: 'linear-gradient(135deg, #141416 0%, #ff5722 140%)', img: ITEM_IMAGES.steamedMomos },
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
  if (n.includes('mutton') || n.includes('lamb')) return ITEM_IMAGES.muttonSmashBurger;
  if (n.includes('chicken') && n.includes('burger')) return ITEM_IMAGES.chickenZinger;
  if (n.includes('paneer') && n.includes('burger')) return ITEM_IMAGES.paneerBurger;
  if (n.includes('burger')) return ITEM_IMAGES.vegBurger;
  if (n.includes('cheese') && n.includes('fries')) return ITEM_IMAGES.cheesyFries;
  if (n.includes('peri')) return ITEM_IMAGES.periPeriFries;
  if (n.includes('fries')) return ITEM_IMAGES.saltedFries;
  if (n.includes('brownie')) return ITEM_IMAGES.chocoLavaBrownie;
  if (n.includes('latte') || n.includes('mocha')) return ITEM_IMAGES.icedLatte;
  if (n.includes('coffee')) return ITEM_IMAGES.coldCoffee;
  if (n.includes('pepperoni')) return ITEM_IMAGES.pepperoniPizza;
  if (n.includes('bbq') || n.includes('chicken') && n.includes('pizza')) return ITEM_IMAGES.bbqChickenPizza;
  if (n.includes('farmhouse') || n.includes('paneer') && n.includes('pizza')) return ITEM_IMAGES.farmhousePizza;
  if (n.includes('pizza')) return ITEM_IMAGES.margheritaPizza;
  if (n.includes('jalapeno')) return ITEM_IMAGES.jalapenoGarlicBread;
  if (n.includes('garlic')) return ITEM_IMAGES.garlicBread;
  if (n.includes('ramen')) return ITEM_IMAGES.spicyRamen;
  if (n.includes('chowmein')) return ITEM_IMAGES.chickenChowmein;
  if (n.includes('noodle')) return ITEM_IMAGES.hakkaNoodles;
  if (n.includes('rice')) return ITEM_IMAGES.tripleRice;
  if (n.includes('potato')) return ITEM_IMAGES.honeyChilliPotato;
  if (n.includes('manchurian')) return ITEM_IMAGES.manchurian;
  if (n.includes('chilli')) return ITEM_IMAGES.chickenChilli;
  if (n.includes('shake')) return ITEM_IMAGES.oreoShake;
  if (n.includes('berry') && n.includes('waffle')) return ITEM_IMAGES.berryWaffle;
  if (n.includes('waffle')) return ITEM_IMAGES.nutellaWaffle;
  if (n.includes('strawberry') || n.includes('cherry')) return ITEM_IMAGES.strawberryScoop;
  if (n.includes('butterscotch') || n.includes('mango') || n.includes('caramel')) return ITEM_IMAGES.butterscotchIceCream;
  if (n.includes('sundae') || n.includes('ice cream') || n.includes('gelato')) return ITEM_IMAGES.chocolateSundae;
  if (n.includes('mutton') || n.includes('kebab')) return ITEM_IMAGES.muttonKebabRoll;
  if (n.includes('falafel') || n.includes('aloo')) return ITEM_IMAGES.falafelWrap;
  if (n.includes('corn') || n.includes('mushroom')) return ITEM_IMAGES.cheeseCornWrap;
  if (n.includes('chicken') && (n.includes('roll') || n.includes('wrap'))) return ITEM_IMAGES.chickenRoll;
  if (n.includes('roll') || n.includes('wrap')) return ITEM_IMAGES.paneerRoll;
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