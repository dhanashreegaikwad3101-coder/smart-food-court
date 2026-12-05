import { useEffect, useState, useMemo } from 'react';
import { Utensils, Home, ShoppingCart, Receipt, ArrowLeft, CheckCircle2, ShieldCheck, Users, LogOut, RefreshCw, Coins, RotateCcw, Flame, Printer, Plus, ShoppingBag, Search, Star, Lock, Sparkles, Building2, Download } from 'lucide-react';
import { API_BASE, ITEM_IMAGES, OUTLET_IMAGES_BY_ID, FALLBACK_OUTLETS, FALLBACK_MENU, PROMO_SLIDES, DEFAULT_PROFILES, getFoodImage, getRealPaymentQr, getRealTableQr, playChime } from './mockData';

const HERO_SHOWCASE = [
  { img: ITEM_IMAGES.muttonSmashBurger, label: 'Burger Cafe • Double Smash' },
  { img: ITEM_IMAGES.bbqChickenPizza, label: 'Pizza Place • Wood-Fired BBQ' },
  { img: ITEM_IMAGES.spicyRamen, label: 'Asian Wok • Spicy Miso Ramen' },
  { img: ITEM_IMAGES.nutellaIceCreamWaffle, label: 'Cool Cream • Nutella Ice Cream Waffle' },
  { img: ITEM_IMAGES.paneerRoll, label: 'Rolls Nation • Paneer Kathi Roll' },
  { img: ITEM_IMAGES.steamedMomos, label: 'Momo Junction • Darjeeling Momos' },
];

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
          <span>${it.lineTotal ? `₹${it.lineTotal}` : ''}</span>
        </div>
      `).join('')}
    </div>
  `).join('');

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
    .print-btn { width:100%; margin-top:18px; padding:11px; background:#0f172a; color:#fbbf24; border:none; border-radius:10px; font-weight:800; cursor:pointer; }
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
      ${ord.discount > 0 ? `<div class="row" style="color:#16a34a;"><span>Matrix Points Redeemed</span><span>-₹${ord.discount}</span></div>` : ''}
      <div class="total"><span>TOTAL PAID</span><span>₹${ord.totalAmount}</span></div>
    </div>
    ${ord.earnedCoins > 0 ? `<div style="text-align:center;margin-top:10px;font-size:12px;color:#b45309;font-weight:700;">🎉 You earned +${ord.earnedCoins} Matrix Reward Points!</div>` : ''}
    <div style="text-align:center;margin-top:12px;font-size:11px;color:#94a3b8;">Thank you for dining at Matrix Mall Food Court!</div>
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

  const [portal, setPortal] = useState('CUSTOMER');
  const [user, setUser] = useState(null);
  const [email, setEmail] = useState('burger@smartfoodcourt.com');
  const [password, setPassword] = useState('outlet123');

  // Step 1 Selection: Dine-In or Takeaway (Locked once menu starts)
  const [orderType, setOrderType] = useState('DINE_IN');
  const [tableId, setTableId] = useState(scannedTable || 12);
  const [pickupSlot, setPickupSlot] = useState('In 15 mins');

  const [screen, setScreen] = useState(scannedTable ? 'home' : 'welcome');
  const [selectedOutletId, setSelectedOutletId] = useState(null);
  const [category, setCategory] = useState('All');
  const [diet, setDiet] = useState('ALL');
  const [search, setSearch] = useState('');
  const [cart, setCart] = useState({});
  const [bulkNotice, setBulkNotice] = useState('');
  const [friends, setFriends] = useState(1);
  const [showGateway, setShowGateway] = useState(false);
  const [promoIdx, setPromoIdx] = useState(0);
  const [heroIdx, setHeroIdx] = useState(0);

  // Loyalty Discount Points (Starts with 60 Welcome Discount Points)
  const [foodieCoins, setFoodieCoins] = useState(() => Number(localStorage.getItem('sfc_coins') || 60));
  const [redeemCoins, setRedeemCoins] = useState(true);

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
      const merged = [...customItems, ...FALLBACK_MENU].map((item) => ({
        ...item,
        stockQty: savedStockMap[item.itemId] !== undefined ? savedStockMap[item.itemId] : item.stockQty,
      }));
      return merged;
    } catch {
      return FALLBACK_MENU;
    }
  });

  const [orders, setOrders] = useState(() => {
    try { return JSON.parse(localStorage.getItem('mtx_orders') || '[]'); } catch { return []; }
  });
  const [profiles, setProfiles] = useState(DEFAULT_PROFILES);
  const [latestOrder, setLatestOrder] = useState(() => {
    try { return JSON.parse(localStorage.getItem('mtx_orders') || '[]')[0] || null; } catch { return null; }
  });

  // Persist live stock counts whenever any order or manager edit updates stock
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
    const gst = count > 0 ? Math.round(subtotal * 0.05) : 0;
    const modeFee = count === 0 ? 0 : orderType === 'TAKEAWAY' ? 15 : 0;
    const discount = redeemCoins && count > 0 ? Math.min(foodieCoins, 60, subtotal) : 0;
    const total = count > 0 ? Math.max(1, subtotal + gst + modeFee - discount) : 0;
    const earnedCoins = Math.floor(subtotal * 0.15);
    return { groups, subtotal, gst, modeFee, discount, total, perPerson: Math.ceil(total / friends), count, earnedCoins };
  }, [cart, menuItems, profiles, friends, redeemCoins, foodieCoins, orderType]);

  const activePayee = summary.groups.length === 1 ? summary.groups[0].prof : profiles[0];
  const editProfile = profiles.find((p) => p.outletId === selectedProfileId) || profiles[0];
  const orderModeLabel = orderType === 'DINE_IN' ? `Dine-In • Table #${tableId}` : `Takeaway • ${pickupSlot}`;

  const updateQty = (item, delta) => {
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
    const orderedCart = { ...cart };

    // Immediately deduct ordered quantities from live stock for every item
    setMenuItems((prev) =>
      prev.map((m) => {
        const orderedQty = orderedCart[m.itemId] || 0;
        if (orderedQty <= 0) return m;
        return { ...m, stockQty: Math.max(0, m.stockQty - orderedQty) };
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
    localStorage.setItem('sfc_coins', String(updatedCoins));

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
      totalAmount: summary.total,
      earnedCoins: summary.earnedCoins,
      rawCart: orderedCart,
      subOrders: summary.groups.map((g, idx) => ({
        subOrderId: 500 + idx, pickupPin: Math.floor(1000 + Math.random() * 9000),
        outletId: g.outletId, outletName: g.outletName, outletSubtotal: g.sub, status: 'ORDER_TAKEN',
        items: g.items.map((i) => ({ itemName: i.itemName, quantity: i.qty, lineTotal: i.price * i.qty })),
      })),
    };
    setOrders((p) => [localOrd, ...p]);
    setLatestOrder(localOrd);
    setCart({});
    setShowGateway(false);
    playChime();
    setScreen('tracking');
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
    if (status === 'READY_TO_COLLECT') playChime();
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
                    {summary.modeFee > 0 && <div>Eco-Packaging Fee: ₹{summary.modeFee}</div>}
                    {summary.discount > 0 && <div style={{ color: '#16a34a', fontWeight: 700 }}>Matrix Points: -₹{summary.discount}</div>}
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
                <div style={{ display: 'flex', alignItems: 'center', gap: '4px', background: '#fef3c7', padding: '5px 9px', borderRadius: '999px', fontSize: '0.72rem', fontWeight: 800, color: '#b45309' }}>
                  <Coins size={13} /> {foodieCoins}
                </div>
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
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '12px', marginTop: '6px' }}>
                      <img
                        src={getRealTableQr(tableId)}
                        alt="Table QR"
                        style={{ width: '138px', height: '138px', borderRadius: '14px', background: '#fff', padding: '6px', flexShrink: 0 }}
                      />
                      <div style={{ textAlign: 'left', flex: 1 }}>
                        <div style={{ fontSize: '0.78rem', fontWeight: 800, color: '#fbbf24' }}>Scan Table QR</div>
                        <div style={{ fontSize: '0.7rem', color: '#cbd5e1', marginTop: '2px' }}>or select your table:</div>
                        <select value={tableId} onChange={(e) => setTableId(Number(e.target.value))} style={{ width: '100%', padding: '7px 10px', borderRadius: '8px', border: 'none', fontWeight: 800, marginTop: '6px', background: '#fff', color: '#0f172a' }}>
                          {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12].map((n) => <option key={n} value={n}>Matrix Table #{n}</option>)}
                        </select>
                      </div>
                    </div>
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
                  style={{ background: 'linear-gradient(135deg, #f59e0b 0%, #fbbf24 100%)', color: '#0b0f19', fontWeight: 800 }}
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
                      <span style={{ color: '#fbbf24', fontWeight: 700 }}>Matrix Pts: {foodieCoins}</span>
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

                    {/* FIRST PAGE: ONLY SHOW THE 6 OUTLETS */}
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
                            return (
                              <div key={o.outletId} className="food-photo-card" style={{ cursor: 'pointer' }} onClick={() => { setSelectedOutletId(o.outletId); setCategory('All'); setDiet('ALL'); }}>
                                <div className="food-photo-wrap" style={{ height: '105px' }}>
                                  <img src={outletPhoto} alt={o.name} />
                                  <span className="food-badge-pill" style={{ background: 'rgba(15,23,42,0.88)', color: '#fbbf24' }}>~{wait} mins</span>
                                </div>
                                <div style={{ padding: '10px' }}>
                                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                    <strong style={{ fontSize: '0.84rem' }}>{o.name}</strong>
                                    <span style={{ fontSize: '0.7rem', fontWeight: 800, color: '#d97706', display: 'flex', alignItems: 'center', gap: '2px' }}>
                                      <Star size={11} fill="#f59e0b" color="#f59e0b" /> {o.rating}
                                    </span>
                                  </div>
                                  <div style={{ fontSize: '0.68rem', color: '#64748b', marginTop: '3px' }}>{o.tag}</div>
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    ) : (
                      /* OUTLET-SPECIFIC MENU VIEW (LIVE STOCK REMAINING ON EVERY ITEM) */
                      <div>
                        {activeOutlet && (
                          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: '#fff', padding: '10px 12px', borderRadius: '14px', border: '1px solid #e2e8f0', marginBottom: '10px' }}>
                            <div>
                              <strong style={{ fontSize: '0.92rem' }}>{activeOutlet.name}</strong>
                              <div style={{ fontSize: '0.7rem', color: '#64748b' }}>{activeOutlet.tag} (Max 10 qty/item)</div>
                            </div>
                            <button className="btn-brand-sm" style={{ background: '#0f172a', color: '#fbbf24' }} onClick={() => { setSelectedOutletId(null); setCategory('All'); setDiet('ALL'); }}>All Outlets</button>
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

                {/* CART SCREEN */}
                {screen === 'cart' && (
                  <div>
                    {summary.count === 0 ? (
                      <div className="cream-card" style={{ textAlign: 'center', padding: '44px 18px', marginTop: '20px' }}>
                        <ShoppingCart size={44} color="#d97706" style={{ margin: '0 auto 10px', opacity: 0.85 }} />
                        <h3 style={{ fontSize: '1.05rem', fontWeight: 800 }}>Your Matrix Cart is Empty</h3>
                        <p style={{ fontSize: '0.78rem', color: '#64748b', margin: '6px 0 16px' }}>
                          Choose any Matrix Mall outlet to add burgers, pizzas, ramen, or momos.
                        </p>
                        <button className="btn-brand" style={{ background: '#0f172a', color: '#fbbf24' }} onClick={() => { setSelectedOutletId(null); setScreen('home'); }}>
                          Browse Matrix Kitchens
                        </button>
                      </div>
                    ) : (
                      <>
                        <div style={{ background: '#0f172a', color: '#fff', padding: '10px 14px', borderRadius: '14px', marginBottom: '12px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '0.78rem' }}>
                          <span>Order Mode: <strong>{orderModeLabel}</strong></span>
                          <span style={{ background: 'rgba(251,191,36,0.2)', color: '#fbbf24', padding: '2px 8px', borderRadius: '999px', fontSize: '0.68rem' }}>
                            <Lock size={10} /> Locked
                          </span>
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
                                    <div>{it.itemName}</div>
                                    <div style={{ fontSize: '0.65rem', color: '#64748b' }}>Stock: {it.stockQty} available</div>
                                  </div>
                                </div>
                                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                  <div className="qty-pill-brand" style={{ background: '#0f172a', color: '#fbbf24' }}>
                                    <button onClick={() => updateQty(it, -1)}>-</button><span>{it.qty}</span><button onClick={() => updateQty(it, 1)}>+</button>
                                  </div>
                                  <strong>₹{it.price * it.qty}</strong>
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

                    <div style={{ background: '#fef3c7', border: '1px solid #fcd34d', padding: '10px', borderRadius: '12px', marginBottom: '10px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <div style={{ fontSize: '0.75rem' }}>
                        <strong style={{ color: '#b45309' }}><Coins size={13} /> Redeem Matrix Points ({foodieCoins} Pts)</strong>
                        <div>Save ₹{Math.min(foodieCoins, 60, summary.subtotal)} instantly (1 Point = ₹1)</div>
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
                      {summary.discount > 0 && <div style={{ color: '#16a34a', fontWeight: 800 }}>Matrix Points Applied: -₹{summary.discount}</div>}
                      <div style={{ fontSize: '0.96rem', fontWeight: 800, marginTop: '4px' }}>Payable Per Person: ₹{summary.perPerson}</div>
                    </div>
                    <button className="btn-brand" style={{ background: '#0f172a', color: '#fbbf24' }} onClick={() => setShowGateway(true)}>
                      Open Matrix Split QR
                    </button>
                  </div>
                )}

                {/* SAVED ORDERS & DOWNLOADABLE RECEIPTS SCREEN */}
                {screen === 'tracking' && (
                  <div>
                    {orders.length === 0 ? (
                      <div className="cream-card" style={{ textAlign: 'center', padding: '36px 16px' }}>
                        <Receipt size={38} color="#d97706" style={{ margin: '0 auto 8px' }} />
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

                        {orders.map((ord) => (
                          <div key={ord.masterOrderId} className="cream-card" style={{ marginBottom: '12px' }}>
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '6px' }}>
                              <h3 style={{ fontSize: '0.9rem' }}><CheckCircle2 size={16} color="#d97706" style={{ verticalAlign: 'middle' }} /> {ord.masterOrderId}</h3>
                              <div style={{ display: 'flex', gap: '5px' }}>
                                <button
                                  className="btn-brand-sm"
                                  style={{ background: '#f59e0b', color: '#0b0f19', display: 'inline-flex', alignItems: 'center', gap: '4px' }}
                                  onClick={() => downloadBillReceipt(ord)}
                                >
                                  <Download size={12} /> Bill
                                </button>
                                <button
                                  className="btn-brand-sm"
                                  style={{ background: '#0f172a', color: '#fbbf24', display: 'inline-flex', alignItems: 'center', gap: '4px' }}
                                  onClick={() => handleInstantReorder(ord)}
                                >
                                  <RotateCcw size={12} /> Reorder
                                </button>
                              </div>
                            </div>

                            <div style={{ fontSize: '0.72rem', fontWeight: 700, color: '#b45309', marginTop: '4px' }}>
                              {ord.destinationLabel} • Paid ₹{ord.totalAmount}
                            </div>
                            {ord.createdAt && <div style={{ fontSize: '0.66rem', color: '#64748b' }}>{ord.createdAt}</div>}
                            {ord.earnedCoins > 0 && <div style={{ fontSize: '0.72rem', color: '#16a34a', fontWeight: 700, marginTop: '2px' }}>🎉 Earned +{ord.earnedCoins} Matrix Points</div>}

                            {(ord.subOrders || []).map((s) => (
                              <div key={s.subOrderId} style={{ marginTop: '8px', paddingTop: '8px', borderTop: '1px solid #e2e8f0', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                <div>
                                  <strong style={{ fontSize: '0.8rem' }}>{s.outletName}</strong>
                                  <div style={{ fontSize: '0.7rem', color: '#64748b', fontWeight: 700 }}>Pickup PIN: #{s.pickupPin || 4821}</div>
                                  <div style={{ fontSize: '0.68rem', color: '#475569' }}>
                                    {(s.items || []).map((i) => `${i.quantity}× ${i.itemName}`).join(', ')}
                                  </div>
                                </div>
                                <span className={`pill-status pill-${s.status}`}>{s.status}</span>
                              </div>
                            ))}
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                )}
              </div>
            )}

            <div className="phone-bottom-nav">
              <button className={`bottom-nav-item ${screen === 'home' ? 'active' : ''}`} style={screen === 'home' ? { color: '#b45309' } : {}} onClick={() => setScreen('home')}><Home size={18} />Outlets</button>
              <button className={`bottom-nav-item ${screen === 'cart' ? 'active' : ''}`} style={screen === 'cart' ? { color: '#b45309' } : {}} onClick={() => setScreen('cart')}><ShoppingCart size={18} />Cart ({summary.count})</button>
              <button className={`bottom-nav-item ${screen === 'tracking' ? 'active' : ''}`} style={screen === 'tracking' ? { color: '#b45309' } : {}} onClick={() => setScreen('tracking')}><Receipt size={18} />Bills ({orders.length})</button>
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
                <button className={`sidebar-link ${mgrTab === 'orders' ? 'active' : ''}`} onClick={() => setMgrTab('orders')}>Incoming Orders</button>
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
                  <thead><tr><th>Order</th><th>Type / Table</th><th>Items</th><th>Status</th><th>Action</th></tr></thead>
                  <tbody>
                    {orders.flatMap((o) => o.subOrders.filter((s) => s.outletId === user.outletId).map((s) => ({ ...s, masterOrderId: o.masterOrderId, destinationLabel: o.destinationLabel || `Table #${o.tableId}` }))).map((s) => (
                      <tr key={s.subOrderId}>
                        <td><strong>{s.masterOrderId}</strong></td><td>{s.destinationLabel}</td>
                        <td>{s.items.map((i) => `${i.quantity}× ${i.itemName}`).join(', ')}</td>
                        <td><span className={`pill-status pill-${s.status}`}>{s.status}</span></td>
                        <td style={{ display: 'flex', gap: '4px' }}>
                          {['PREPARING', 'READY_TO_COLLECT', 'COMPLETED'].map((st) => (
                            <button key={st} className="btn-brand-sm" style={{ background: '#0f172a', color: '#fbbf24' }} onClick={() => handleStatusChange(s.subOrderId, st)}>{st}</button>
                          ))}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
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

      {/* 4. MATRIX MALL ADMIN DESKTOP PANEL */}
      {portal === 'ADMIN' && user?.role === 'ADMIN' && (
        <div className="dashboard-layout">
          <aside className="forest-sidebar" style={{ background: '#0b0f19' }}>
            <div>
              <div className="sidebar-brand"><h3 style={{ color: '#fbbf24' }}>Matrix Mall</h3><span>Food Court Admin</span></div>
              <div className="sidebar-menu">
                <button className={`sidebar-link ${adminTab === 'ledger' ? 'active' : ''}`} onClick={() => setAdminTab('ledger')}>Split Ledger & Analytics</button>
                <button className={`sidebar-link ${adminTab === 'qrcards' ? 'active' : ''}`} onClick={() => setAdminTab('qrcards')}>Printable Table QRs</button>
              </div>
            </div>
            <button className="sidebar-link" onClick={() => setUser(null)}><LogOut size={16} /> Logout</button>
          </aside>

          <main className="dashboard-main">
            {adminTab === 'ledger' ? (
              <div>
                <h2>Matrix Mall Food Court • Split Settlement & Counter Payees</h2>
                <div className="cream-card" style={{ margin: '16px 0' }}>
                  <table className="clean-table">
                    <thead><tr><th>Outlet</th><th>Payee Name</th><th>Counter UPI ID</th><th>Settled (₹)</th><th>5% GST Share</th></tr></thead>
                    <tbody>
                      {outlets.map((o) => {
                        const p = profiles.find((pr) => pr.outletId === o.outletId) || profiles[0];
                        const rev = orders.flatMap((ord) => ord.subOrders.filter((s) => s.outletId === o.outletId)).reduce((a, b) => a + Number(b.outletSubtotal || 0), 0);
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
            ) : (
              <div>
                <div className="dash-header">
                  <h2>Matrix Mall Printable Table QR Tent Cards (Tables 1–12)</h2>
                  <button className="btn-brand-sm" style={{ background: '#0f172a', color: '#fbbf24' }} onClick={() => window.print()}><Printer size={13} /> Print QR Sheet</button>
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '16px' }}>
                  {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12].map((num) => (
                    <div key={num} className="cream-card" style={{ textAlign: 'center', padding: '16px' }}>
                      <strong style={{ color: '#b45309', fontSize: '1rem' }}>MATRIX TABLE #{num}</strong>
                      <img src={getRealTableQr(num)} alt={`Table ${num}`} style={{ width: '180px', height: '180px', margin: '10px auto', display: 'block' }} />
                      <small style={{ fontSize: '0.74rem', color: '#64748b' }}>Matrix Mall • Level 3 Food Court</small>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </main>
        </div>
      )}
    </div>
  );
}