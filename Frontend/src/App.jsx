import { useEffect, useState, useMemo } from 'react';
import { Utensils, Home, ShoppingCart, Receipt, ArrowLeft, CheckCircle2, ShieldCheck, Users, LogOut, RefreshCw, Coins, RotateCcw, Flame, Printer, Plus, ShoppingBag, Bike, Search, Star } from 'lucide-react';
import { API_BASE, FOOD_IMAGES, FALLBACK_OUTLETS, FALLBACK_MENU, DEFAULT_PROFILES, getRealPaymentQr, getRealTableQr, playChime } from './mockData';

const isNonVeg = (name) => /chicken|mutton|egg|pepperoni/i.test(name);

export default function App() {
  const scannedTable = useMemo(() => {
    const t = Number(new URLSearchParams(window.location.search).get('table'));
    return t >= 1 && t <= 50 ? t : null;
  }, []);

  const [portal, setPortal] = useState('CUSTOMER');
  const [user, setUser] = useState(null);
  const [email, setEmail] = useState('burger@smartfoodcourt.com');
  const [password, setPassword] = useState('outlet123');

  // Customer States
  const [orderType, setOrderType] = useState('DINE_IN');
  const [tableId, setTableId] = useState(scannedTable || 12);
  const [pickupSlot, setPickupSlot] = useState('In 15 mins');
  const [deliveryDetails, setDeliveryDetails] = useState({ address: '', phone: '' });

  const [screen, setScreen] = useState(scannedTable ? 'home' : 'welcome');
  const [outletId, setOutletId] = useState(null);
  const [category, setCategory] = useState('All');
  const [diet, setDiet] = useState('ALL');
  const [search, setSearch] = useState('');
  const [cart, setCart] = useState({});
  const [friends, setFriends] = useState(1);
  const [showGateway, setShowGateway] = useState(false);

  // Loyalty Foodie Coins
  const [foodieCoins, setFoodieCoins] = useState(() => Number(localStorage.getItem('sfc_coins') || 50));
  const [redeemCoins, setRedeemCoins] = useState(false);

  // Staff States
  const [mgrTab, setMgrTab] = useState('orders');
  const [rushOutlets, setRushOutlets] = useState({});
  const [newDish, setNewDish] = useState({ itemName: '', category: 'Burgers', price: '' });
  const [adminTab, setAdminTab] = useState('ledger');
  const [selectedProfileId, setSelectedProfileId] = useState(0);

  // Data States
  const [outlets, setOutlets] = useState(FALLBACK_OUTLETS);
  const [menuItems, setMenuItems] = useState(FALLBACK_MENU);
  const [orders, setOrders] = useState([]);
  const [profiles, setProfiles] = useState(DEFAULT_PROFILES);
  const [latestOrder, setLatestOrder] = useState(null);

  const fetchAll = async () => {
    try {
      const [oRes, mRes, ordRes, pRes] = await Promise.all([
        fetch(`${API_BASE}/outlets`), fetch(`${API_BASE}/menu`),
        fetch(`${API_BASE}/orders`), fetch(`${API_BASE}/payment-settings`),
      ]);
      if (oRes.ok) { const d = await oRes.json(); if (d.length) setOutlets(d); }
      if (mRes.ok) { const d = await mRes.json(); if (d.length) setMenuItems(d); }
      if (ordRes.ok) { const d = await ordRes.json(); setOrders(d); if (d[0] && !latestOrder) setLatestOrder(d[0]); }
      if (pRes.ok) { const d = await pRes.json(); if (d.length) setProfiles(d); }
    } catch { /* Offline fallback */ }
  };

  useEffect(() => { fetchAll(); }, []);

  const categories = useMemo(() => {
    const list = outletId ? menuItems.filter((m) => m.outletId === outletId) : menuItems;
    return ['All', ...new Set(list.map((m) => m.category))];
  }, [menuItems, outletId]);

  const filteredMenu = menuItems.filter((m) => {
    if (outletId && m.outletId !== outletId) return false;
    if (diet === 'VEG' && isNonVeg(m.itemName)) return false;
    if (diet === 'NON_VEG' && !isNonVeg(m.itemName)) return false;
    if (category !== 'All' && m.category !== category) return false;
    if (search && !m.itemName.toLowerCase().includes(search.toLowerCase())) return false;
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
    const modeFee = count === 0 ? 0 : orderType === 'TAKEAWAY' ? 15 : orderType === 'DELIVERY' ? 30 : 0;
    const discount = redeemCoins && count > 0 ? Math.min(foodieCoins, 50, subtotal) : 0;
    const total = count > 0 ? Math.max(1, subtotal + gst + modeFee - discount) : 0;
    const earnedCoins = Math.floor(subtotal * 0.1);
    return { groups, subtotal, gst, modeFee, discount, total, perPerson: Math.ceil(total / friends), count, earnedCoins };
  }, [cart, menuItems, profiles, friends, redeemCoins, foodieCoins, orderType]);

  const activePayee = summary.groups.length === 1 ? summary.groups[0].prof : profiles[0];
  const editProfile = profiles.find((p) => p.outletId === selectedProfileId) || profiles[0];

  const orderModeLabel =
    orderType === 'DINE_IN' ? `Dine-In • Table ${tableId}`
    : orderType === 'TAKEAWAY' ? `Takeaway (${pickupSlot})`
    : `Delivery • ${deliveryDetails.address || 'Home/Office'}`;

  const updateQty = (item, delta) => {
    if (item.stockQty <= 0) return;
    setCart((prev) => {
      const next = (prev[item.itemId] || 0) + delta;
      if (next <= 0) { const c = { ...prev }; delete c[item.itemId]; return c; }
      return next <= item.stockQty ? { ...prev, [item.itemId]: next } : prev;
    });
  };

  const confirmPayment = async () => {
    try {
      const res = await fetch(`${API_BASE}/orders`, {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ tableId: orderType === 'DINE_IN' ? tableId : 0, paymentMethod: 'UPI', items: Object.entries(cart).map(([itemId, quantity]) => ({ itemId: Number(itemId), quantity })) }),
      });
      if (res.ok) await fetchAll();
    } catch { /* Offline fallback */ }

    const updatedCoins = foodieCoins - summary.discount + summary.earnedCoins;
    setFoodieCoins(updatedCoins);
    localStorage.setItem('sfc_coins', String(updatedCoins));

    const localOrd = {
      masterOrderId: `SFC-${Math.floor(100000 + Math.random() * 900000)}`,
      orderType, destinationLabel: orderModeLabel,
      tableId: orderType === 'DINE_IN' ? tableId : orderType,
      totalAmount: summary.total, earnedCoins: summary.earnedCoins,
      rawCart: { ...cart },
      subOrders: summary.groups.map((g, idx) => ({
        subOrderId: 500 + idx, pickupPin: Math.floor(1000 + Math.random() * 9000),
        outletId: g.outletId, outletName: g.outletName, outletSubtotal: g.sub, status: 'ORDER_TAKEN',
        items: g.items.map((i) => ({ itemName: i.itemName, quantity: i.qty })),
      })),
    };
    setOrders((p) => [localOrd, ...p]);
    setLatestOrder(localOrd);
    setCart({});
    setRedeemCoins(false);
    setShowGateway(false);
    playChime();
    setScreen('tracking');
  };

  const handleInstantReorder = (ord) => {
    if (ord.rawCart) setCart(ord.rawCart);
    else {
      const rebuilt = {};
      ord.subOrders.forEach((s) => s.items.forEach((it) => {
        const found = menuItems.find((m) => m.itemName === it.itemName);
        if (found) rebuilt[found.itemId] = it.quantity;
      }));
      setCart(rebuilt);
    }
    setScreen('cart');
  };

  const handleStockChange = async (itemId, stockQty) => {
    setMenuItems((prev) => prev.map((m) => (m.itemId === itemId ? { ...m, stockQty } : m)));
    try {
      await fetch(`${API_BASE}/menu`, { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ itemId, stockQty }) });
    } catch { /* Offline */ }
  };

  const handleStatusChange = async (subOrderId, status) => {
    if (status === 'READY_TO_COLLECT') playChime();
    setOrders((prev) => prev.map((o) => ({ ...o, subOrders: o.subOrders.map((s) => (s.subOrderId === subOrderId ? { ...s, status } : s)) })));
    if (latestOrder) setLatestOrder((prev) => ({ ...prev, subOrders: prev.subOrders.map((s) => (s.subOrderId === subOrderId ? { ...s, status } : s)) }));
    try {
      await fetch(`${API_BASE}/orders`, { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ subOrderId, status }) });
    } catch { /* Offline */ }
  };

  const handleAddNewDish = (e) => {
    e.preventDefault();
    if (!newDish.itemName || !newDish.price) return;
    setMenuItems((prev) => [{
      itemId: Date.now(), outletId: user.outletId, outletName: user.outletName,
      category: newDish.category, itemName: newDish.itemName, price: Number(newDish.price), stockQty: 25, totalOrdered: 10
    }, ...prev]);
    setNewDish({ itemName: '', category: newDish.category, price: '' });
  };

  const handleLogin = (e) => {
    e.preventDefault();
    if (portal === 'ADMIN' && email === 'admin@smartfoodcourt.com' && password === 'admin123') setUser({ role: 'ADMIN', fullName: 'Super Admin' });
    else if (portal === 'OUTLET_MANAGER' && password === 'outlet123') {
      const map = { burger: [1, 'Burger Hub'], pizza: [2, 'Pizza Corner'], asian: [3, 'Asian Wok'], cool: [4, 'Cool Treats'], roll: [5, 'Roll Express'], beverage: [6, 'Beverage Point'] };
      const [id, name] = map[email.split('@')[0]] || [1, 'Burger Hub'];
      setUser({ role: 'OUTLET_MANAGER', outletId: id, outletName: name });
    }
  };

  const renderModeSelector = () => (
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '5px', background: '#ececef', padding: '4px', borderRadius: '999px', marginBottom: '10px' }}>
      {[
        { id: 'DINE_IN', label: 'Dine-In', icon: Utensils },
        { id: 'TAKEAWAY', label: 'Takeaway', icon: ShoppingBag },
        { id: 'DELIVERY', label: 'Delivery', icon: Bike },
      ].map((m) => {
        const Icon = m.icon;
        const active = orderType === m.id;
        return (
          <button
            key={m.id}
            type="button"
            onClick={() => setOrderType(m.id)}
            style={{
              background: active ? '#111113' : 'transparent',
              color: active ? '#fff' : '#141416',
              border: 'none', borderRadius: '999px', padding: '7px 6px',
              fontSize: '0.73rem', fontWeight: 800, display: 'flex',
              alignItems: 'center', justifyContent: 'center', gap: '4px', cursor: 'pointer',
            }}
          >
            <Icon size={12} /> {m.label}
          </button>
        );
      })}
    </div>
  );

  return (
    <div>
      {/* TOP PORTAL SWITCHER */}
      <div className="portal-switcher-bar">
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontWeight: 800 }}><Utensils size={16} color="#ff5722" /> SMART FOOD COURT</div>
        <div className="portal-pills">
          <button className={`portal-pill ${portal === 'CUSTOMER' ? 'active' : ''}`} onClick={() => setPortal('CUSTOMER')}>1. Customer Mobile App</button>
          <button className={`portal-pill ${portal === 'OUTLET_MANAGER' ? 'active' : ''}`} onClick={() => { setPortal('OUTLET_MANAGER'); setEmail('burger@smartfoodcourt.com'); setPassword('outlet123'); }}>2. Outlet Manager (Desktop)</button>
          <button className={`portal-pill ${portal === 'ADMIN' ? 'active' : ''}`} onClick={() => { setPortal('ADMIN'); setEmail('admin@smartfoodcourt.com'); setPassword('admin123'); }}>3. Super Admin (Desktop)</button>
        </div>
      </div>

      {/* 1. CUSTOMER MOBILE APP */}
      {portal === 'CUSTOMER' && (
        <div className="customer-stage">
          <div className="phone-shell" style={{ position: 'relative' }}>
            <div className="phone-notch" />

            {showGateway && (
              <div style={{ position: 'absolute', inset: 0, background: 'rgba(17,17,19,0.82)', zIndex: 50, display: 'flex', alignItems: 'center', padding: '14px' }}>
                <div style={{ width: '100%', background: '#fff', borderRadius: '22px', padding: '16px', textAlign: 'center' }}>
                  <div style={{ fontSize: '0.7rem', fontWeight: 800, color: '#ff5722' }}>RAZORPAY ROUTE • {orderType.replace('_', ' ')}</div>
                  <h4 style={{ margin: '4px 0' }}>{activePayee.merchantName}</h4>
                  <img src={getRealPaymentQr(summary.perPerson, orderModeLabel)} alt="UPI QR" style={{ width: '165px', height: '165px', margin: '8px auto', display: 'block', border: '2px solid #ff5722', borderRadius: '14px' }} />
                  <div style={{ fontSize: '0.78rem', fontWeight: 800 }}>UPI: {activePayee.upiId} • Pay ₹{summary.perPerson}</div>
                  <div style={{ background: '#f5f5f7', padding: '8px', borderRadius: '10px', margin: '10px 0', fontSize: '0.72rem', textAlign: 'left' }}>
                    {summary.groups.map((g) => (
                      <div key={g.outletId} style={{ display: 'flex', justifyContent: 'space-between' }}>
                        <span>→ {g.outletName} ({g.prof.upiId})</span><strong>₹{g.sub}</strong>
                      </div>
                    ))}
                    {summary.modeFee > 0 && <div>{orderType === 'TAKEAWAY' ? 'Eco-Packaging Fee' : 'Delivery Fee'}: ₹{summary.modeFee}</div>}
                    {summary.discount > 0 && <div style={{ color: '#16a34a' }}>Foodie Coins Redeemed: -₹{summary.discount}</div>}
                  </div>
                  <button className="btn-brand" onClick={confirmPayment}><ShieldCheck size={16} /> Pay ₹{summary.perPerson} (+{summary.earnedCoins} Coins)</button>
                  <button onClick={() => setShowGateway(false)} style={{ marginTop: '8px', background: 'none', border: 'none', color: '#6e6e77', cursor: 'pointer', fontWeight: 700 }}>Cancel</button>
                </div>
              </div>
            )}

            {screen !== 'welcome' && (
              <div className="phone-topbar">
                <button className="icon-circle-btn" onClick={() => setScreen(screen === 'checkout' ? 'cart' : 'home')}><ArrowLeft size={16} /></button>
                <div style={{ textAlign: 'center' }}>
                  <div style={{ fontSize: '0.65rem', color: '#6e6e77', fontWeight: 700 }}>SMART FOOD COURT</div>
                  <h2>{orderType === 'DINE_IN' ? `Table #${tableId}` : orderType === 'TAKEAWAY' ? `Takeaway • ${pickupSlot}` : 'Doorstep Delivery'}</h2>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '4px', background: '#fff3e0', padding: '5px 9px', borderRadius: '999px', fontSize: '0.72rem', fontWeight: 800, color: '#e65100' }}>
                  <Coins size={13} /> {foodieCoins}
                </div>
              </div>
            )}

            {/* HERO WELCOME SCREEN ("STEP INTO FLAVOR WORLD" STYLE) */}
            {screen === 'welcome' ? (
              <div className="flavor-hero-welcome">
                <div>
                  <span style={{ background: 'rgba(255,255,255,0.2)', padding: '5px 14px', borderRadius: '999px', fontSize: '0.72rem', fontWeight: 800 }}>
                    SMART FOOD COURT • LIVE QR
                  </span>
                  <h1 style={{ fontSize: '1.85rem', fontWeight: 800, lineHeight: 1.15, marginTop: '12px' }}>
                    Step Into<br />Flavor World
                  </h1>
                  <img src={FOOD_IMAGES.Burgers} alt="Hero Burger" className="hero-burger-img" />
                </div>

                <div style={{ background: 'rgba(255,255,255,0.14)', backdropFilter: 'blur(8px)', padding: '12px', borderRadius: '18px' }}>
                  {renderModeSelector()}
                  {orderType === 'DINE_IN' && (
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-around', marginTop: '6px' }}>
                      <img src={getRealTableQr(tableId)} alt="Table QR" style={{ width: '82px', height: '82px', borderRadius: '10px', background: '#fff', padding: '4px' }} />
                      <div style={{ textAlign: 'left' }}>
                        <div style={{ fontSize: '0.75rem', opacity: 0.9 }}>Scan Table QR or Select:</div>
                        <select value={tableId} onChange={(e) => setTableId(Number(e.target.value))} style={{ padding: '5px 10px', borderRadius: '8px', border: 'none', fontWeight: 800, marginTop: '4px' }}>
                          {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12].map((n) => <option key={n} value={n}>Table #{n}</option>)}
                        </select>
                      </div>
                    </div>
                  )}
                  {orderType === 'TAKEAWAY' && (
                    <select className="staff-input" style={{ marginTop: '4px', fontWeight: 700 }} value={pickupSlot} onChange={(e) => setPickupSlot(e.target.value)}>
                      <option>Pickup In 15 mins</option>
                      <option>Pickup In 30 mins</option>
                      <option>Pickup In 45 mins</option>
                    </select>
                  )}
                  {orderType === 'DELIVERY' && (
                    <input className="staff-input" style={{ marginTop: '4px' }} placeholder="Enter Delivery Address..." value={deliveryDetails.address} onChange={(e) => setDeliveryDetails({ ...deliveryDetails, address: e.target.value })} />
                  )}
                </div>

                <button className="btn-white-pill" onClick={() => setScreen('home')}>
                  Get Started
                </button>
              </div>
            ) : (
              <div className="phone-body">
                {screen === 'home' && (
                  <div>
                    {renderModeSelector()}

                    {/* DARK GLOSSY PROMO BANNER (LIKE REFERENCE SCREENSHOT) */}
                    <div style={{ background: 'linear-gradient(125deg, #111113 55%, #ff5722 145%)', color: '#fff', padding: '14px', borderRadius: '20px', marginBottom: '12px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', boxShadow: '0 10px 24px rgba(17,17,19,0.18)' }}>
                      <div>
                        <div style={{ fontSize: '1.15rem', fontWeight: 800, color: '#ff7043' }}>27% EXTRA</div>
                        <div style={{ fontSize: '0.78rem', fontWeight: 700 }}>Momos + Cold Coffee Combo</div>
                        <button className="btn-brand-sm" style={{ background: '#ff5722', marginTop: '8px' }} onClick={() => { updateQty(menuItems.find((m) => m.itemId === 6) || menuItems[0], 1); updateQty(menuItems.find((m) => m.itemId === 15) || menuItems[1], 1); }}>
                          Order Now
                        </button>
                      </div>
                      <img src={FOOD_IMAGES.Momos} alt="Momos" style={{ width: '78px', height: '78px', borderRadius: '50%', objectFit: 'cover', border: '3px solid rgba(255,255,255,0.2)' }} />
                    </div>

                    {/* SEARCH BAR */}
                    <div style={{ position: 'relative', marginBottom: '10px' }}>
                      <Search size={15} style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: '#6e6e77' }} />
                      <input placeholder="Search momos, spicy burgers, pizza..." value={search} onChange={(e) => setSearch(e.target.value)} style={{ width: '100%', padding: '10px 12px 10px 35px', borderRadius: '999px', border: '1px solid #ececef', background: '#fff', fontSize: '0.82rem' }} />
                    </div>

                    {/* CIRCULAR OUTLET & CATEGORY SELECTOR (LIKE REFERENCE) */}
                    <div style={{ fontSize: '0.82rem', fontWeight: 800, marginBottom: '6px' }}>Select by Counter</div>
                    <div className="circle-cat-row">
                      {outlets.map((o) => {
                        const rushExtra = rushOutlets[o.outletId] ? 10 : 0;
                        const wait = 6 + (o.activeOrdersCount || 0) * 3 + rushExtra;
                        return (
                          <div key={o.outletId} className={`circle-cat-item ${outletId === o.outletId ? 'active' : ''}`} onClick={() => { setOutletId(outletId === o.outletId ? null : o.outletId); setCategory('All'); }}>
                            <div className="circle-cat-avatar">
                              <img src={o.img || FOOD_IMAGES.Burgers} alt={o.name} />
                            </div>
                            <span className="circle-cat-label">{o.name.split(' ')[0]}</span>
                            <span style={{ fontSize: '0.62rem', fontWeight: 700, color: rushExtra ? '#e53935' : '#ff5722' }}>~{wait}m</span>
                          </div>
                        );
                      })}
                    </div>

                    {/* VEG / NON-VEG & CATEGORY FILTER CHIPS */}
                    <div style={{ display: 'flex', gap: '6px', overflowX: 'auto', paddingBottom: '8px', marginBottom: '8px' }}>
                      {[['ALL', 'All'], ['VEG', '🟢 Veg'], ['NON_VEG', '🔴 Non-Veg']].map(([id, label]) => (
                        <button key={id} className={`cat-chip ${diet === id ? 'active' : ''}`} onClick={() => setDiet(id)}>{label}</button>
                      ))}
                      {categories.filter((c) => c !== 'All').map((c) => (
                        <button key={c} className={`cat-chip ${category === c ? 'active' : ''}`} onClick={() => setCategory(category === c ? 'All' : c)}>{c}</button>
                      ))}
                    </div>

                    {/* 2-COLUMN PHOTO FOOD CARDS (LIKE REFERENCE) */}
                    <div className="food-grid-2">
                      {filteredMenu.map((item) => {
                        const qty = cart[item.itemId] || 0;
                        const soldOut = item.stockQty <= 0;
                        return (
                          <div key={item.itemId} className="food-photo-card" style={{ opacity: soldOut ? 0.55 : 1 }}>
                            <div className="food-photo-wrap">
                              <img src={FOOD_IMAGES[item.category] || FOOD_IMAGES.Burgers} alt={item.itemName} />
                              <span className="food-badge-pill">{isNonVeg(item.itemName) ? '🔴 Non-Veg' : '🟢 Veg'}</span>
                            </div>
                            <div style={{ padding: '9px', flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
                              <div>
                                <div style={{ fontWeight: 800, fontSize: '0.78rem', lineHeight: 1.25 }}>{item.itemName}</div>
                                <div style={{ fontSize: '0.66rem', color: '#6e6e77', marginTop: '2px', display: 'flex', alignItems: 'center', gap: '3px' }}>
                                  <Star size={10} fill="#ff5722" color="#ff5722" /> 4.8 • {item.outletName}
                                </div>
                              </div>
                              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '8px' }}>
                                <strong style={{ fontSize: '0.86rem', color: '#141416' }}>₹{item.price}</strong>
                                {qty === 0 ? (
                                  <button className="btn-brand-sm" disabled={soldOut} onClick={() => updateQty(item, 1)}>{soldOut ? 'Out' : '+ Add'}</button>
                                ) : (
                                  <div className="qty-pill-brand">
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

                {screen === 'cart' && (
                  <div>
                    {renderModeSelector()}
                    {summary.groups.map((g) => (
                      <div key={g.outletId} className="cream-card" style={{ marginBottom: '10px' }}>
                        <div style={{ fontWeight: 800, color: '#ff5722', fontSize: '0.84rem' }}>{g.outletName}</div>
                        <div style={{ fontSize: '0.68rem', color: '#6e6e77', marginBottom: '6px' }}>UPI: {g.prof.upiId}</div>
                        {g.items.map((it) => (
                          <div key={it.itemId} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '6px', fontSize: '0.8rem' }}>
                            <span>{it.itemName} × {it.qty}</span>
                            <strong>₹{it.price * it.qty}</strong>
                          </div>
                        ))}
                      </div>
                    ))}
                    {summary.count > 0 && <button className="btn-brand" onClick={() => setScreen('checkout')}>Checkout • ₹{summary.total}</button>}
                  </div>
                )}

                {screen === 'checkout' && (
                  <div className="cream-card">
                    {renderModeSelector()}
                    {orderType === 'TAKEAWAY' && (
                      <select className="staff-input" style={{ marginBottom: '10px' }} value={pickupSlot} onChange={(e) => setPickupSlot(e.target.value)}>
                        <option>Pickup In 15 mins</option><option>Pickup In 30 mins</option><option>Pickup In 45 mins</option>
                      </select>
                    )}
                    {orderType === 'DELIVERY' && (
                      <div style={{ marginBottom: '10px' }}>
                        <input className="staff-input" placeholder="Full Delivery Address *" value={deliveryDetails.address} onChange={(e) => setDeliveryDetails({ ...deliveryDetails, address: e.target.value })} />
                        <input className="staff-input" placeholder="Receiver Phone *" value={deliveryDetails.phone} onChange={(e) => setDeliveryDetails({ ...deliveryDetails, phone: e.target.value })} />
                      </div>
                    )}

                    <div style={{ background: '#fff3e0', padding: '10px', borderRadius: '12px', marginBottom: '10px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <div style={{ fontSize: '0.75rem' }}>
                        <strong><Coins size={13} /> Redeem Foodie Coins ({foodieCoins})</strong>
                        <div>Save up to ₹{Math.min(foodieCoins, 50, summary.subtotal)}</div>
                      </div>
                      <input type="checkbox" checked={redeemCoins} disabled={foodieCoins <= 0} onChange={(e) => setRedeemCoins(e.target.checked)} style={{ width: '18px', height: '18px' }} />
                    </div>

                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px' }}>
                      <span style={{ fontWeight: 700, fontSize: '0.8rem' }}><Users size={14} /> Split with Friends</span>
                      <div style={{ display: 'flex', gap: '4px' }}>
                        {[1, 2, 3, 4].map((n) => <button key={n} className={`cat-chip ${friends === n ? 'active' : ''}`} onClick={() => setFriends(n)}>{n === 1 ? 'Solo' : `${n}x`}</button>)}
                      </div>
                    </div>

                    <div style={{ fontSize: '0.8rem', borderTop: '1px solid #ececef', paddingTop: '8px', marginBottom: '10px' }}>
                      <div>Subtotal: ₹{summary.subtotal} • GST (5%): ₹{summary.gst}</div>
                      {summary.modeFee > 0 && <div>{orderType === 'TAKEAWAY' ? 'Eco-Packaging Fee' : 'Delivery Charge'}: ₹{summary.modeFee}</div>}
                      {summary.discount > 0 && <div style={{ color: '#16a34a', fontWeight: 700 }}>Loyalty Discount: -₹{summary.discount}</div>}
                      <div style={{ fontSize: '0.94rem', fontWeight: 800, marginTop: '4px' }}>Payable Per Person: ₹{summary.perPerson}</div>
                    </div>
                    <button className="btn-brand" disabled={orderType === 'DELIVERY' && !deliveryDetails.address.trim()} onClick={() => setShowGateway(true)}>
                      {orderType === 'DELIVERY' && !deliveryDetails.address.trim() ? 'Enter Delivery Address' : 'Open Razorpay Split QR'}
                    </button>
                  </div>
                )}

                {screen === 'tracking' && (
                  <div>
                    {latestOrder && (
                      <div className="cream-card" style={{ marginBottom: '12px' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                          <h3 style={{ fontSize: '0.95rem' }}><CheckCircle2 size={18} color="#ff5722" /> {latestOrder.masterOrderId}</h3>
                          <button className="btn-brand-sm" onClick={() => handleInstantReorder(latestOrder)}><RotateCcw size={12} /> Reorder</button>
                        </div>
                        <div style={{ fontSize: '0.75rem', fontWeight: 700, color: '#ff5722', marginTop: '4px' }}>{latestOrder.destinationLabel}</div>
                        {latestOrder.earnedCoins > 0 && <div style={{ fontSize: '0.73rem', color: '#e65100', fontWeight: 700 }}>🎉 Earned +{latestOrder.earnedCoins} Foodie Coins!</div>}
                        {latestOrder.subOrders.map((s) => (
                          <div key={s.subOrderId} style={{ marginTop: '10px', paddingTop: '8px', borderTop: '1px solid #ececef', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                            <div>
                              <strong>{s.outletName}</strong>
                              <div style={{ fontSize: '0.72rem', color: '#6e6e77', fontWeight: 700 }}>Pickup PIN: #{s.pickupPin || 4821}</div>
                            </div>
                            <span className={`pill-status pill-${s.status}`}>{s.status}</span>
                          </div>
                        ))}
                      </div>
                    )}
                    {orders.length > 1 && (
                      <div className="cream-card">
                        <strong style={{ fontSize: '0.84rem' }}>Past Orders (1-Tap Reorder)</strong>
                        {orders.slice(1, 5).map((o) => (
                          <div key={o.masterOrderId} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '8px', fontSize: '0.78rem' }}>
                            <span>{o.masterOrderId} (₹{o.totalAmount})</span>
                            <button className="btn-brand-sm" onClick={() => handleInstantReorder(o)}><RotateCcw size={11} /> Reorder</button>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                )}
              </div>
            )}

            <div className="phone-bottom-nav">
              <button className={`bottom-nav-item ${screen === 'home' ? 'active' : ''}`} onClick={() => setScreen('home')}><Home size={18} />Home</button>
              <button className={`bottom-nav-item ${screen === 'cart' ? 'active' : ''}`} onClick={() => setScreen('cart')}><ShoppingCart size={18} />Cart ({summary.count})</button>
              <button className={`bottom-nav-item ${screen === 'tracking' ? 'active' : ''}`} onClick={() => setScreen('tracking')}><Receipt size={18} />Orders</button>
            </div>
          </div>
        </div>
      )}

      {/* 2. STAFF LOGIN SCREEN */}
      {portal !== 'CUSTOMER' && (!user || user.role !== portal) && (
        <div className="staff-login-bg">
          <form className="staff-login-card" onSubmit={handleLogin}>
            <h2>{portal === 'ADMIN' ? 'Super Admin Desktop Login' : 'Outlet Manager Desktop Login'}</h2>
            <input className="staff-input" value={email} onChange={(e) => setEmail(e.target.value)} />
            <input className="staff-input" type="password" value={password} onChange={(e) => setPassword(e.target.value)} />
            <button className="btn-brand" type="submit" style={{ marginTop: '14px' }}>Login</button>
          </form>
        </div>
      )}

      {/* 3. OUTLET MANAGER DESKTOP PANEL */}
      {portal === 'OUTLET_MANAGER' && user?.role === 'OUTLET_MANAGER' && (
        <div className="dashboard-layout">
          <aside className="forest-sidebar">
            <div>
              <div className="sidebar-brand"><h3>{user.outletName}</h3><span>Desktop Manager Panel</span></div>
              <div className="sidebar-menu">
                <button className={`sidebar-link ${mgrTab === 'orders' ? 'active' : ''}`} onClick={() => setMgrTab('orders')}>Incoming Orders</button>
                <button className={`sidebar-link ${mgrTab === 'inventory' ? 'active' : ''}`} onClick={() => setMgrTab('inventory')}>Inventory & Add Dish</button>
              </div>
            </div>
            <button className="sidebar-link" onClick={() => setUser(null)}><LogOut size={16} /> Logout</button>
          </aside>

          <main className="dashboard-main">
            <div className="dash-header">
              <h2>{user.outletName} — Kitchen & Stock Control</h2>
              <div style={{ display: 'flex', gap: '8px' }}>
                <button className="btn-brand-sm" style={{ background: rushOutlets[user.outletId] ? '#e53935' : '#111113' }} onClick={() => setRushOutlets((p) => ({ ...p, [user.outletId]: !p[user.outletId] }))}>
                  <Flame size={13} /> {rushOutlets[user.outletId] ? 'Rush Mode ON (+10m)' : 'Rush Mode OFF'}
                </button>
                <button className="btn-brand-sm" onClick={fetchAll}><RefreshCw size={13} /> Refresh</button>
              </div>
            </div>

            {mgrTab === 'orders' ? (
              <div className="cream-card">
                <table className="clean-table">
                  <thead><tr><th>Order</th><th>Type / Destination</th><th>Items</th><th>Status</th><th>Action</th></tr></thead>
                  <tbody>
                    {orders.flatMap((o) => o.subOrders.filter((s) => s.outletId === user.outletId).map((s) => ({ ...s, masterOrderId: o.masterOrderId, destinationLabel: o.destinationLabel || `Table #${o.tableId}` }))).map((s) => (
                      <tr key={s.subOrderId}>
                        <td><strong>{s.masterOrderId}</strong></td><td>{s.destinationLabel}</td>
                        <td>{s.items.map((i) => `${i.quantity}× ${i.itemName}`).join(', ')}</td>
                        <td><span className={`pill-status pill-${s.status}`}>{s.status}</span></td>
                        <td style={{ display: 'flex', gap: '4px' }}>
                          {['PREPARING', 'READY_TO_COLLECT', 'COMPLETED'].map((st) => (
                            <button key={st} className="btn-brand-sm" onClick={() => handleStatusChange(s.subOrderId, st)}>{st}</button>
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
                  <input className="staff-input" style={{ margin: 0 }} placeholder="New Dish Name (e.g. Chocolate Momos)" value={newDish.itemName} onChange={(e) => setNewDish({ ...newDish, itemName: e.target.value })} />
                  <input className="staff-input" style={{ margin: 0, maxWidth: '140px' }} placeholder="Category" value={newDish.category} onChange={(e) => setNewDish({ ...newDish, category: e.target.value })} />
                  <input className="staff-input" style={{ margin: 0, maxWidth: '110px' }} type="number" placeholder="Price ₹" value={newDish.price} onChange={(e) => setNewDish({ ...newDish, price: e.target.value })} />
                  <button className="btn-brand-sm" type="submit"><Plus size={13} /> Add Dish</button>
                </form>

                <div className="cream-card">
                  <table className="clean-table">
                    <thead><tr><th>Item</th><th>Stock</th><th>Status</th><th>Set Availability</th></tr></thead>
                    <tbody>
                      {menuItems.filter((m) => m.outletId === user.outletId).map((m) => (
                        <tr key={m.itemId}>
                          <td><strong>{m.itemName}</strong> (₹{m.price})</td><td>{m.stockQty}</td>
                          <td>{m.stockQty <= 0 ? 'Unavailable' : m.stockQty <= 5 ? 'Low Stock' : 'In Stock'}</td>
                          <td style={{ display: 'flex', gap: '6px' }}>
                            <button className="btn-brand-sm" onClick={() => handleStockChange(m.itemId, 20)}>In Stock</button>
                            <button className="btn-brand-sm" style={{ background: '#f59e0b' }} onClick={() => handleStockChange(m.itemId, 3)}>Low Stock</button>
                            <button className="btn-brand-sm" style={{ background: '#e53935' }} onClick={() => handleStockChange(m.itemId, 0)}>Unavailable</button>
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

      {/* 4. SUPER ADMIN DESKTOP PANEL */}
      {portal === 'ADMIN' && user?.role === 'ADMIN' && (
        <div className="dashboard-layout">
          <aside className="forest-sidebar">
            <div>
              <div className="sidebar-brand"><h3>Super Admin</h3><span>Desktop Console</span></div>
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
                <h2>Razorpay Split Settlement, GST & Counter Payees</h2>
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
                  <h2>Printable Scannable Table QR Tent Cards (Tables 1–12)</h2>
                  <button className="btn-brand-sm" onClick={() => window.print()}><Printer size={13} /> Print QR Sheet</button>
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '12px' }}>
                  {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12].map((num) => (
                    <div key={num} className="cream-card" style={{ textAlign: 'center', padding: '12px' }}>
                      <strong style={{ color: '#ff5722' }}>TABLE #{num}</strong>
                      <img src={getRealTableQr(num)} alt={`Table ${num}`} style={{ width: '120px', height: '120px', margin: '8px auto', display: 'block' }} />
                      <small style={{ fontSize: '0.68rem', color: '#6e6e77' }}>Scan to Order Directly</small>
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