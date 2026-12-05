import { useEffect, useState, useMemo } from 'react';
import { Utensils, Home, ShoppingCart, Receipt, ArrowLeft, CheckCircle2, ShieldCheck, Users, LogOut, RefreshCw } from 'lucide-react';
import { API_BASE, EMOJIS, FALLBACK_OUTLETS, FALLBACK_MENU, DEFAULT_PROFILES, getRealPaymentQr, getRealTableQr } from './mockData';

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

  // Customer States (Locks directly onto Menu 'home' when scanned via ?table=X!)
  const [tableId, setTableId] = useState(scannedTable || 12);
  const [screen, setScreen] = useState(scannedTable ? 'home' : 'welcome');
  const [outletId, setOutletId] = useState(null);
  const [category, setCategory] = useState('All');
  const [diet, setDiet] = useState('ALL');
  const [search, setSearch] = useState('');
  const [cart, setCart] = useState({});
  const [friends, setFriends] = useState(1);
  const [showGateway, setShowGateway] = useState(false);

  // Staff Tabs
  const [mgrTab, setMgrTab] = useState('orders');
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
    } catch { /* Keeps fallback data active when Tomcat is offline */ }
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
    const total = count > 0 ? subtotal + 10 : 0;
    return { groups, subtotal, total, perPerson: Math.ceil(total / friends), count };
  }, [cart, menuItems, profiles, friends]);

  const activePayee = summary.groups.length === 1 ? summary.groups[0].prof : profiles[0];
  const editProfile = profiles.find((p) => p.outletId === selectedProfileId) || profiles[0];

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
        body: JSON.stringify({ tableId, paymentMethod: 'UPI', items: Object.entries(cart).map(([itemId, quantity]) => ({ itemId: Number(itemId), quantity })) }),
      });
      if (res.ok) await fetchAll();
    } catch { /* Local fallback order below */ }

    const localOrd = {
      masterOrderId: `SFC-${Math.floor(100000 + Math.random() * 900000)}`,
      tableId, totalAmount: summary.total, paymentStatus: 'PAID',
      subOrders: summary.groups.map((g, idx) => ({
        subOrderId: 500 + idx, outletId: g.outletId, outletName: g.outletName,
        outletSubtotal: g.sub, status: 'ORDER_TAKEN',
        items: g.items.map((i) => ({ itemName: i.itemName, quantity: i.qty })),
      })),
    };
    setOrders((p) => [localOrd, ...p]);
    setLatestOrder(localOrd);
    setCart({});
    setShowGateway(false);
    setScreen('tracking');
  };

  const handleStockChange = async (itemId, stockQty) => {
    setMenuItems((prev) => prev.map((m) => (m.itemId === itemId ? { ...m, stockQty } : m)));
    try {
      await fetch(`${API_BASE}/menu`, { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ itemId, stockQty }) });
    } catch { /* Offline */ }
  };

  const handleStatusChange = async (subOrderId, status) => {
    setOrders((prev) => prev.map((o) => ({ ...o, subOrders: o.subOrders.map((s) => (s.subOrderId === subOrderId ? { ...s, status } : s)) })));
    try {
      await fetch(`${API_BASE}/orders`, { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ subOrderId, status }) });
    } catch { /* Offline */ }
  };

  const handleLogin = (e) => {
    e.preventDefault();
    if (portal === 'ADMIN' && email === 'admin@smartfoodcourt.com' && password === 'admin123') {
      setUser({ role: 'ADMIN', fullName: 'Super Admin' });
    } else if (portal === 'OUTLET_MANAGER' && password === 'outlet123') {
      const map = { burger: [1, 'Burger Hub'], pizza: [2, 'Pizza Corner'], asian: [3, 'Asian Wok'], cool: [4, 'Cool Treats'], roll: [5, 'Roll Express'], beverage: [6, 'Beverage Point'] };
      const [id, name] = map[email.split('@')[0]] || [1, 'Burger Hub'];
      setUser({ role: 'OUTLET_MANAGER', outletId: id, outletName: name });
    }
  };

  return (
    <div>
      {/* TOP PORTAL SWITCHER */}
      <div className="portal-switcher-bar">
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontWeight: 700 }}><Utensils size={16} /> SMART FOOD COURT</div>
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
              <div style={{ position: 'absolute', inset: 0, background: 'rgba(0,0,0,0.75)', zIndex: 50, display: 'flex', alignItems: 'center', padding: '14px' }}>
                <div style={{ width: '100%', background: '#fff', borderRadius: '16px', padding: '16px', textAlign: 'center' }}>
                  <div style={{ fontSize: '0.72rem', fontWeight: 800, color: '#1b4d3e' }}>RAZORPAY ROUTE • REAL UPI SPLIT</div>
                  <h4 style={{ margin: '4px 0' }}>{activePayee.merchantName}</h4>
                  <img src={getRealPaymentQr(summary.perPerson, `Table ${tableId}`)} alt="UPI QR" style={{ width: '165px', height: '165px', margin: '8px auto', display: 'block', border: '2px solid #1b4d3e', borderRadius: '10px' }} />
                  <div style={{ fontSize: '0.78rem', fontWeight: 700 }}>UPI: {activePayee.upiId} • Pay ₹{summary.perPerson}</div>
                  <div style={{ background: '#f6f4ee', padding: '8px', borderRadius: '8px', margin: '10px 0', fontSize: '0.72rem', textAlign: 'left' }}>
                    {summary.groups.map((g) => (
                      <div key={g.outletId} style={{ display: 'flex', justifyContent: 'space-between' }}>
                        <span>→ {g.outletName} ({g.prof.upiId})</span><strong>₹{g.sub}</strong>
                      </div>
                    ))}
                  </div>
                  <button className="btn-forest" onClick={confirmPayment}><ShieldCheck size={16} /> Complete Payment</button>
                  <button onClick={() => setShowGateway(false)} style={{ marginTop: '8px', background: 'none', border: 'none', color: '#64706b', cursor: 'pointer' }}>Cancel</button>
                </div>
              </div>
            )}

            {screen !== 'welcome' && (
              <div className="phone-topbar">
                <button className="icon-circle-btn" onClick={() => setScreen(screen === 'checkout' ? 'cart' : 'home')}><ArrowLeft size={16} /></button>
                <div><h2>Table {tableId} • {screen.toUpperCase()}</h2></div>
                <button className="icon-circle-btn" onClick={() => setScreen('cart')}><ShoppingCart size={15} /></button>
              </div>
            )}

            <div className="phone-body">
              {screen === 'welcome' && (
                <div className="welcome-screen">
                  <div className="brand-crest"><Utensils size={24} color="#1b4d3e" /><span>SMART FOOD COURT</span></div>
                  <div>
                    <h1 style={{ fontSize: '1.45rem', fontWeight: 800 }}>Scan Table QR</h1>
                    <div className="table-badge-circle"><span>Table</span><strong>{tableId}</strong></div>
                    <select value={tableId} onChange={(e) => setTableId(Number(e.target.value))} style={{ padding: '4px 8px', borderRadius: '8px', marginBottom: '8px' }}>
                      {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12].map((n) => <option key={n} value={n}>Table {n}</option>)}
                    </select>
                    <div className="qr-stand-card">
                      <img src={getRealTableQr(tableId)} alt="Table QR" style={{ width: '140px', height: '140px', margin: '0 auto', display: 'block' }} />
                      <small style={{ color: '#1b4d3e', fontWeight: 700 }}>Opens Table {tableId} Menu Directly</small>
                    </div>
                  </div>
                  <button className="btn-forest" onClick={() => setScreen('home')}>Open Table {tableId} Menu</button>
                </div>
              )}

              {screen === 'home' && (
                <div>
                  <div className="outlets-strip" style={{ gridTemplateColumns: 'repeat(3, 1fr)' }}>
                    {outlets.map((o) => (
                      <div key={o.outletId} className={`outlet-mini-card ${outletId === o.outletId ? 'active' : ''}`} onClick={() => { setOutletId(outletId === o.outletId ? null : o.outletId); setCategory('All'); }}>
                        <div className="outlet-avatar">{o.name.slice(0, 2)}</div>
                        <span className="outlet-mini-name">{o.name}</span>
                        <span className="outlet-mini-rating">⏱ ~{6 + (o.activeOrdersCount || 0) * 3}m</span>
                      </div>
                    ))}
                  </div>

                  <input placeholder="Search momos, burgers, pizza..." value={search} onChange={(e) => setSearch(e.target.value)} style={{ width: '100%', padding: '8px 12px', borderRadius: '10px', border: '1px solid #e4dfd3', marginBottom: '8px' }} />

                  <div style={{ display: 'flex', gap: '6px', marginBottom: '8px' }}>
                    {[['ALL', 'All'], ['VEG', '🟢 Veg'], ['NON_VEG', '🔴 Non-Veg']].map(([id, label]) => (
                      <button key={id} className={`cat-chip ${diet === id ? 'active' : ''}`} onClick={() => setDiet(id)}>{label}</button>
                    ))}
                  </div>

                  <div className="category-chips">
                    {categories.map((c) => <button key={c} className={`cat-chip ${category === c ? 'active' : ''}`} onClick={() => setCategory(c)}>{c}</button>)}
                  </div>

                  {filteredMenu.map((item) => {
                    const qty = cart[item.itemId] || 0;
                    const soldOut = item.stockQty <= 0;
                    return (
                      <div key={item.itemId} className="menu-list-item" style={{ opacity: soldOut ? 0.6 : 1 }}>
                        <div className="food-thumb">{EMOJIS[item.category] || '🍽️'}</div>
                        <div style={{ flex: 1 }}>
                          <div style={{ fontWeight: 700, fontSize: '0.84rem' }}>{isNonVeg(item.itemName) ? '🔴' : '🟢'} {item.itemName}</div>
                          <div style={{ fontSize: '0.72rem', color: '#64706b' }}>{item.outletName} • ₹{item.price}</div>
                        </div>
                        {qty === 0 ? (
                          <button className="btn-forest-sm" disabled={soldOut} onClick={() => updateQty(item, 1)}>{soldOut ? 'Sold Out' : 'Add'}</button>
                        ) : (
                          <div className="qty-pill-forest">
                            <button onClick={() => updateQty(item, -1)}>-</button><span>{qty}</span><button onClick={() => updateQty(item, 1)}>+</button>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}

              {screen === 'cart' && (
                <div>
                  {summary.groups.map((g) => (
                    <div key={g.outletId} className="cream-card" style={{ marginBottom: '10px' }}>
                      <strong>{g.outletName} ({g.prof.upiId})</strong>
                      {g.items.map((it) => (
                        <div key={it.itemId} style={{ display: 'flex', justifyContent: 'space-between', marginTop: '6px', fontSize: '0.82rem' }}>
                          <span>{it.itemName} × {it.qty}</span><strong>₹{it.price * it.qty}</strong>
                        </div>
                      ))}
                    </div>
                  ))}
                  {summary.count > 0 && <button className="btn-forest" onClick={() => setScreen('checkout')}>Checkout (₹{summary.total})</button>}
                </div>
              )}

              {screen === 'checkout' && (
                <div className="cream-card">
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px' }}>
                    <span style={{ fontWeight: 700, fontSize: '0.8rem' }}><Users size={14} /> Split Bill with Friends</span>
                    <div style={{ display: 'flex', gap: '4px' }}>
                      {[1, 2, 3, 4].map((n) => <button key={n} className={`cat-chip ${friends === n ? 'active' : ''}`} onClick={() => setFriends(n)}>{n === 1 ? 'Solo' : `${n}x`}</button>)}
                    </div>
                  </div>
                  <div style={{ fontSize: '0.84rem', marginBottom: '10px' }}>
                    Payee: <strong>{activePayee.merchantName}</strong><br />
                    Amount Per Person: <strong>₹{summary.perPerson}</strong>
                  </div>
                  <button className="btn-forest" onClick={() => setShowGateway(true)}>Open Razorpay Split QR</button>
                </div>
              )}

              {screen === 'tracking' && latestOrder && (
                <div className="cream-card">
                  <CheckCircle2 size={32} color="#1b4d3e" />
                  <h3>Order {latestOrder.masterOrderId} Confirmed!</h3>
                  {latestOrder.subOrders.map((s) => (
                    <div key={s.subOrderId} style={{ marginTop: '10px', paddingTop: '8px', borderTop: '1px solid #e4dfd3' }}>
                      <strong>{s.outletName}</strong> — <span className={`pill-status pill-${s.status}`}>{s.status}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="phone-bottom-nav">
              <button className="bottom-nav-item" onClick={() => setScreen('home')}><Home size={17} />Menu</button>
              <button className="bottom-nav-item" onClick={() => setScreen('cart')}><ShoppingCart size={17} />Cart ({summary.count})</button>
              <button className="bottom-nav-item" onClick={() => setScreen('tracking')}><Receipt size={17} />Orders</button>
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
            <button className="btn-forest" type="submit" style={{ marginTop: '12px' }}>Login</button>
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
                <button className={`sidebar-link ${mgrTab === 'inventory' ? 'active' : ''}`} onClick={() => setMgrTab('inventory')}>Inventory & Availability</button>
              </div>
            </div>
            <button className="sidebar-link" onClick={() => setUser(null)}><LogOut size={16} /> Logout</button>
          </aside>

          <main className="dashboard-main">
            <div className="dash-header">
              <h2>{user.outletName} — Kitchen & Stock Control</h2>
              <button className="btn-forest-sm" onClick={fetchAll}><RefreshCw size={13} /> Refresh</button>
            </div>

            {mgrTab === 'orders' ? (
              <div className="cream-card">
                <table className="clean-table">
                  <thead><tr><th>Order</th><th>Table</th><th>Items</th><th>Status</th><th>Action</th></tr></thead>
                  <tbody>
                    {orders.flatMap((o) => o.subOrders.filter((s) => s.outletId === user.outletId).map((s) => ({ ...s, masterOrderId: o.masterOrderId, tableId: o.tableId }))).map((s) => (
                      <tr key={s.subOrderId}>
                        <td><strong>{s.masterOrderId}</strong></td><td>#{s.tableId}</td>
                        <td>{s.items.map((i) => `${i.quantity}× ${i.itemName}`).join(', ')}</td>
                        <td><span className={`pill-status pill-${s.status}`}>{s.status}</span></td>
                        <td style={{ display: 'flex', gap: '4px' }}>
                          {['PREPARING', 'READY_TO_COLLECT', 'COMPLETED'].map((st) => (
                            <button key={st} className="btn-forest-sm" onClick={() => handleStatusChange(s.subOrderId, st)}>{st}</button>
                          ))}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <div className="cream-card">
                <table className="clean-table">
                  <thead><tr><th>Item</th><th>Stock</th><th>Status</th><th>Set Availability</th></tr></thead>
                  <tbody>
                    {menuItems.filter((m) => m.outletId === user.outletId).map((m) => (
                      <tr key={m.itemId}>
                        <td><strong>{m.itemName}</strong></td><td>{m.stockQty}</td>
                        <td>{m.stockQty <= 0 ? 'Unavailable' : m.stockQty <= 5 ? 'Low Stock' : 'In Stock'}</td>
                        <td style={{ display: 'flex', gap: '6px' }}>
                          <button className="btn-forest-sm" onClick={() => handleStockChange(m.itemId, 20)}>In Stock</button>
                          <button className="btn-forest-sm" style={{ background: '#d97706' }} onClick={() => handleStockChange(m.itemId, 3)}>Low Stock</button>
                          <button className="btn-forest-sm" style={{ background: '#dc2626' }} onClick={() => handleStockChange(m.itemId, 0)}>Unavailable</button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </main>
        </div>
      )}

      {/* 4. SUPER ADMIN DESKTOP PANEL */}
      {portal === 'ADMIN' && user?.role === 'ADMIN' && (
        <div className="dashboard-layout">
          <aside className="forest-sidebar">
            <div className="sidebar-brand"><h3>Super Admin</h3><span>Desktop Console</span></div>
            <button className="sidebar-link" onClick={() => setUser(null)}><LogOut size={16} /> Logout</button>
          </aside>

          <main className="dashboard-main">
            <h2>Razorpay Split Settlement Ledger & Counter Payees</h2>
            <div className="cream-card" style={{ margin: '16px 0' }}>
              <table className="clean-table">
                <thead><tr><th>Outlet</th><th>Payee Name</th><th>Counter UPI ID</th><th>Settled (₹)</th></tr></thead>
                <tbody>
                  {outlets.map((o) => {
                    const p = profiles.find((pr) => pr.outletId === o.outletId) || profiles[0];
                    const rev = orders.flatMap((ord) => ord.subOrders.filter((s) => s.outletId === o.outletId)).reduce((a, b) => a + Number(b.outletSubtotal || 0), 0);
                    return <tr key={o.outletId}><td><strong>{o.name}</strong></td><td>{p.merchantName}</td><td>{p.upiId}</td><td><strong>₹{rev}</strong></td></tr>;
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
          </main>
        </div>
      )}
    </div>
  );
}