import { useEffect, useState, useMemo } from 'react';
import { Utensils, Home, ShoppingCart, Receipt, ArrowLeft, CheckCircle2, ShieldCheck, Users, LogOut, RefreshCw, Coins, RotateCcw, Flame, Printer, Plus, ShoppingBag, Search, Star, Lock, Sparkles, Building2, Download, Gift, MessageSquare, CreditCard, PieChart as PieIcon, Check, XCircle, AlertTriangle } from 'lucide-react';
import { API_BASE, ITEM_IMAGES, OUTLET_IMAGES_BY_ID, FALLBACK_OUTLETS, FALLBACK_MENU, PROMO_SLIDES, DEFAULT_PROFILES, getFoodImage, getRealPaymentQr, getRealTableQr, playChime } from './mockData';

const HERO_SHOWCASE = [
  { img: ITEM_IMAGES.muttonSmashBurger, label: 'Burger Cafe • Double Smash' },
  { img: ITEM_IMAGES.bbqChickenPizza, label: 'Pizza Place • Wood-Fired BBQ' },
  { img: ITEM_IMAGES.spicyRamen, label: 'Asian Wok • Spicy Miso Ramen' },
  { img: ITEM_IMAGES.nutellaIceCreamWaffle, label: 'Cool Cream • Nutella Ice Cream Waffle' },
  { img: ITEM_IMAGES.paneerRoll, label: 'Rolls Nation • Paneer Kathi Roll' },
  { img: ITEM_IMAGES.steamedMomos, label: 'Momo Junction • Darjeeling Momos' },
];

const OUTLET_COVER_QUOTES = {
  1: '🔥 Juicy Double-Smash & Molten Cheese!',
  2: '🍕 Wood-Fired Crusts & Bubbling Mozzarella!',
  3: '🥢 Fiery Wok-Tossed Noodles & Spicy Ramen!',
  4: '🍨 Belgian Waffles, Thick Shakes & Sundaes!',
  5: '🌯 Smoky Tandoori Wraps & Loaded Kathi Rolls!',
  6: '🥟 Steaming Hot & Crispy Tandoori Momos!',
};

const ALL_TABLES = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12];
const ACTIVE_ORDER_STATUSES = ['PENDING_ACCEPTANCE', 'ORDER_TAKEN', 'ACCEPTED', 'PREPARING', 'READY_TO_COLLECT'];

const FREEBIE_THRESHOLD = 249;

const FREEBIE_OPTIONS = [
  { id: 'free-choco-lava', itemName: 'Choco Lava Brownie', outletId: 1, outletName: 'Burger Cafe', worth: 139, img: ITEM_IMAGES.chocoLavaBrownie },
  { id: 'free-salted-fries', itemName: 'Classic Salted French Fries', outletId: 1, outletName: 'Burger Cafe', worth: 99, img: ITEM_IMAGES.saltedFries },
  { id: 'free-cold-coffee', itemName: 'Classic Cold Coffee', outletId: 1, outletName: 'Burger Cafe', worth: 129, img: ITEM_IMAGES.coldCoffee },
];

const CHATPATA_QUOTES = [
  '🌶️ Swad zabardast! Phir zaroor aana!',
  '🔥 Mirchi-masala + pyaar = Visit again!',
  '🍔 Dil maange MORE! See you soon!',
  '✨ Chatpata swad, Matrix Mall ke saath!',
];

const PIE_COLORS = ['#f59e0b', '#0f172a', '#10b981', '#e11d48', '#6366f1', '#06b6d4'];

const QUICK_REVIEW_TAGS = ['Fresh & Hot', 'Super Fast Prep', 'Awesome Taste', 'Great Packaging'];

const checkNonVeg = (item) =>
  typeof item.isNonVeg === 'boolean' ? item.isNonVeg : /chicken|mutton|egg|pepperoni/i.test(item.itemName);

const DietMark = ({ nonVeg }) => (
  <span style={{
    width: '14px', height: '14px', borderRadius: '3px',
    border: `1.5px solid ${nonVeg ? '#dc2626' : '#16a34a'}`,
    display: 'inline-flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, background: '#fff'
  }}>
    <span style={{
      width: '7px', height: '7px', borderRadius: nonVeg ? '1px' : '50%',
      background: nonVeg ? '#dc2626' : '#16a34a'
    }} />
  </span>
);

const SalesPieChart = ({ title, subtitle, slices }) => {
  const total = slices.reduce((acc, s) => acc + s.value, 0);
  let cumulative = 0;

  const describeArc = (startAngle, endAngle) => {
    const cx = 100, cy = 100, r = 82;
    const rad = (deg) => ((deg - 90) * Math.PI) / 180;
    const x1 = cx + r * Math.cos(rad(startAngle));
    const y1 = cy + r * Math.sin(rad(startAngle));
    const x2 = cx + r * Math.cos(rad(endAngle));
    const y2 = cy + r * Math.sin(rad(endAngle));
    const largeArc = endAngle - startAngle > 180 ? 1 : 0;
    return `M ${cx} ${cy} L ${x1} ${y1} A ${r} ${r} 0 ${largeArc} 1 ${x2} ${y2} Z`;
  };

  return (
    <div className="cream-card" style={{ marginBottom: '16px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
        <div>
          <h3 style={{ margin: 0, fontSize: '1.02rem' }}>{title}</h3>
          <div style={{ fontSize: '0.76rem', color: '#64748b' }}>{subtitle}</div>
        </div>
        <div style={{ background: '#0f172a', color: '#fbbf24', padding: '5px 12px', borderRadius: '999px', fontSize: '0.78rem', fontWeight: 800 }}>
          Total: ₹{total}
        </div>
      </div>

      {total === 0 ? (
        <div style={{ textAlign: 'center', padding: '26px', color: '#64748b', fontSize: '0.84rem' }}>
          No completed sales yet — place an order in the Customer Mobile App to populate live pie analytics!
        </div>
      ) : (
        <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '24px' }}>
          <svg width="200" height="200" viewBox="0 0 200 200" style={{ flexShrink: 0 }}>
            {slices.filter((s) => s.value > 0).map((s, idx) => {
              const angle = (s.value / total) * 360;
              const start = cumulative;
              const end = cumulative + (angle >= 360 ? 359.9 : angle);
              cumulative += angle;
              return (
                <path
                  key={s.label}
                  d={describeArc(start, end)}
                  fill={PIE_COLORS[idx % PIE_COLORS.length]}
                  stroke="#ffffff"
                  strokeWidth="2"
                />
              );
            })}
            <circle cx="100" cy="100" r="42" fill="#ffffff" />
            <text x="100" y="96" textAnchor="middle" fontSize="11" fontWeight="700" fill="#64748b">SALES</text>
            <text x="100" y="113" textAnchor="middle" fontSize="14" fontWeight="800" fill="#0f172a">₹{total}</text>
          </svg>

          <div style={{ flex: 1, minWidth: '220px', display: 'grid', gap: '8px' }}>
            {slices.filter((s) => s.value > 0).map((s, idx) => {
              const pct = ((s.value / total) * 100).toFixed(1);
              return (
                <div key={s.label} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: '#f8fafc', padding: '7px 12px', borderRadius: '10px', fontSize: '0.82rem' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <span style={{ width: '12px', height: '12px', borderRadius: '3px', background: PIE_COLORS[idx % PIE_COLORS.length], display: 'inline-block' }} />
                    <strong>{s.label}</strong>
                  </div>
                  <div>
                    <strong>₹{s.value}</strong> <span style={{ color: '#64748b', fontSize: '0.75rem' }}>({pct}%)</span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};

const downloadBillReceipt = (ord) => {
  const outletBlocks = (ord.subOrders || []).map((s) => `
    <div style="border-top:1px dashed #cbd5e1;padding-top:10px;margin-top:10px;">
      <div style="display:flex;justify-content:space-between;font-weight:700;color:#0f172a;">
        <span>${s.outletName} (PIN: #${s.pickupPin || 4821})</span>
        <span>₹${s.outletSubtotal}</span>
      </div>
      ${(s.items || []).map((it) => `
        <div style="display:flex;justify-content:space-between;font-size:13px;color:#334155;margin-top:4px;">
          <span>${it.quantity} × ${it.itemName}</span>
          <span>${it.isFree ? '<strong style="color:#16a34a;">FREE (₹0)</strong>' : it.lineTotal ? `₹${it.lineTotal}` : ''}</span>
        </div>
      `).join('')}
    </div>
  `).join('');

  const chatpataNote = ord.chatpataQuote || CHATPATA_QUOTES[0];

  const html = `<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8" />
  <title>Matrix Mall Receipt - ${ord.masterOrderId}</title>
  <style>
    body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; background:#f1f5f9; padding:24px; color:#0f172a; }
    .receipt { max-width:420px; margin:0 auto; background:#fff; border-radius:16px; padding:24px; box-shadow:0 10px 30px rgba(15,23,42,0.12); border-top:6px solid #f59e0b; }
    .header { text-align:center; border-bottom:1px solid #e2e8f0; padding-bottom:14px; }
    .badge { display:inline-block; background:#0f172a; color:#fbbf24; font-size:11px; font-weight:800; padding:4px 12px; border-radius:999px; letter-spacing:0.6px; }
    .row { display:flex; justify-content:space-between; font-size:13px; margin-top:6px; color:#475569; }
    .total { display:flex; justify-content:space-between; font-size:17px; font-weight:800; border-top:2px solid #0f172a; padding-top:10px; margin-top:12px; }
    .chatpata { background:#fef3c7; border:1px dashed #f59e0b; color:#92400e; padding:8px 10px; border-radius:10px; font-size:12px; font-weight:800; text-align:center; margin-top:14px; }
    .print-btn { width:100%; margin-top:16px; padding:11px; background:#0f172a; color:#fbbf24; border:none; border-radius:10px; font-weight:800; cursor:pointer; }
    @media print { .print-btn { display:none; } body { background:#fff; padding:0; } .receipt { box-shadow:none; } }
  </style>
</head>
<body>
  <div class="receipt">
    <div class="header">
      <div class="badge">MATRIX MALL • LEVEL 3 FOOD COURT</div>
      <h2 style="margin:10px 0 4px;">TAX INVOICE / RECEIPT</h2>
      <div style="font-size:12px;color:#64748b;">GSTIN: 27AABCM4829K1Z5 • Kurla, Mumbai</div>
    </div>
    <div style="margin-top:12px;">
      <div class="row"><span>Order ID:</span><strong>${ord.masterOrderId}</strong></div>
      <div class="row"><span>Date & Time:</span><span>${ord.createdAt || new Date().toLocaleString()}</span></div>
      <div class="row"><span>Order Mode:</span><strong>${ord.destinationLabel || `Table #${ord.tableId}`}</strong></div>
      <div class="row"><span>Payment Status:</span><strong style="color:#16a34a;">PAID VIA UPI</strong></div>
    </div>
    ${outletBlocks}
    <div style="border-top:1px solid #e2e8f0;margin-top:12px;padding-top:8px;">
      ${ord.subtotal !== undefined ? `<div class="row"><span>Item Subtotal</span><span>₹${ord.subtotal}</span></div>` : ''}
      ${ord.gst !== undefined ? `<div class="row"><span>GST (5%)</span><span>₹${ord.gst}</span></div>` : ''}
      ${ord.modeFee > 0 ? `<div class="row"><span>Eco-Packaging Fee</span><span>₹${ord.modeFee}</span></div>` : ''}
      ${ord.freebieName ? `<div class="row" style="color:#16a34a;"><span>₹249+ Freebie (${ord.freebieName})</span><span>FREE (₹0)</span></div>` : ''}
      ${ord.discount > 0 ? `<div class="row" style="color:#16a34a;"><span>Wallet Points Redeemed</span><span>-₹${ord.discount}</span></div>` : ''}
      <div class="total"><span>TOTAL PAID</span><span>₹${ord.totalAmount}</span></div>
    </div>
    ${ord.earnedCoins > 0 ? `<div style="text-align:center;margin-top:10px;font-size:12px;color:#b45309;font-weight:700;">🎉 +${ord.earnedCoins} Matrix Wallet Points Earned!</div>` : ''}
    <div class="chatpata">${chatpataNote}</div>
    <button class="print-btn" onclick="window.print()">Print / Save as PDF</button>
  </div>
</body>
</html>`;

  const blob = new Blob([html], { type: 'text/html' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `MatrixMall-Receipt-${ord.masterOrderId}.html`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
};

export default function App() {
  const scannedTable = useMemo(() => {
    const t = Number(new URLSearchParams(window.location.search).get('table'));
    return t >= 1 && t <= 50 ? t : null;
  }, []);

  const [orders, setOrders] = useState(() => {
    try { return JSON.parse(localStorage.getItem('mtx_orders') || '[]'); } catch { return []; }
  });

  // Compute occupied tables dynamically from active Dine-In orders
  const occupiedTableIds = useMemo(() => {
    const occ = new Set();
    orders.forEach((o) => {
      const tNum = Number(o.tableId);
      const isDineIn = o.orderType === 'DINE_IN' || (!o.orderType && tNum > 0);
      const hasActive = (o.subOrders || []).some((s) => ACTIVE_ORDER_STATUSES.includes(s.status));
      if (isDineIn && tNum >= 1 && tNum <= 12 && hasActive) {
        occ.add(tNum);
      }
    });
    return occ;
  }, [orders]);

  const availableTables = useMemo(
    () => ALL_TABLES.filter((t) => !occupiedTableIds.has(t)),
    [occupiedTableIds]
  );

  const initialScannedBlocked = Boolean(scannedTable && occupiedTableIds.has(scannedTable));
  const [blockedScanTable, setBlockedScanTable] = useState(initialScannedBlocked ? scannedTable : null);

  const [portal, setPortal] = useState('CUSTOMER');
  const [user, setUser] = useState(null);
  const [email, setEmail] = useState('burger@smartfoodcourt.com');
  const [password, setPassword] = useState('outlet123');

  // Step 1 Selection: Dine-In or Takeaway (Locked once menu starts)
  const [orderType, setOrderType] = useState('DINE_IN');
  const [tableId, setTableId] = useState(() => {
    if (scannedTable && !occupiedTableIds.has(scannedTable)) return scannedTable;
    return availableTables[0] || 1;
  });
  const [pickupSlot, setPickupSlot] = useState('In 15 mins');

  const [screen, setScreen] = useState(() => (scannedTable && !initialScannedBlocked ? 'home' : 'welcome'));
  const [selectedOutletId, setSelectedOutletId] = useState(null);
  const [category, setCategory] = useState('All');
  const [diet, setDiet] = useState('ALL');
  const [search, setSearch] = useState('');
  const [cart, setCart] = useState({});
  const [selectedFreebieId, setSelectedFreebieId] = useState(FREEBIE_OPTIONS[0].id);
  const [bulkNotice, setBulkNotice] = useState('');
  const [friends, setFriends] = useState(1);
  const [showGateway, setShowGateway] = useState(false);
  const [promoIdx, setPromoIdx] = useState(0);
  const [heroIdx, setHeroIdx] = useState(0);

  // Loyalty Card & Wallet Points (Starts with 60 Welcome Wallet Points)
  const [foodieCoins, setFoodieCoins] = useState(() => Number(localStorage.getItem('sfc_coins') || 60));
  const [redeemCoins, setRedeemCoins] = useState(true);

  // Customer Reviews State (Persisted in localStorage & visible to Super Admin)
  const [reviews, setReviews] = useState(() => {
    try { return JSON.parse(localStorage.getItem('mtx_reviews') || '{}'); } catch { return {}; }
  });
  const [reviewingOrderId, setReviewingOrderId] = useState(null);
  const [draftStars, setDraftStars] = useState(5);
  const [draftComment, setDraftComment] = useState('');

  // Staff States
  const [mgrTab, setMgrTab] = useState('orders');
  const [rushOutlets, setRushOutlets] = useState({});
  const [newDish, setNewDish] = useState({ itemName: '', category: 'Burger', price: '', stockQty: 50 });
  const [adminTab, setAdminTab] = useState('ledger');
  const [selectedProfileId, setSelectedProfileId] = useState(0);

  // Data States (Stock & Orders persist live in localStorage)
  const [outlets] = useState(FALLBACK_OUTLETS);
  const [menuItems, setMenuItems] = useState(() => {
    try {
      const savedStockMap = JSON.parse(localStorage.getItem('mtx_menu_stock') || '{}');
      const customItems = JSON.parse(localStorage.getItem('mtx_custom_items') || '[]');
      return [...customItems, ...FALLBACK_MENU].map((item) => ({
        ...item,
        stockQty: savedStockMap[item.itemId] !== undefined ? savedStockMap[item.itemId] : item.stockQty,
      }));
    } catch {
      return FALLBACK_MENU;
    }
  });

  const [profiles, setProfiles] = useState(DEFAULT_PROFILES);
  const [latestOrder, setLatestOrder] = useState(() => {
    try { return JSON.parse(localStorage.getItem('mtx_orders') || '[]')[0] || null; } catch { return null; }
  });

  // Automatically switch selected table if current table becomes occupied
  useEffect(() => {
    if (occupiedTableIds.has(tableId) && availableTables.length > 0) {
      setTableId(availableTables[0]);
    }
  }, [occupiedTableIds, tableId, availableTables]);

  useEffect(() => {
    try {
      const stockMap = {};
      menuItems.forEach((m) => { stockMap[m.itemId] = m.stockQty; });
      localStorage.setItem('mtx_menu_stock', JSON.stringify(stockMap));
    } catch { /* Ignore */ }
  }, [menuItems]);

  useEffect(() => {
    try { localStorage.setItem('mtx_orders', JSON.stringify(orders)); } catch { /* Ignore */ }
  }, [orders]);

  useEffect(() => {
    try { localStorage.setItem('mtx_reviews', JSON.stringify(reviews)); } catch { /* Ignore */ }
  }, [reviews]);

  useEffect(() => {
    localStorage.setItem('sfc_coins', String(foodieCoins));
  }, [foodieCoins]);

  // Shuffle Hero Food Images & Promo Carousel
  useEffect(() => {
    const heroTimer = setInterval(() => {
      setHeroIdx((prev) => (prev + 1) % HERO_SHOWCASE.length);
    }, 2200);
    const slideTimer = setInterval(() => {
      setPromoIdx((prev) => (prev + 1) % PROMO_SLIDES.length);
    }, 3200);
    return () => { clearInterval(heroTimer); clearInterval(slideTimer); };
  }, []);

  const fetchAll = async () => {
    try {
      const [ordRes, pRes] = await Promise.all([
        fetch(`${API_BASE}/orders`),
        fetch(`${API_BASE}/payment-settings`),
      ]);
      if (ordRes.ok) { const d = await ordRes.json(); if (d.length) { setOrders(d); if (!latestOrder) setLatestOrder(d[0]); } }
      if (pRes.ok) { const d = await pRes.json(); if (d.length) setProfiles(d); }
    } catch { /* Keeps saved local orders & stock active */ }
  };

  useEffect(() => { fetchAll(); }, []);

  // Compute live outlet rating combining base rating + customer submitted reviews
  const getOutletLiveRating = (outlet) => {
    const outletReviews = Object.values(reviews).filter((r) => (r.outletIds || []).includes(outlet.outletId));
    if (outletReviews.length === 0) return { rating: outlet.rating, count: 0 };
    const avg = (outlet.rating + outletReviews.reduce((acc, r) => acc + r.stars, 0)) / (outletReviews.length + 1);
    return { rating: avg.toFixed(1), count: outletReviews.length };
  };

  // Loyalty Card Tier Calculation
  const loyaltyTier = useMemo(() => {
    if (orders.length >= 5 || foodieCoins >= 250) return { name: 'MATRIX PLATINUM VIP', badge: '15% Cashback + Priority', nextMsg: 'Top VIP Tier Unlocked!' };
    if (orders.length >= 2 || foodieCoins >= 120) return { name: 'GOLD FOODIE MEMBER', badge: '15% Wallet Cashback', nextMsg: `${Math.max(1, 5 - orders.length)} more orders to Platinum` };
    return { name: 'SILVER REGULAR MEMBER', badge: '15% Wallet Cashback', nextMsg: `${Math.max(1, 2 - orders.length)} more orders to Gold` };
  }, [orders.length, foodieCoins]);

  const activeOutlet = outlets.find((o) => o.outletId === selectedOutletId) || null;

  const categories = useMemo(() => {
    const list = selectedOutletId ? menuItems.filter((m) => m.outletId === selectedOutletId) : menuItems;
    return ['All', ...new Set(list.map((m) => m.category))];
  }, [menuItems, selectedOutletId]);

  const filteredMenu = menuItems.filter((m) => {
    if (selectedOutletId && m.outletId !== selectedOutletId) return false;
    const nonVeg = checkNonVeg(m);
    if (diet === 'VEG' && nonVeg) return false;
    if (diet === 'NON_VEG' && !nonVeg) return false;
    if (category !== 'All' && m.category !== category) return false;
    if (search.trim() && !m.itemName.toLowerCase().includes(search.toLowerCase())) return false;
    return true;
  });

  const summary = useMemo(() => {
    const groups = [], map = {};
    let subtotal = 0, count = 0;
    Object.entries(cart).forEach(([id, qty]) => {
      const item = menuItems.find((m) => m.itemId === Number(id));
      if (!item) return;
      subtotal += item.price * qty;
      count += qty;
      if (!map[item.outletId]) {
        const prof = profiles.find((p) => p.outletId === item.outletId) || profiles[0];
        map[item.outletId] = { outletId: item.outletId, outletName: item.outletName, prof, items: [], sub: 0 };
        groups.push(map[item.outletId]);
      }
      map[item.outletId].items.push({ ...item, qty });
      map[item.outletId].sub += item.price * qty;
    });

    const freebieUnlocked = subtotal >= FREEBIE_THRESHOLD;
    const activeFreebie = freebieUnlocked
      ? FREEBIE_OPTIONS.find((f) => f.id === selectedFreebieId) || FREEBIE_OPTIONS[0]
      : null;

    if (activeFreebie) {
      if (!map[activeFreebie.outletId]) {
        const prof = profiles.find((p) => p.outletId === activeFreebie.outletId) || profiles[0];
        map[activeFreebie.outletId] = { outletId: activeFreebie.outletId, outletName: activeFreebie.outletName, prof, items: [], sub: 0 };
        groups.push(map[activeFreebie.outletId]);
      }
      map[activeFreebie.outletId].items.push({
        itemId: activeFreebie.id,
        itemName: `${activeFreebie.itemName} (FREE Add-On)`,
        price: 0,
        qty: 1,
        img: activeFreebie.img,
        isFree: true,
      });
    }

    const gst = count > 0 ? Math.round(subtotal * 0.05) : 0;
    const modeFee = count === 0 ? 0 : orderType === 'TAKEAWAY' ? 15 : 0;
    const discount = redeemCoins && count > 0 ? Math.min(foodieCoins, 60, subtotal) : 0;
    const total = count > 0 ? Math.max(1, subtotal + gst + modeFee - discount) : 0;
    const earnedCoins = Math.floor(subtotal * 0.15);
    const amountToFreebie = Math.max(0, FREEBIE_THRESHOLD - subtotal);

    return { groups, subtotal, gst, modeFee, discount, total, perPerson: Math.ceil(total / friends), count, earnedCoins, freebieUnlocked, activeFreebie, amountToFreebie };
  }, [cart, menuItems, profiles, friends, redeemCoins, foodieCoins, orderType, selectedFreebieId]);

  const activePayee = summary.groups.length === 1 ? summary.groups[0].prof : profiles[0];
  const editProfile = profiles.find((p) => p.outletId === selectedProfileId) || profiles[0];
  const orderModeLabel = orderType === 'DINE_IN' ? `Dine-In • Table #${tableId}` : `Takeaway • ${pickupSlot}`;

  // Pie chart data for Super Admin (All 6 Outlets)
  const adminOutletPieSlices = useMemo(() => {
    return outlets.map((o) => {
      const rev = orders
        .flatMap((ord) => (ord.subOrders || []).filter((s) => s.outletId === o.outletId && s.status !== 'REJECTED'))
        .reduce((a, b) => a + Number(b.outletSubtotal || 0), 0);
      return { label: o.name, value: rev };
    });
  }, [outlets, orders]);

  // Pie chart data for Individual Outlet Manager (Category Breakdown)
  const outletCategoryPieSlices = useMemo(() => {
    if (!user?.outletId) return [];
    const catMap = {};
    orders.forEach((ord) => {
      (ord.subOrders || [])
        .filter((s) => s.outletId === user.outletId && s.status !== 'REJECTED')
        .forEach((s) => {
          (s.items || []).forEach((it) => {
            if (it.isFree) return;
            const menuMatch = menuItems.find((m) => m.itemName === it.itemName);
            const cat = menuMatch?.category || 'Specials';
            catMap[cat] = (catMap[cat] || 0) + Number(it.lineTotal || 0);
          });
        });
    });
    return Object.entries(catMap).map(([label, value]) => ({ label, value }));
  }, [orders, user, menuItems]);

  // All customer reviews enriched with order & outlet info for Super Admin
  const allCustomerReviews = useMemo(() => {
    return Object.entries(reviews)
      .map(([masterOrderId, rev]) => {
        const ord = orders.find((o) => o.masterOrderId === masterOrderId);
        const outletNames =
          rev.outletNames ||
          (ord ? [...new Set((ord.subOrders || []).map((s) => s.outletName))] : (rev.outletIds || []).map((id) => outlets.find((o) => o.outletId === id)?.name || `Outlet #${id}`));
        return {
          masterOrderId,
          ...rev,
          outletNames,
          totalAmount: ord?.totalAmount,
          destinationLabel: ord?.destinationLabel,
        };
      })
      .reverse();
  }, [reviews, orders, outlets]);

  const updateQty = (item, delta) => {
    if (item.isFree) return;
    const liveItem = menuItems.find((m) => m.itemId === item.itemId) || item;
    if (liveItem.stockQty <= 0) return;
    const currentQty = cart[liveItem.itemId] || 0;
    if (delta > 0 && currentQty >= 10) {
      setBulkNotice(`Max 10 qty allowed for "${liveItem.itemName}". Please contact ${liveItem.outletName} directly for bulk orders.`);
      setTimeout(() => setBulkNotice(''), 4000);
      return;
    }
    if (delta > 0 && currentQty >= liveItem.stockQty) {
      setBulkNotice(`Only ${liveItem.stockQty} left in stock today for "${liveItem.itemName}".`);
      setTimeout(() => setBulkNotice(''), 3500);
      return;
    }
    setBulkNotice('');
    setCart((prev) => {
      const next = (prev[liveItem.itemId] || 0) + delta;
      if (next <= 0) { const c = { ...prev }; delete c[liveItem.itemId]; return c; }
      return next <= Math.min(10, liveItem.stockQty) ? { ...prev, [liveItem.itemId]: next } : prev;
    });
  };

  const confirmPayment = async () => {
    if (orderType === 'DINE_IN' && occupiedTableIds.has(tableId)) {
      setBulkNotice(`Table #${tableId} is currently occupied! Please select another vacant table.`);
      setShowGateway(false);
      setScreen('welcome');
      return;
    }

    const orderedCart = { ...cart };
    const freebieItem = summary.activeFreebie;

    // Immediately deduct ordered quantities + freebie item from live stock
    setMenuItems((prev) =>
      prev.map((m) => {
        const orderedQty = orderedCart[m.itemId] || 0;
        const freebieDeduct = freebieItem && m.itemName === freebieItem.itemName ? 1 : 0;
        const totalDeduct = orderedQty + freebieDeduct;
        if (totalDeduct <= 0) return m;
        return { ...m, stockQty: Math.max(0, m.stockQty - totalDeduct) };
      })
    );

    try {
      const res = await fetch(`${API_BASE}/orders`, {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ tableId: orderType === 'DINE_IN' ? tableId : 0, paymentMethod: 'UPI', items: Object.entries(orderedCart).map(([itemId, quantity]) => ({ itemId: Number(itemId), quantity })) }),
      });
      if (res.ok) await fetchAll();
    } catch { /* Offline fallback */ }

    const updatedCoins = foodieCoins - summary.discount + summary.earnedCoins;
    setFoodieCoins(updatedCoins);

    const chatpataQuote = CHATPATA_QUOTES[orders.length % CHATPATA_QUOTES.length];

    const localOrd = {
      masterOrderId: `MTX-${Math.floor(100000 + Math.random() * 900000)}`,
      createdAt: new Date().toLocaleString(),
      orderType,
      destinationLabel: orderModeLabel,
      tableId: orderType === 'DINE_IN' ? tableId : 'TAKEAWAY',
      subtotal: summary.subtotal,
      gst: summary.gst,
      modeFee: summary.modeFee,
      discount: summary.discount,
      freebieName: freebieItem ? freebieItem.itemName : null,
      chatpataQuote,
      totalAmount: summary.total,
      earnedCoins: summary.earnedCoins,
      rawCart: orderedCart,
      subOrders: summary.groups.map((g, idx) => ({
        subOrderId: Date.now() + idx, pickupPin: Math.floor(1000 + Math.random() * 9000),
        outletId: g.outletId, outletName: g.outletName, outletSubtotal: g.sub, status: 'PENDING_ACCEPTANCE',
        items: g.items.map((i) => ({ itemName: i.itemName, quantity: i.qty, lineTotal: i.price * i.qty, isFree: Boolean(i.isFree) })),
      })),
    };
    setOrders((p) => [localOrd, ...p]);
    setLatestOrder(localOrd);
    setCart({});
    setShowGateway(false);
    playChime();
    setScreen('tracking');
  };

  const handleSubmitReview = (ord) => {
    const outletIds = [...new Set((ord.subOrders || []).map((s) => s.outletId))];
    const outletNames = [...new Set((ord.subOrders || []).map((s) => s.outletName))];
    setReviews((prev) => ({
      ...prev,
      [ord.masterOrderId]: {
        stars: draftStars,
        comment: draftComment.trim() || 'Fresh & delicious!',
        outletIds,
        outletNames,
        createdAt: new Date().toLocaleString(),
      },
    }));
    setReviewingOrderId(null);
    setDraftComment('');
    setDraftStars(5);
  };

  const handleInstantReorder = (ord) => {
    if (ord.orderType) setOrderType(ord.orderType);
    if (ord.rawCart) {
      const clampedCart = {};
      Object.entries(ord.rawCart).forEach(([id, qty]) => {
        const m = menuItems.find((item) => item.itemId === Number(id));
        if (m && m.stockQty > 0) clampedCart[id] = Math.min(qty, m.stockQty, 10);
      });
      setCart(clampedCart);
    }
    setScreen('cart');
  };

  const handleStockChange = (itemId, stockQty) => {
    const safeStock = Math.max(0, Number(stockQty) || 0);
    setMenuItems((prev) => prev.map((m) => (m.itemId === itemId ? { ...m, stockQty: safeStock } : m)));
  };

  const handleStatusChange = (subOrderId, status) => {
    if (status === 'READY_TO_COLLECT' || status === 'ACCEPTED') playChime();
    setOrders((prev) => prev.map((o) => ({ ...o, subOrders: o.subOrders.map((s) => (s.subOrderId === subOrderId ? { ...s, status } : s)) })));
    if (latestOrder) setLatestOrder((prev) => ({ ...prev, subOrders: prev.subOrders.map((s) => (s.subOrderId === subOrderId ? { ...s, status } : s)) }));
  };

  const handleAddNewDish = (e) => {
    e.preventDefault();
    if (!newDish.itemName || !newDish.price) return;
    const item = {
      itemId: Date.now(), outletId: user.outletId, outletName: user.outletName,
      category: newDish.category, itemName: newDish.itemName, price: Number(newDish.price),
      stockQty: Math.max(1, Number(newDish.stockQty) || 50)
    };
    item.img = getFoodImage(item);
    setMenuItems((prev) => [item, ...prev]);
    try {
      const prevCustom = JSON.parse(localStorage.getItem('mtx_custom_items') || '[]');
      localStorage.setItem('mtx_custom_items', JSON.stringify([item, ...prevCustom]));
    } catch { /* Ignore */ }
    setNewDish({ itemName: '', category: newDish.category, price: '', stockQty: 50 });
  };

  const handleLogin = (e) => {
    e.preventDefault();
    if (portal === 'ADMIN' && email === 'admin@smartfoodcourt.com' && password === 'admin123') setUser({ role: 'ADMIN', fullName: 'Matrix Mall Admin' });
    else if (portal === 'OUTLET_MANAGER' && password === 'outlet123') {
      const map = { burger: [1, 'Burger Cafe'], pizza: [2, 'Pizza Place'], asian: [3, 'Asian Wok'], cool: [4, 'Cool Cream'], roll: [5, 'Rolls Nation'], momo: [6, 'Momo Junction'] };
      const [id, name] = map[email.split('@')[0]] || [1, 'Burger Cafe'];
      setUser({ role: 'OUTLET_MANAGER', outletId: id, outletName: name });
    }
  };

  const renderStatusBadge = (status) => {
    const map = {
      PENDING_ACCEPTANCE: { label: 'AWAITING OUTLET ACCEPTANCE', bg: '#fef3c7', color: '#b45309' },
      ACCEPTED: { label: 'ACCEPTED BY COUNTER', bg: '#dbeafe', color: '#1d4ed8' },
      PREPARING: { label: 'PREPARING', bg: '#ffedd5', color: '#c2410c' },
      READY_TO_COLLECT: { label: 'READY FOR PICKUP', bg: '#dcfce7', color: '#15803d' },
      COMPLETED: { label: 'COMPLETED', bg: '#e2e8f0', color: '#334155' },
      REJECTED: { label: 'DECLINED BY OUTLET', bg: '#fee2e2', color: '#b91c1c' },
    };
    const st = map[status] || { label: status, bg: '#e2e8f0', color: '#334155' };
    return (
      <span style={{ background: st.bg, color: st.color, padding: '4px 9px', borderRadius: '999px', fontSize: '0.64rem', fontWeight: 800 }}>
        {st.label}
      </span>
    );
  };

  const currentSlide = PROMO_SLIDES[promoIdx];
  const currentHeroFood = HERO_SHOWCASE[heroIdx];

  return (
    <div>
      {/* TOP PORTAL SWITCHER */}
      <div className="portal-switcher-bar" style={{ background: '#0b0f19', borderBottom: '1px solid #1e293b' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontWeight: 800, letterSpacing: '0.4px' }}>
          <Building2 size={16} color="#f59e0b" /> MATRIX MALL • FOOD COURT
        </div>
        <div className="portal-pills">
          <button className={`portal-pill ${portal === 'CUSTOMER' ? 'active' : ''}`} style={portal === 'CUSTOMER' ? { background: '#f59e0b', color: '#0b0f19' } : {}} onClick={() => setPortal('CUSTOMER')}>1. Customer Mobile App</button>
          <button className={`portal-pill ${portal === 'OUTLET_MANAGER' ? 'active' : ''}`} style={portal === 'OUTLET_MANAGER' ? { background: '#f59e0b', color: '#0b0f19' } : {}} onClick={() => { setPortal('OUTLET_MANAGER'); setEmail('burger@smartfoodcourt.com'); setPassword('outlet123'); }}>2. Outlet Manager (Desktop)</button>
          <button className={`portal-pill ${portal === 'ADMIN' ? 'active' : ''}`} style={portal === 'ADMIN' ? { background: '#f59e0b', color: '#0b0f19' } : {}} onClick={() => { setPortal('ADMIN'); setEmail('admin@smartfoodcourt.com'); setPassword('admin123'); }}>3. Matrix Mall Admin (Desktop)</button>
        </div>
      </div>

      {/* 1. CUSTOMER MOBILE APP */}
      {portal === 'CUSTOMER' && (
        <div className="customer-stage" style={{ background: 'radial-gradient(circle at top, #1e293b 0%, #090d16 100%)' }}>
          <div className="phone-shell" style={{ position: 'relative' }}>
            <div className="phone-notch" />

            {/* BLOCKED QR SCAN OVERLAY WHEN SCANNED TABLE IS OCCUPIED */}
            {blockedScanTable && (
              <div style={{ position: 'absolute', inset: 0, background: 'rgba(11,15,25,0.92)', zIndex: 70, display: 'flex', alignItems: 'center', padding: '18px' }}>
                <div style={{ width: '100%', background: '#fff', borderRadius: '22px', padding: '20px', textAlign: 'center', borderTop: '6px solid #dc2626' }}>
                  <AlertTriangle size={40} color="#dc2626" style={{ margin: '0 auto 8px' }} />
                  <h3 style={{ margin: '0 0 6px', color: '#0f172a' }}>Table #{blockedScanTable} is Occupied</h3>
                  <p style={{ fontSize: '0.78rem', color: '#475569', margin: '0 0 14px', lineHeight: 1.4 }}>
                    This QR code cannot be scanned right now because Table #{blockedScanTable} already has an active dining session.
                  </p>
                  <button
                    className="btn-brand"
                    style={{ background: '#0f172a', color: '#fbbf24' }}
                    onClick={() => {
                      setBlockedScanTable(null);
                      setScreen('welcome');
                    }}
                  >
                    Choose an Available Table
                  </button>
                </div>
              </div>
            )}

            {/* BULK ORDER / STOCK LIMIT TOAST */}
            {bulkNotice && (
              <div style={{
                position: 'absolute', top: '64px', left: '14px', right: '14px', zIndex: 60,
                background: '#0f172a', color: '#fff', borderLeft: '4px solid #f59e0b',
                padding: '10px 12px', borderRadius: '12px', fontSize: '0.75rem', fontWeight: 700,
                boxShadow: '0 10px 25px rgba(0,0,0,0.35)'
              }}>
                ⚠️ {bulkNotice}
              </div>
            )}

            {/* BIGGER RAZORPAY / MATRIX SPLIT PAYMENT QR MODAL */}
            {showGateway && (
              <div style={{ position: 'absolute', inset: 0, background: 'rgba(11,15,25,0.88)', zIndex: 50, display: 'flex', alignItems: 'center', padding: '14px' }}>
                <div style={{ width: '100%', background: '#fff', borderRadius: '22px', padding: '16px', textAlign: 'center' }}>
                  <div style={{ fontSize: '0.7rem', fontWeight: 800, color: '#d97706' }}>MATRIX MALL PAY • {orderType.replace('_', ' ')}</div>
                  <h4 style={{ margin: '4px 0' }}>{activePayee.merchantName}</h4>
                  <img
                    src={getRealPaymentQr(summary.perPerson, orderModeLabel)}
                    alt="UPI QR"
                    style={{ width: '225px', height: '225px', margin: '10px auto', display: 'block', border: '3px solid #f59e0b', borderRadius: '16px', padding: '4px', background: '#fff' }}
                  />
                  <div style={{ fontSize: '0.8rem', fontWeight: 800 }}>UPI: {activePayee.upiId} • Pay ₹{summary.perPerson}</div>
                  <div style={{ background: '#f8fafc', padding: '8px', borderRadius: '10px', margin: '10px 0', fontSize: '0.72rem', textAlign: 'left' }}>
                    {summary.groups.map((g) => (
                      <div key={g.outletId} style={{ display: 'flex', justifyContent: 'space-between' }}>
                        <span>→ {g.outletName} ({g.prof.upiId})</span><strong>₹{g.sub}</strong>
                      </div>
                    ))}
                    {summary.activeFreebie && (
                      <div style={{ color: '#16a34a', fontWeight: 700 }}>🎁 Freebie: {summary.activeFreebie.itemName} (₹0)</div>
                    )}
                    {summary.modeFee > 0 && <div>Eco-Packaging Fee: ₹{summary.modeFee}</div>}
                    {summary.discount > 0 && <div style={{ color: '#16a34a', fontWeight: 700 }}>Wallet Points: -₹{summary.discount}</div>}
                  </div>
                  <button className="btn-brand" style={{ background: '#0f172a', color: '#fbbf24' }} onClick={confirmPayment}><ShieldCheck size={16} /> Pay ₹{summary.perPerson} (+{summary.earnedCoins} Pts)</button>
                  <button onClick={() => setShowGateway(false)} style={{ marginTop: '8px', background: 'none', border: 'none', color: '#64748b', cursor: 'pointer', fontWeight: 700 }}>Cancel</button>
                </div>
              </div>
            )}

            {screen !== 'welcome' && (
              <div className="phone-topbar">
                <button className="icon-circle-btn" onClick={() => {
                  if (screen === 'checkout') setScreen('cart');
                  else if (screen === 'home' && selectedOutletId) { setSelectedOutletId(null); setCategory('All'); setDiet('ALL'); }
                  else if (summary.count === 0) setScreen('welcome');
                  else setScreen('home');
                }}>
                  <ArrowLeft size={16} />
                </button>
                <div style={{ textAlign: 'center' }}>
                  <div style={{ fontSize: '0.62rem', color: '#d97706', fontWeight: 800, letterSpacing: '0.5px' }}>
                    MATRIX MALL • <Lock size={9} style={{ verticalAlign: 'middle' }} /> {orderModeLabel.toUpperCase()}
                  </div>
                  <h2>{activeOutlet ? activeOutlet.name : 'Matrix Food Court'}</h2>
                </div>
                <button
                  onClick={() => setScreen('tracking')}
                  title="Open Matrix Loyalty Card & Wallet"
                  style={{ display: 'flex', alignItems: 'center', gap: '4px', background: '#fef3c7', border: '1px solid #f59e0b', padding: '5px 9px', borderRadius: '999px', fontSize: '0.72rem', fontWeight: 800, color: '#b45309', cursor: 'pointer' }}
                >
                  <Coins size={13} /> {foodieCoins}
                </button>
              </div>
            )}

            {/* STEP 1: MATRIX MALL WELCOME SCREEN */}
            {screen === 'welcome' ? (
              <div
                className="flavor-hero-welcome"
                style={{
                  background: 'linear-gradient(160deg, #0b0f19 0%, #172033 55%, #1e293b 100%)',
                  color: '#f8fafc',
                }}
              >
                <div>
                  <span style={{
                    background: 'rgba(245, 158, 11, 0.16)', border: '1px solid rgba(245, 158, 11, 0.45)',
                    color: '#fbbf24', padding: '5px 14px', borderRadius: '999px', fontSize: '0.7rem', fontWeight: 800, letterSpacing: '0.6px'
                  }}>
                    MATRIX MALL • LEVEL 3 FOOD COURT
                  </span>
                  <h1 style={{ fontSize: '1.68rem', fontWeight: 800, lineHeight: 1.15, marginTop: '8px', color: '#ffffff' }}>
                    Taste Every <span style={{ color: '#fbbf24' }}>World Flavor</span>
                  </h1>

                  {/* AUTO-SHUFFLING ALL-CUISINE SHOWCASE */}
                  <div style={{ position: 'relative', margin: '10px auto 2px' }}>
                    <img
                      src={currentHeroFood.img}
                      alt={currentHeroFood.label}
                      className="hero-burger-img"
                      style={{
                        width: '124px',
                        height: '124px',
                        border: '4px solid rgba(251, 191, 36, 0.45)',
                        boxShadow: '0 18px 36px rgba(0, 0, 0, 0.5)',
                        transition: 'all 0.45s ease'
                      }}
                    />
                    <div style={{
                      display: 'inline-block', background: 'rgba(15, 23, 42, 0.85)',
                      border: '1px solid rgba(251, 191, 36, 0.35)', color: '#fde68a',
                      padding: '3px 12px', borderRadius: '999px', fontSize: '0.68rem', fontWeight: 700, marginTop: '6px'
                    }}>
                      {currentHeroFood.label}
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'center', gap: '5px', marginTop: '5px' }}>
                      {HERO_SHOWCASE.map((_, idx) => (
                        <span key={idx} onClick={() => setHeroIdx(idx)} style={{
                          width: heroIdx === idx ? '16px' : '6px', height: '6px', borderRadius: '999px',
                          background: heroIdx === idx ? '#fbbf24' : 'rgba(255,255,255,0.28)', cursor: 'pointer', transition: 'all 0.25s'
                        }} />
                      ))}
                    </div>
                  </div>
                </div>

                <div style={{ background: 'rgba(255,255,255,0.07)', border: '1px solid rgba(255,255,255,0.12)', backdropFilter: 'blur(10px)', padding: '12px', borderRadius: '18px' }}>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '6px', background: 'rgba(0,0,0,0.35)', padding: '4px', borderRadius: '999px', marginBottom: '8px' }}>
                    {[
                      { id: 'DINE_IN', label: 'Dine-In', icon: Utensils },
                      { id: 'TAKEAWAY', label: 'Takeaway', icon: ShoppingBag },
                    ].map((m) => {
                      const Icon = m.icon;
                      const active = orderType === m.id;
                      return (
                        <button
                          key={m.id}
                          type="button"
                          onClick={() => setOrderType(m.id)}
                          style={{
                            background: active ? '#fbbf24' : 'transparent',
                            color: active ? '#0b0f19' : '#e2e8f0',
                            border: 'none', borderRadius: '999px', padding: '8px 10px',
                            fontSize: '0.78rem', fontWeight: 800, display: 'flex',
                            alignItems: 'center', justifyContent: 'center', gap: '6px', cursor: 'pointer',
                          }}
                        >
                          <Icon size={13} /> {m.label}
                        </button>
                      );
                    })}
                  </div>

                  {orderType === 'DINE_IN' ? (
                    availableTables.length === 0 ? (
                      <div style={{ padding: '10px', textAlign: 'center', color: '#fca5a5', fontSize: '0.76rem', fontWeight: 700 }}>
                        All 12 Dine-In tables are currently occupied. Please switch to Takeaway!
                      </div>
                    ) : (
                      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '12px', marginTop: '6px' }}>
                        <img
                          src={getRealTableQr(tableId)}
                          alt="Table QR"
                          style={{ width: '138px', height: '138px', borderRadius: '14px', background: '#fff', padding: '6px', flexShrink: 0 }}
                        />
                        <div style={{ textAlign: 'left', flex: 1 }}>
                          <div style={{ fontSize: '0.78rem', fontWeight: 800, color: '#fbbf24' }}>Scan Vacant Table QR</div>
                          <div style={{ fontSize: '0.66rem', color: '#94a3b8', marginTop: '2px' }}>
                            {availableTables.length} of 12 free ({occupiedTableIds.size} occupied hidden)
                          </div>
                          <select value={tableId} onChange={(e) => setTableId(Number(e.target.value))} style={{ width: '100%', padding: '7px 10px', borderRadius: '8px', border: 'none', fontWeight: 800, marginTop: '6px', background: '#fff', color: '#0f172a' }}>
                            {availableTables.map((n) => <option key={n} value={n}>Matrix Table #{n} (Available)</option>)}
                          </select>
                        </div>
                      </div>
                    )
                  ) : (
                    <select className="staff-input" style={{ marginTop: '4px', fontWeight: 700 }} value={pickupSlot} onChange={(e) => setPickupSlot(e.target.value)}>
                      <option>Matrix Counter Pickup • 15 mins</option>
                      <option>Matrix Counter Pickup • 30 mins</option>
                      <option>Matrix Counter Pickup • 45 mins</option>
                    </select>
                  )}
                </div>

                <button
                  className="btn-white-pill"
                  disabled={orderType === 'DINE_IN' && availableTables.length === 0}
                  style={{ background: 'linear-gradient(135deg, #f59e0b 0%, #fbbf24 100%)', color: '#0b0f19', fontWeight: 800, opacity: orderType === 'DINE_IN' && availableTables.length === 0 ? 0.5 : 1 }}
                  onClick={() => setScreen('home')}
                >
                  Enter Matrix Food Court ({orderType === 'DINE_IN' ? `Table #${tableId}` : 'Takeaway'})
                </button>
              </div>
            ) : (
              <div className="phone-body">
                {screen === 'home' && (
                  <div>
                    {/* LOCKED MODE STRIP */}
                    <div style={{ background: '#0f172a', color: '#fff', padding: '8px 12px', borderRadius: '999px', marginBottom: '10px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '0.73rem' }}>
                      <span><Lock size={11} color="#fbbf24" style={{ verticalAlign: 'middle' }} /> <strong>{orderModeLabel}</strong></span>
                      <span style={{ color: '#fbbf24', fontWeight: 700 }}>🎁 ₹249+ Free Choco Lava!</span>
                    </div>

                    {/* MOVING AUTO-SLIDING ADS & DISCOUNT BANNER */}
                    <div style={{
                      background: 'linear-gradient(135deg, #0f172a 0%, #1e293b 70%, #b45309 140%)', color: '#fff', padding: '14px', borderRadius: '20px',
                      marginBottom: '12px', display: 'flex', justifyContent: 'space-between', alignItems: 'center',
                      boxShadow: '0 10px 24px rgba(15,23,42,0.22)', transition: 'all 0.4s ease'
                    }}>
                      <div style={{ flex: 1, paddingRight: '8px' }}>
                        <span style={{ background: 'rgba(251,191,36,0.2)', color: '#fbbf24', padding: '2px 8px', borderRadius: '999px', fontSize: '0.64rem', fontWeight: 800 }}>
                          <Sparkles size={10} style={{ verticalAlign: 'middle' }} /> MATRIX MALL • {currentSlide.badge}
                        </span>
                        <div style={{ fontSize: '1.02rem', fontWeight: 800, marginTop: '4px' }}>{currentSlide.title}</div>
                        <div style={{ fontSize: '0.72rem', opacity: 0.9, marginTop: '2px' }}>{currentSlide.sub}</div>
                        <div style={{ display: 'flex', gap: '4px', marginTop: '8px' }}>
                          {PROMO_SLIDES.map((_, idx) => (
                            <span key={idx} onClick={() => setPromoIdx(idx)} style={{
                              width: promoIdx === idx ? '16px' : '6px', height: '6px', borderRadius: '999px',
                              background: promoIdx === idx ? '#fbbf24' : 'rgba(255,255,255,0.35)', cursor: 'pointer', transition: 'all 0.2s'
                            }} />
                          ))}
                        </div>
                      </div>
                      <img src={currentSlide.img} alt={currentSlide.title} style={{ width: '78px', height: '78px', borderRadius: '16px', objectFit: 'cover', border: '2px solid rgba(251,191,36,0.4)' }} />
                    </div>

                    {/* SEARCH BAR */}
                    <div style={{ position: 'relative', marginBottom: '12px' }}>
                      <Search size={15} style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: '#64748b' }} />
                      <input placeholder="Search 120 dishes in Matrix Mall..." value={search} onChange={(e) => setSearch(e.target.value)} style={{ width: '100%', padding: '10px 12px 10px 35px', borderRadius: '999px', border: '1px solid #e2e8f0', background: '#fff', fontSize: '0.82rem' }} />
                    </div>

                    {/* FIRST PAGE: 6 OUTLETS WITH AMAZING COVER QUOTES */}
                    {!selectedOutletId && !search.trim() ? (
                      <div>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
                          <strong style={{ fontSize: '0.88rem' }}>Matrix Mall Kitchens</strong>
                          <span style={{ fontSize: '0.7rem', color: '#d97706', fontWeight: 700 }}>6 Counters • 20 Items Each</span>
                        </div>
                        <div className="food-grid-2">
                          {outlets.map((o) => {
                            const rushExtra = rushOutlets[o.outletId] ? 10 : 0;
                            const wait = 6 + (o.activeOrdersCount || 0) * 3 + rushExtra;
                            const outletPhoto = o.img || OUTLET_IMAGES_BY_ID[o.outletId];
                            const liveRate = getOutletLiveRating(o);
                            return (
                              <div key={o.outletId} className="food-photo-card" style={{ cursor: 'pointer' }} onClick={() => { setSelectedOutletId(o.outletId); setCategory('All'); setDiet('ALL'); }}>
                                <div className="food-photo-wrap" style={{ height: '112px' }}>
                                  <img src={outletPhoto} alt={o.name} />
                                  <span className="food-badge-pill" style={{ background: 'rgba(15,23,42,0.88)', color: '#fbbf24' }}>~{wait} mins</span>
                                  <div style={{
                                    position: 'absolute', bottom: 0, left: 0, right: 0,
                                    background: 'linear-gradient(to top, rgba(11,15,25,0.94), rgba(11,15,25,0.1))',
                                    color: '#fde68a', fontSize: '0.62rem', fontWeight: 800,
                                    padding: '12px 7px 5px', lineHeight: 1.2
                                  }}>
                                    {OUTLET_COVER_QUOTES[o.outletId]}
                                  </div>
                                </div>
                                <div style={{ padding: '9px 10px' }}>
                                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                    <strong style={{ fontSize: '0.84rem' }}>{o.name}</strong>
                                    <span style={{ fontSize: '0.7rem', fontWeight: 800, color: '#d97706', display: 'flex', alignItems: 'center', gap: '2px' }}>
                                      <Star size={11} fill="#f59e0b" color="#f59e0b" /> {liveRate.rating}{liveRate.count > 0 ? ` (${liveRate.count})` : ''}
                                    </span>
                                  </div>
                                  <div style={{ fontSize: '0.66rem', color: '#64748b', marginTop: '2px' }}>{o.tag}</div>
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    ) : (
                      /* OUTLET-SPECIFIC MENU VIEW */
                      <div>
                        {activeOutlet && (
                          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: '#0f172a', color: '#fff', padding: '10px 12px', borderRadius: '14px', marginBottom: '10px' }}>
                            <div>
                              <strong style={{ fontSize: '0.92rem', color: '#fbbf24' }}>{activeOutlet.name}</strong>
                              <div style={{ fontSize: '0.68rem', color: '#fde68a', fontWeight: 700 }}>{OUTLET_COVER_QUOTES[activeOutlet.outletId]}</div>
                            </div>
                            <button className="btn-brand-sm" style={{ background: '#fbbf24', color: '#0b0f19' }} onClick={() => { setSelectedOutletId(null); setCategory('All'); setDiet('ALL'); }}>All Outlets</button>
                          </div>
                        )}

                        {/* PURE VEG / NON-VEG + OUTLET CATEGORY TABS */}
                        <div style={{ display: 'flex', gap: '6px', overflowX: 'auto', paddingBottom: '8px', marginBottom: '8px' }}>
                          <button className={`cat-chip ${diet === 'VEG' ? 'active' : ''}`} style={diet === 'VEG' ? { background: '#0f172a', color: '#fbbf24', display: 'inline-flex', alignItems: 'center', gap: '5px' } : { display: 'inline-flex', alignItems: 'center', gap: '5px' }} onClick={() => setDiet(diet === 'VEG' ? 'ALL' : 'VEG')}>
                            <DietMark nonVeg={false} /> Pure Veg
                          </button>
                          <button className={`cat-chip ${diet === 'NON_VEG' ? 'active' : ''}`} style={diet === 'NON_VEG' ? { background: '#0f172a', color: '#fbbf24', display: 'inline-flex', alignItems: 'center', gap: '5px' } : { display: 'inline-flex', alignItems: 'center', gap: '5px' }} onClick={() => setDiet(diet === 'NON_VEG' ? 'ALL' : 'NON_VEG')}>
                            <DietMark nonVeg={true} /> Non-Veg
                          </button>
                          {categories.filter((c) => c !== 'All').map((c) => (
                            <button key={c} className={`cat-chip ${category === c ? 'active' : ''}`} style={category === c ? { background: '#0f172a', color: '#fbbf24' } : {}} onClick={() => setCategory(category === c ? 'All' : c)}>{c}</button>
                          ))}
                        </div>

                        <div className="food-grid-2">
                          {filteredMenu.map((item) => {
                            const qty = cart[item.itemId] || 0;
                            const soldOut = item.stockQty <= 0;
                            const nonVeg = checkNonVeg(item);
                            return (
                              <div key={item.itemId} className="food-photo-card" style={{ opacity: soldOut ? 0.55 : 1 }}>
                                <div className="food-photo-wrap">
                                  <img src={getFoodImage(item)} alt={item.itemName} />
                                  <span style={{ position: 'absolute', top: '8px', left: '8px' }}><DietMark nonVeg={nonVeg} /></span>
                                  <span
                                    className="food-badge-pill"
                                    style={{
                                      background: soldOut ? '#dc2626' : item.stockQty <= 10 ? '#d97706' : 'rgba(15,23,42,0.85)',
                                      color: soldOut ? '#fff' : '#fbbf24',
                                    }}
                                  >
                                    {soldOut ? 'Sold Out' : `${item.stockQty} left`}
                                  </span>
                                </div>
                                <div style={{ padding: '9px', flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
                                  <div>
                                    <div style={{ fontWeight: 800, fontSize: '0.78rem', lineHeight: 1.25 }}>{item.itemName}</div>
                                    <div style={{ fontSize: '0.66rem', color: '#64748b', marginTop: '2px' }}>{item.category}</div>
                                  </div>
                                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '8px' }}>
                                    <strong style={{ fontSize: '0.86rem' }}>₹{item.price}</strong>
                                    {qty === 0 ? (
                                      <button className="btn-brand-sm" style={{ background: '#0f172a', color: '#fbbf24' }} disabled={soldOut} onClick={() => updateQty(item, 1)}>{soldOut ? 'Out' : '+ Add'}</button>
                                    ) : (
                                      <div className="qty-pill-brand" style={{ background: '#0f172a', color: '#fbbf24' }}>
                                        <button onClick={() => updateQty(item, -1)}>-</button><span>{qty}</span><button onClick={() => updateQty(item, 1)}>+</button>
                                      </div>
                                    )}
                                  </div>
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    )}
                  </div>
                )}

                {/* CART SCREEN + ₹249 MILESTONE FREE ADD-ON OFFER */}
                {screen === 'cart' && (
                  <div>
                    {summary.count === 0 ? (
                      <div className="cream-card" style={{ textAlign: 'center', padding: '44px 18px', marginTop: '20px' }}>
                        <ShoppingCart size={44} color="#d97706" style={{ margin: '0 auto 10px', opacity: 0.85 }} />
                        <h3 style={{ fontSize: '1.05rem', fontWeight: 800 }}>Your Matrix Cart is Empty</h3>
                        <p style={{ fontSize: '0.78rem', color: '#64748b', margin: '6px 0 16px' }}>
                          Order ₹249+ across any outlet and get a FREE Choco Lava Brownie, Fries, or Cold Coffee!
                        </p>
                        <button className="btn-brand" style={{ background: '#0f172a', color: '#fbbf24' }} onClick={() => { setSelectedOutletId(null); setScreen('home'); }}>
                          Browse Matrix Kitchens
                        </button>
                      </div>
                    ) : (
                      <>
                        <div style={{ background: '#0f172a', color: '#fff', padding: '10px 14px', borderRadius: '14px', marginBottom: '10px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '0.78rem' }}>
                          <span>Order Mode: <strong>{orderModeLabel}</strong></span>
                          <span style={{ background: 'rgba(251,191,36,0.2)', color: '#fbbf24', padding: '2px 8px', borderRadius: '999px', fontSize: '0.68rem' }}>
                            <Lock size={10} /> Locked
                          </span>
                        </div>

                        {/* ₹249+ FREE ADD-ON UNLOCK CARD */}
                        <div style={{
                          background: summary.freebieUnlocked ? 'linear-gradient(135deg, #064e3b 0%, #0f172a 100%)' : '#fef3c7',
                          color: summary.freebieUnlocked ? '#fff' : '#0f172a',
                          border: summary.freebieUnlocked ? '1.5px solid #10b981' : '1.5px solid #f59e0b',
                          padding: '11px 12px', borderRadius: '14px', marginBottom: '12px'
                        }}>
                          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', fontSize: '0.76rem', fontWeight: 800 }}>
                            <span style={{ display: 'flex', alignItems: 'center', gap: '5px' }}>
                              <Gift size={15} color={summary.freebieUnlocked ? '#34d399' : '#d97706'} />
                              {summary.freebieUnlocked
                                ? '🎉 ₹249+ Deal Unlocked! Pick 1 FREE Add-On:'
                                : `Add ₹${summary.amountToFreebie} more for FREE Choco Lava / Fries!`}
                            </span>
                          </div>

                          <div style={{ height: '6px', background: 'rgba(0,0,0,0.15)', borderRadius: '999px', overflow: 'hidden', marginTop: '7px' }}>
                            <div style={{
                              width: `${Math.min(100, Math.round((summary.subtotal / FREEBIE_THRESHOLD) * 100))}%`,
                              height: '100%',
                              background: summary.freebieUnlocked ? '#34d399' : '#d97706',
                              transition: 'width 0.3s ease'
                            }} />
                          </div>

                          {summary.freebieUnlocked && (
                            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '6px', marginTop: '9px' }}>
                              {FREEBIE_OPTIONS.map((opt) => {
                                const active = selectedFreebieId === opt.id;
                                return (
                                  <button
                                    key={opt.id}
                                    type="button"
                                    onClick={() => setSelectedFreebieId(opt.id)}
                                    style={{
                                      background: active ? '#fbbf24' : 'rgba(255,255,255,0.1)',
                                      color: active ? '#0b0f19' : '#fff',
                                      border: active ? '2px solid #fff' : '1px solid rgba(255,255,255,0.2)',
                                      borderRadius: '10px', padding: '6px', textAlign: 'center', cursor: 'pointer'
                                    }}
                                  >
                                    <img src={opt.img} alt={opt.itemName} style={{ width: '36px', height: '36px', borderRadius: '8px', objectFit: 'cover', margin: '0 auto 4px', display: 'block' }} />
                                    <div style={{ fontSize: '0.64rem', fontWeight: 800, lineHeight: 1.2 }}>{opt.itemName.split(' ').slice(0, 2).join(' ')}</div>
                                    <div style={{ fontSize: '0.6rem', fontWeight: 700, opacity: 0.9 }}>FREE (₹{opt.worth})</div>
                                  </button>
                                );
                              })}
                            </div>
                          )}
                        </div>

                        {summary.groups.map((g) => (
                          <div key={g.outletId} className="cream-card" style={{ marginBottom: '10px' }}>
                            <div style={{ fontWeight: 800, color: '#b45309', fontSize: '0.84rem' }}>{g.outletName}</div>
                            <div style={{ fontSize: '0.68rem', color: '#64748b', marginBottom: '6px' }}>UPI: {g.prof.upiId}</div>
                            {g.items.map((it) => (
                              <div key={it.itemId} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '8px', fontSize: '0.8rem' }}>
                                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                  <img src={getFoodImage(it)} alt={it.itemName} style={{ width: '38px', height: '38px', borderRadius: '8px', objectFit: 'cover' }} />
                                  <div>
                                    <div style={{ fontWeight: it.isFree ? 800 : 500, color: it.isFree ? '#16a34a' : 'inherit' }}>{it.itemName}</div>
                                    <div style={{ fontSize: '0.65rem', color: '#64748b' }}>
                                      {it.isFree ? 'Unlocked with ₹249+ Order' : `Stock: ${it.stockQty} available`}
                                    </div>
                                  </div>
                                </div>
                                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                  {it.isFree ? (
                                    <span style={{ background: '#dcfce7', color: '#16a34a', fontWeight: 800, fontSize: '0.72rem', padding: '3px 8px', borderRadius: '999px' }}>FREE ₹0</span>
                                  ) : (
                                    <>
                                      <div className="qty-pill-brand" style={{ background: '#0f172a', color: '#fbbf24' }}>
                                        <button onClick={() => updateQty(it, -1)}>-</button><span>{it.qty}</span><button onClick={() => updateQty(it, 1)}>+</button>
                                      </div>
                                      <strong>₹{it.price * it.qty}</strong>
                                    </>
                                  )}
                                </div>
                              </div>
                            ))}
                          </div>
                        ))}
                        <button className="btn-brand" style={{ background: '#0f172a', color: '#fbbf24' }} onClick={() => setScreen('checkout')}>Proceed to Checkout • ₹{summary.subtotal}</button>
                      </>
                    )}
                  </div>
                )}

                {/* CHECKOUT SCREEN */}
                {screen === 'checkout' && (
                  <div className="cream-card">
                    <div style={{ background: '#0f172a', color: '#fff', padding: '9px 12px', borderRadius: '12px', marginBottom: '10px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '0.76rem' }}>
                      <span><strong>{orderModeLabel}</strong></span>
                      <span style={{ color: '#fbbf24' }}><Lock size={11} /> Fixed</span>
                    </div>

                    {summary.activeFreebie && (
                      <div style={{ background: '#dcfce7', border: '1px solid #86efac', color: '#166534', padding: '8px 10px', borderRadius: '10px', marginBottom: '10px', fontSize: '0.74rem', fontWeight: 700 }}>
                        🎁 Free Add-On Applied: <strong>{summary.activeFreebie.itemName}</strong> (Worth ₹{summary.activeFreebie.worth} → ₹0)
                      </div>
                    )}

                    <div style={{ background: '#fef3c7', border: '1px solid #fcd34d', padding: '10px', borderRadius: '12px', marginBottom: '10px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <div style={{ fontSize: '0.75rem' }}>
                        <strong style={{ color: '#b45309' }}><Coins size={13} /> Redeem Loyalty Wallet ({foodieCoins} Pts)</strong>
                        <div>Save ₹{Math.min(foodieCoins, 60, summary.subtotal)} instantly (1 Pt = ₹1)</div>
                      </div>
                      <input type="checkbox" checked={redeemCoins} disabled={foodieCoins <= 0} onChange={(e) => setRedeemCoins(e.target.checked)} style={{ width: '18px', height: '18px', accentColor: '#d97706' }} />
                    </div>

                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px' }}>
                      <span style={{ fontWeight: 700, fontSize: '0.8rem' }}><Users size={14} /> Split with Friends</span>
                      <div style={{ display: 'flex', gap: '4px' }}>
                        {[1, 2, 3, 4].map((n) => <button key={n} className={`cat-chip ${friends === n ? 'active' : ''}`} style={friends === n ? { background: '#0f172a', color: '#fbbf24' } : {}} onClick={() => setFriends(n)}>{n === 1 ? 'Solo' : `${n}x`}</button>)}
                      </div>
                    </div>

                    <div style={{ fontSize: '0.8rem', borderTop: '1px solid #e2e8f0', paddingTop: '8px', marginBottom: '12px' }}>
                      <div>Subtotal: ₹{summary.subtotal} • GST (5%): ₹{summary.gst}</div>
                      {summary.modeFee > 0 && <div>Eco-Packaging Fee: ₹{summary.modeFee}</div>}
                      {summary.discount > 0 && <div style={{ color: '#16a34a', fontWeight: 800 }}>Wallet Points Applied: -₹{summary.discount}</div>}
                      <div style={{ fontSize: '0.96rem', fontWeight: 800, marginTop: '4px' }}>Payable Per Person: ₹{summary.perPerson}</div>
                    </div>
                    <button className="btn-brand" style={{ background: '#0f172a', color: '#fbbf24' }} onClick={() => setShowGateway(true)}>
                      Open Matrix Split QR
                    </button>
                  </div>
                )}

                {/* LOYALTY CARD, WALLET POINTS, SAVED BILLS & REVIEWS SCREEN */}
                {screen === 'tracking' && (
                  <div>
                    {/* MATRIX LOYALTY MEMBERSHIP CARD & WALLET */}
                    <div style={{
                      background: 'linear-gradient(135deg, #0b0f19 0%, #1e293b 65%, #b45309 150%)',
                      color: '#fff', borderRadius: '18px', padding: '14px', marginBottom: '12px',
                      border: '1.5px solid rgba(251, 191, 36, 0.5)', boxShadow: '0 10px 24px rgba(15,23,42,0.28)'
                    }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <span style={{ fontSize: '0.66rem', fontWeight: 800, color: '#fbbf24', letterSpacing: '0.7px', display: 'flex', alignItems: 'center', gap: '4px' }}>
                          <CreditCard size={13} /> {loyaltyTier.name}
                        </span>
                        <span style={{ fontSize: '0.65rem', background: 'rgba(251,191,36,0.2)', color: '#fde68a', padding: '2px 8px', borderRadius: '999px', fontWeight: 700 }}>
                          ID: MTX-VIP-8492
                        </span>
                      </div>

                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', marginTop: '10px' }}>
                        <div>
                          <div style={{ fontSize: '0.68rem', color: '#cbd5e1' }}>Available Wallet Balance</div>
                          <div style={{ fontSize: '1.45rem', fontWeight: 800, color: '#fbbf24', lineHeight: 1.1 }}>
                            {foodieCoins} Pts <span style={{ fontSize: '0.76rem', color: '#fff', fontWeight: 600 }}>(= ₹{foodieCoins})</span>
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={() => setFoodieCoins((c) => c + 50)}
                          style={{ background: '#fbbf24', color: '#0b0f19', border: 'none', borderRadius: '999px', padding: '5px 10px', fontSize: '0.68rem', fontWeight: 800, cursor: 'pointer' }}
                        >
                          +50 Bonus Pts
                        </button>
                      </div>

                      <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.65rem', color: '#e2e8f0', marginTop: '9px', paddingTop: '7px', borderTop: '1px solid rgba(255,255,255,0.12)' }}>
                        <span>{loyaltyTier.badge}</span>
                        <span style={{ color: '#fbbf24', fontWeight: 700 }}>{loyaltyTier.nextMsg}</span>
                      </div>
                    </div>

                    {orders.length === 0 ? (
                      <div className="cream-card" style={{ textAlign: 'center', padding: '30px 16px' }}>
                        <Receipt size={36} color="#d97706" style={{ margin: '0 auto 8px' }} />
                        <strong>No Saved Receipts Yet</strong>
                        <p style={{ fontSize: '0.76rem', color: '#64748b', margin: '6px 0 14px' }}>Place an order from any Matrix Mall counter to save & download your bill.</p>
                        <button className="btn-brand" style={{ background: '#0f172a', color: '#fbbf24' }} onClick={() => setScreen('home')}>Explore Outlets</button>
                      </div>
                    ) : (
                      <div>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
                          <strong style={{ fontSize: '0.86rem' }}>Saved Bills & Live Orders ({orders.length})</strong>
                          <span style={{ fontSize: '0.68rem', color: '#16a34a', fontWeight: 700 }}>Auto-Saved</span>
                        </div>

                        {orders.map((ord) => {
                          const existingReview = reviews[ord.masterOrderId];
                          const isReviewing = reviewingOrderId === ord.masterOrderId;

                          return (
                            <div key={ord.masterOrderId} className="cream-card" style={{ marginBottom: '12px' }}>
                              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '4px', flexWrap: 'wrap' }}>
                                <h3 style={{ fontSize: '0.88rem' }}><CheckCircle2 size={15} color="#d97706" style={{ verticalAlign: 'middle' }} /> {ord.masterOrderId}</h3>
                                <div style={{ display: 'flex', gap: '4px' }}>
                                  <button
                                    className="btn-brand-sm"
                                    style={{ background: '#f59e0b', color: '#0b0f19', display: 'inline-flex', alignItems: 'center', gap: '3px', padding: '5px 8px' }}
                                    onClick={() => downloadBillReceipt(ord)}
                                  >
                                    <Download size={11} /> Bill
                                  </button>
                                  <button
                                    className="btn-brand-sm"
                                    style={{ background: '#0f172a', color: '#fbbf24', display: 'inline-flex', alignItems: 'center', gap: '3px', padding: '5px 8px' }}
                                    onClick={() => handleInstantReorder(ord)}
                                  >
                                    <RotateCcw size={11} /> Reorder
                                  </button>
                                </div>
                              </div>

                              <div style={{ fontSize: '0.72rem', fontWeight: 700, color: '#b45309', marginTop: '4px' }}>
                                {ord.destinationLabel} • Paid ₹{ord.totalAmount}
                              </div>
                              {ord.createdAt && <div style={{ fontSize: '0.66rem', color: '#64748b' }}>{ord.createdAt}</div>}
                              {ord.freebieName && <div style={{ fontSize: '0.71rem', color: '#16a34a', fontWeight: 700 }}>🎁 Freebie Included: {ord.freebieName} (₹0)</div>}
                              {ord.earnedCoins > 0 && <div style={{ fontSize: '0.71rem', color: '#b45309', fontWeight: 700 }}>🎉 +{ord.earnedCoins} Matrix Wallet Points</div>}

                              {(ord.subOrders || []).map((s) => (
                                <div key={s.subOrderId} style={{ marginTop: '8px', paddingTop: '8px', borderTop: '1px solid #e2e8f0', display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '6px' }}>
                                  <div>
                                    <strong style={{ fontSize: '0.8rem' }}>{s.outletName}</strong>
                                    <div style={{ fontSize: '0.7rem', color: '#64748b', fontWeight: 700 }}>Pickup PIN: #{s.pickupPin || 4821}</div>
                                    <div style={{ fontSize: '0.68rem', color: '#475569' }}>
                                      {(s.items || []).map((i) => `${i.quantity}× ${i.itemName}`).join(', ')}
                                    </div>
                                  </div>
                                  {renderStatusBadge(s.status)}
                                </div>
                              ))}

                              {/* VERY SHORT CHATPATA VISIT-AGAIN MESSAGE */}
                              <div style={{
                                marginTop: '8px', background: '#fef3c7', border: '1px dashed #f59e0b',
                                color: '#92400e', padding: '5px 8px', borderRadius: '999px',
                                fontSize: '0.68rem', fontWeight: 800, textAlign: 'center'
                              }}>
                                {ord.chatpataQuote || CHATPATA_QUOTES[0]}
                              </div>

                              {/* CUSTOMER RATING & REVIEW BOX */}
                              <div style={{ marginTop: '9px', paddingTop: '8px', borderTop: '1px dashed #cbd5e1' }}>
                                {existingReview ? (
                                  <div style={{ background: '#fefce8', border: '1px solid #fde047', padding: '7px 10px', borderRadius: '10px', fontSize: '0.72rem' }}>
                                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                      <strong style={{ color: '#854d0e' }}>
                                        {'★'.repeat(existingReview.stars)}{'☆'.repeat(5 - existingReview.stars)} Your Review
                                      </strong>
                                      <button
                                        type="button"
                                        onClick={() => { setReviewingOrderId(ord.masterOrderId); setDraftStars(existingReview.stars); setDraftComment(existingReview.comment); }}
                                        style={{ background: 'none', border: 'none', color: '#b45309', fontWeight: 700, fontSize: '0.68rem', cursor: 'pointer' }}
                                      >
                                        Edit
                                      </button>
                                    </div>
                                    <div style={{ color: '#334155', marginTop: '2px' }}>"{existingReview.comment}"</div>
                                  </div>
                                ) : isReviewing ? (
                                  <div style={{ background: '#f8fafc', padding: '9px', borderRadius: '12px', border: '1px solid #e2e8f0' }}>
                                    <div style={{ fontSize: '0.74rem', fontWeight: 800, marginBottom: '5px' }}>Rate Your Food & Experience:</div>
                                    <div style={{ display: 'flex', gap: '6px', marginBottom: '7px' }}>
                                      {[1, 2, 3, 4, 5].map((star) => (
                                        <button
                                          key={star}
                                          type="button"
                                          onClick={() => setDraftStars(star)}
                                          style={{
                                            background: star <= draftStars ? '#f59e0b' : '#e2e8f0',
                                            color: star <= draftStars ? '#fff' : '#475569',
                                            border: 'none', borderRadius: '8px', padding: '4px 9px', fontWeight: 800, cursor: 'pointer'
                                          }}
                                        >
                                          ★ {star}
                                        </button>
                                      ))}
                                    </div>
                                    <div style={{ display: 'flex', gap: '4px', flexWrap: 'wrap', marginBottom: '6px' }}>
                                      {QUICK_REVIEW_TAGS.map((tag) => (
                                        <button
                                          key={tag}
                                          type="button"
                                          onClick={() => setDraftComment((c) => (c ? `${c}, ${tag}` : tag))}
                                          style={{ background: '#fff', border: '1px solid #cbd5e1', borderRadius: '999px', padding: '2px 8px', fontSize: '0.64rem', cursor: 'pointer' }}
                                        >
                                          + {tag}
                                        </button>
                                      ))}
                                    </div>
                                    <input
                                      placeholder="Write a quick review..."
                                      value={draftComment}
                                      onChange={(e) => setDraftComment(e.target.value)}
                                      style={{ width: '100%', padding: '7px 10px', borderRadius: '8px', border: '1px solid #cbd5e1', fontSize: '0.74rem', marginBottom: '7px' }}
                                    />
                                    <div style={{ display: 'flex', gap: '6px' }}>
                                      <button className="btn-brand-sm" style={{ background: '#0f172a', color: '#fbbf24' }} onClick={() => handleSubmitReview(ord)}>Submit Review</button>
                                      <button className="btn-brand-sm" style={{ background: '#e2e8f0', color: '#334155' }} onClick={() => setReviewingOrderId(null)}>Cancel</button>
                                    </div>
                                  </div>
                                ) : (
                                  <button
                                    type="button"
                                    onClick={() => { setReviewingOrderId(ord.masterOrderId); setDraftStars(5); setDraftComment(''); }}
                                    style={{
                                      width: '100%', background: '#fef3c7', color: '#b45309', border: '1px dashed #f59e0b',
                                      borderRadius: '10px', padding: '6px 10px', fontSize: '0.73rem', fontWeight: 800,
                                      display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '5px', cursor: 'pointer'
                                    }}
                                  >
                                    <MessageSquare size={13} /> Rate & Review This Order
                                  </button>
                                )}
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>
                )}
              </div>
            )}

            <div className="phone-bottom-nav">
              <button className={`bottom-nav-item ${screen === 'home' ? 'active' : ''}`} style={screen === 'home' ? { color: '#b45309' } : {}} onClick={() => setScreen('home')}><Home size={18} />Outlets</button>
              <button className={`bottom-nav-item ${screen === 'cart' ? 'active' : ''}`} style={screen === 'cart' ? { color: '#b45309' } : {}} onClick={() => setScreen('cart')}><ShoppingCart size={18} />Cart ({summary.count})</button>
              <button className={`bottom-nav-item ${screen === 'tracking' ? 'active' : ''}`} style={screen === 'tracking' ? { color: '#b45309' } : {}} onClick={() => setScreen('tracking')}><Receipt size={18} />Bills & VIP ({orders.length})</button>
            </div>
          </div>
        </div>
      )}

      {/* 2. STAFF LOGIN SCREEN */}
      {portal !== 'CUSTOMER' && (!user || user.role !== portal) && (
        <div className="staff-login-bg" style={{ background: '#0b0f19' }}>
          <form className="staff-login-card" onSubmit={handleLogin}>
            <div style={{ fontSize: '0.72rem', fontWeight: 800, color: '#d97706', marginBottom: '4px' }}>MATRIX MALL FOOD COURT</div>
            <h2>{portal === 'ADMIN' ? 'Matrix Mall Admin Login' : 'Outlet Manager Desktop Login'}</h2>
            <input className="staff-input" value={email} onChange={(e) => setEmail(e.target.value)} />
            <input className="staff-input" type="password" value={password} onChange={(e) => setPassword(e.target.value)} />
            <button className="btn-brand" style={{ marginTop: '14px', background: '#0f172a', color: '#fbbf24' }} type="submit">Login</button>
          </form>
        </div>
      )}

      {/* 3. OUTLET MANAGER DESKTOP PANEL */}
      {portal === 'OUTLET_MANAGER' && user?.role === 'OUTLET_MANAGER' && (
        <div className="dashboard-layout">
          <aside className="forest-sidebar" style={{ background: '#0b0f19' }}>
            <div>
              <div className="sidebar-brand"><h3 style={{ color: '#fbbf24' }}>{user.outletName}</h3><span>Matrix Mall Manager</span></div>
              <div className="sidebar-menu">
                <button className={`sidebar-link ${mgrTab === 'orders' ? 'active' : ''}`} onClick={() => setMgrTab('orders')}>Incoming Orders & Acceptance</button>
                <button className={`sidebar-link ${mgrTab === 'analytics' ? 'active' : ''}`} onClick={() => setMgrTab('analytics')}><PieIcon size={15} style={{ verticalAlign: 'middle', marginRight: '6px' }} />Sales Pie Chart</button>
                <button className={`sidebar-link ${mgrTab === 'inventory' ? 'active' : ''}`} onClick={() => setMgrTab('inventory')}>Live Daily Stock & Add Dish</button>
              </div>
            </div>
            <button className="sidebar-link" onClick={() => setUser(null)}><LogOut size={16} /> Logout</button>
          </aside>

          <main className="dashboard-main">
            <div className="dash-header">
              <h2>Matrix Mall • {user.outletName} Control</h2>
              <div style={{ display: 'flex', gap: '8px' }}>
                <button className="btn-brand-sm" style={{ background: rushOutlets[user.outletId] ? '#dc2626' : '#0f172a', color: '#fbbf24' }} onClick={() => setRushOutlets((p) => ({ ...p, [user.outletId]: !p[user.outletId] }))}>
                  <Flame size={13} /> {rushOutlets[user.outletId] ? 'Rush Mode ON (+10m)' : 'Rush Mode OFF'}
                </button>
                <button className="btn-brand-sm" style={{ background: '#0f172a', color: '#fbbf24' }} onClick={fetchAll}><RefreshCw size={13} /> Refresh</button>
              </div>
            </div>

            {mgrTab === 'orders' ? (
              <div className="cream-card">
                <table className="clean-table">
                  <thead><tr><th>Order</th><th>Type / Table</th><th>Items</th><th>Status</th><th>Counter Acceptance & Kitchen Flow</th></tr></thead>
                  <tbody>
                    {orders.flatMap((o) => (o.subOrders || []).filter((s) => s.outletId === user.outletId).map((s) => ({ ...s, masterOrderId: o.masterOrderId, destinationLabel: o.destinationLabel || `Table #${o.tableId}` }))).map((s) => (
                      <tr key={s.subOrderId}>
                        <td><strong>{s.masterOrderId}</strong><div style={{ fontSize: '0.72rem', color: '#64748b' }}>PIN: #{s.pickupPin}</div></td>
                        <td>{s.destinationLabel}</td>
                        <td>{s.items.map((i) => `${i.quantity}× ${i.itemName}`).join(', ')}</td>
                        <td>{renderStatusBadge(s.status)}</td>
                        <td style={{ display: 'flex', gap: '5px', flexWrap: 'wrap' }}>
                          {(s.status === 'PENDING_ACCEPTANCE' || s.status === 'ORDER_TAKEN') ? (
                            <>
                              <button className="btn-brand-sm" style={{ background: '#16a34a', color: '#fff', display: 'inline-flex', alignItems: 'center', gap: '4px' }} onClick={() => handleStatusChange(s.subOrderId, 'ACCEPTED')}>
                                <Check size={13} /> Accept Order
                              </button>
                              <button className="btn-brand-sm" style={{ background: '#dc2626', color: '#fff', display: 'inline-flex', alignItems: 'center', gap: '4px' }} onClick={() => handleStatusChange(s.subOrderId, 'REJECTED')}>
                                <XCircle size={13} /> Decline
                              </button>
                            </>
                          ) : s.status === 'REJECTED' ? (
                            <button className="btn-brand-sm" style={{ background: '#0f172a', color: '#fbbf24' }} onClick={() => handleStatusChange(s.subOrderId, 'ACCEPTED')}>Re-Accept</button>
                          ) : (
                            ['PREPARING', 'READY_TO_COLLECT', 'COMPLETED'].map((st) => (
                              <button key={st} className="btn-brand-sm" style={{ background: s.status === st ? '#16a34a' : '#0f172a', color: '#fbbf24' }} onClick={() => handleStatusChange(s.subOrderId, st)}>{st}</button>
                            ))
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : mgrTab === 'analytics' ? (
              <SalesPieChart
                title={`${user.outletName} • Individual Category Sales Pie Chart`}
                subtitle="Live revenue distribution across menu categories for this outlet"
                slices={outletCategoryPieSlices}
              />
            ) : (
              <div>
                <form className="cream-card" onSubmit={handleAddNewDish} style={{ display: 'flex', gap: '8px', marginBottom: '16px', alignItems: 'center' }}>
                  <input className="staff-input" style={{ margin: 0 }} placeholder="New Dish Name" value={newDish.itemName} onChange={(e) => setNewDish({ ...newDish, itemName: e.target.value })} />
                  <input className="staff-input" style={{ margin: 0, maxWidth: '140px' }} placeholder="Category" value={newDish.category} onChange={(e) => setNewDish({ ...newDish, category: e.target.value })} />
                  <input className="staff-input" style={{ margin: 0, maxWidth: '100px' }} type="number" placeholder="Price ₹" value={newDish.price} onChange={(e) => setNewDish({ ...newDish, price: e.target.value })} />
                  <input className="staff-input" style={{ margin: 0, maxWidth: '110px' }} type="number" placeholder="Daily Stock" value={newDish.stockQty} onChange={(e) => setNewDish({ ...newDish, stockQty: e.target.value })} />
                  <button className="btn-brand-sm" style={{ background: '#0f172a', color: '#fbbf24' }} type="submit"><Plus size={13} /> Add Dish</button>
                </form>

                <div className="cream-card">
                  <table className="clean-table">
                    <thead><tr><th>Dish</th><th>Remaining Stock</th><th>Status</th><th>Set Daily Stock</th></tr></thead>
                    <tbody>
                      {menuItems.filter((m) => m.outletId === user.outletId).map((m) => (
                        <tr key={m.itemId}>
                          <td style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                            <img src={getFoodImage(m)} alt={m.itemName} style={{ width: '40px', height: '40px', borderRadius: '8px', objectFit: 'cover' }} />
                            <div><strong>{m.itemName}</strong><div style={{ fontSize: '0.75rem', color: '#64748b' }}>₹{m.price} • {m.category}</div></div>
                          </td>
                          <td><strong style={{ fontSize: '1rem', color: m.stockQty <= 5 ? '#dc2626' : '#0f172a' }}>{m.stockQty}</strong></td>
                          <td>{m.stockQty <= 0 ? 'Sold Out' : m.stockQty <= 10 ? 'Low Stock' : 'In Stock'}</td>
                          <td style={{ display: 'flex', gap: '6px', alignItems: 'center' }}>
                            <input
                              type="number"
                              min="0"
                              value={m.stockQty}
                              onChange={(e) => handleStockChange(m.itemId, e.target.value)}
                              style={{ width: '64px', padding: '5px 8px', borderRadius: '8px', border: '1px solid #cbd5e1', fontWeight: 700 }}
                            />
                            <button className="btn-brand-sm" style={{ background: '#16a34a' }} onClick={() => handleStockChange(m.itemId, 60)}>Set 60</button>
                            <button className="btn-brand-sm" style={{ background: '#d97706' }} onClick={() => handleStockChange(m.itemId, 5)}>Low (5)</button>
                            <button className="btn-brand-sm" style={{ background: '#dc2626' }} onClick={() => handleStockChange(m.itemId, 0)}>Out (0)</button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </main>
        </div>
      )}

      {/* 4. MATRIX MALL SUPER ADMIN DESKTOP PANEL (ALL-OUTLETS PIE CHART + CUSTOMER REVIEWS OVERSIGHT + TABLE QRs) */}
      {portal === 'ADMIN' && user?.role === 'ADMIN' && (
        <div className="dashboard-layout">
          <aside className="forest-sidebar" style={{ background: '#0b0f19' }}>
            <div>
              <div className="sidebar-brand"><h3 style={{ color: '#fbbf24' }}>Matrix Mall</h3><span>Food Court Super Admin</span></div>
              <div className="sidebar-menu">
                <button className={`sidebar-link ${adminTab === 'ledger' ? 'active' : ''}`} onClick={() => setAdminTab('ledger')}>All-Outlets Pie & Ledger</button>
                <button className={`sidebar-link ${adminTab === 'reviews' ? 'active' : ''}`} onClick={() => setAdminTab('reviews')}>Customer Reviews ({allCustomerReviews.length})</button>
                <button className={`sidebar-link ${adminTab === 'qrcards' ? 'active' : ''}`} onClick={() => setAdminTab('qrcards')}>Printable Table QRs</button>
              </div>
            </div>
            <button className="sidebar-link" onClick={() => setUser(null)}><LogOut size={16} /> Logout</button>
          </aside>

          <main className="dashboard-main">
            {adminTab === 'ledger' ? (
              <div>
                <h2>Matrix Mall Food Court • Super Admin Sales Pie & Split Settlement</h2>

                <div style={{ marginTop: '14px' }}>
                  <SalesPieChart
                    title="Matrix Mall Food Court • All-Outlets Revenue Share"
                    subtitle="Live comparative sales distribution across all 6 food court kitchens"
                    slices={adminOutletPieSlices}
                  />
                </div>

                <div className="cream-card" style={{ margin: '16px 0' }}>
                  <table className="clean-table">
                    <thead><tr><th>Outlet</th><th>Payee Name</th><th>Counter UPI ID</th><th>Settled (₹)</th><th>5% GST Share</th></tr></thead>
                    <tbody>
                      {outlets.map((o) => {
                        const p = profiles.find((pr) => pr.outletId === o.outletId) || profiles[0];
                        const rev = orders.flatMap((ord) => (ord.subOrders || []).filter((s) => s.outletId === o.outletId && s.status !== 'REJECTED')).reduce((a, b) => a + Number(b.outletSubtotal || 0), 0);
                        return <tr key={o.outletId}><td><strong>{o.name}</strong></td><td>{p.merchantName}</td><td>{p.upiId}</td><td><strong>₹{rev}</strong></td><td>₹{(rev * 0.05).toFixed(0)}</td></tr>;
                      })}
                    </tbody>
                  </table>
                </div>

                <div className="cream-card" style={{ maxWidth: '540px' }}>
                  <h3>Edit Counter Payee & UPI ID</h3>
                  <select className="staff-input" value={selectedProfileId} onChange={(e) => setSelectedProfileId(Number(e.target.value))}>
                    {profiles.map((p) => <option key={p.outletId} value={p.outletId}>{p.outletLabel}</option>)}
                  </select>
                  <input className="staff-input" value={editProfile.merchantName} onChange={(e) => setProfiles((prev) => prev.map((x) => (x.outletId === selectedProfileId ? { ...x, merchantName: e.target.value } : x)))} />
                  <input className="staff-input" value={editProfile.upiId} onChange={(e) => setProfiles((prev) => prev.map((x) => (x.outletId === selectedProfileId ? { ...x, upiId: e.target.value } : x)))} />
                </div>
              </div>
            ) : adminTab === 'reviews' ? (
              <div>
                <h2>Matrix Mall Super Admin • Outlet Ratings & Customer Feedback</h2>

                {/* OUTLET-WISE RATING SUMMARY CARDS */}
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '12px', margin: '14px 0' }}>
                  {outlets.map((o) => {
                    const live = getOutletLiveRating(o);
                    const matching = allCustomerReviews.filter((r) => (r.outletIds || []).includes(o.outletId));
                    const lowAlert = matching.some((r) => r.stars <= 3);
                    return (
                      <div key={o.outletId} className="cream-card" style={{ borderLeft: lowAlert ? '4px solid #dc2626' : '4px solid #f59e0b' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                          <strong>{o.name}</strong>
                          <span style={{ fontWeight: 800, color: '#d97706' }}>★ {live.rating}</span>
                        </div>
                        <div style={{ fontSize: '0.75rem', color: '#64748b', marginTop: '4px' }}>
                          {matching.length} Customer Review{matching.length === 1 ? '' : 's'}
                          {lowAlert && <span style={{ color: '#dc2626', fontWeight: 800 }}> • Needs Attention</span>}
                        </div>
                      </div>
                    );
                  })}
                </div>

                {/* FULL REVIEW LOG TABLE */}
                <div className="cream-card">
                  {allCustomerReviews.length === 0 ? (
                    <div style={{ textAlign: 'center', padding: '26px', color: '#64748b' }}>
                      No customer reviews submitted yet. Submit a review from the Customer Mobile App → Bills & VIP tab to monitor outlet quality here!
                    </div>
                  ) : (
                    <table className="clean-table">
                      <thead><tr><th>Order ID</th><th>Outlets Ordered</th><th>Rating</th><th>Customer Feedback</th><th>Submitted</th></tr></thead>
                      <tbody>
                        {allCustomerReviews.map((rev) => (
                          <tr key={rev.masterOrderId}>
                            <td><strong>{rev.masterOrderId}</strong>{rev.destinationLabel && <div style={{ fontSize: '0.72rem', color: '#64748b' }}>{rev.destinationLabel}</div>}</td>
                            <td>{(rev.outletNames || []).join(', ')}</td>
                            <td>
                              <span style={{
                                background: rev.stars <= 3 ? '#fee2e2' : '#fef3c7',
                                color: rev.stars <= 3 ? '#b91c1c' : '#b45309',
                                padding: '3px 9px', borderRadius: '999px', fontWeight: 800, fontSize: '0.76rem'
                              }}>
                                {'★'.repeat(rev.stars)} ({rev.stars}/5)
                              </span>
                            </td>
                            <td>"{rev.comment}"</td>
                            <td style={{ fontSize: '0.76rem', color: '#64748b' }}>{rev.createdAt}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  )}
                </div>
              </div>
            ) : (
              <div>
                <div className="dash-header">
                  <h2>Matrix Mall Printable Table QR Tent Cards (Tables 1–12)</h2>
                  <button className="btn-brand-sm" style={{ background: '#0f172a', color: '#fbbf24' }} onClick={() => window.print()}><Printer size={13} /> Print QR Sheet</button>
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '16px' }}>
                  {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12].map((num) => {
                    const isOccupied = occupiedTableIds.has(num);
                    return (
                      <div key={num} className="cream-card" style={{ textAlign: 'center', padding: '16px', opacity: isOccupied ? 0.65 : 1 }}>
                        <strong style={{ color: isOccupied ? '#dc2626' : '#b45309', fontSize: '1rem' }}>
                          MATRIX TABLE #{num} {isOccupied ? '(OCCUPIED)' : ''}
                        </strong>
                        <img src={getRealTableQr(num)} alt={`Table ${num}`} style={{ width: '180px', height: '180px', margin: '10px auto', display: 'block' }} />
                        <small style={{ fontSize: '0.74rem', color: '#64748b' }}>Matrix Mall • Level 3 Food Court</small>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </main>
        </div>
      )}
    </div>
  );
}