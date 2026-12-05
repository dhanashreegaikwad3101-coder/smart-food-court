import { useEffect, useState, useMemo } from 'react';
import {
  Utensils,
  Home,
  Search,
  ShoppingCart,
  Receipt,
  User,
  QrCode,
  ArrowLeft,
  CheckCircle2,
  Clock,
  Download,
  LayoutDashboard,
  ClipboardList,
  Package,
  BarChart3,
  Store,
  CreditCard,
  Settings,
  LogOut,
  Upload,
  RefreshCw,
} from 'lucide-react';

const API_BASE = 'http://localhost:8080/SmartFoodCourtAPI/api';

const FOOD_EMOJIS = {
  Burgers: '🍔',
  'French Fries': '🍟',
  Pizzas: '🍕',
  'Garlic Breads': '🥖',
  Tacos: '🌮',
  Chinese: '🍜',
  'Ice Cream': '🍨',
  Desserts: '🧇',
  Rolls: '🌯',
  Beverages: '🥤',
};

const isNonVegItem = (name) => /chicken|mutton|egg|pepperoni/i.test(name);

export default function App() {
  // Active Portal Mode: 'CUSTOMER' | 'OUTLET_MANAGER' | 'ADMIN'
  const [portalView, setPortalView] = useState('CUSTOMER');
  const [currentUser, setCurrentUser] = useState(() => {
    const saved = localStorage.getItem('sfc_user');
    return saved ? JSON.parse(saved) : null;
  });

  // Login Form State (for Outlet Manager, Super Admin, or Customer Profile)
  const [authMode, setAuthMode] = useState('LOGIN');
  const [authForm, setAuthForm] = useState({ fullName: '', email: '', password: '' });
  const [authError, setAuthError] = useState('');
  const [authLoading, setAuthLoading] = useState(false);

  // Customer Mobile Screen Flow: 'welcome' | 'home' | 'cart' | 'checkout' | 'tracking' | 'receipt' | 'profile'
  const [customerScreen, setCustomerScreen] = useState('welcome');
  const [tableId, setTableId] = useState(12);
  const [selectedOutletId, setSelectedOutletId] = useState(null);
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [dietFilter, setDietFilter] = useState('ALL'); // 'ALL' | 'VEG' | 'NON_VEG'
  const [searchQuery, setSearchQuery] = useState('');
  const [cart, setCart] = useState({});
  const [paymentMethod, setPaymentMethod] = useState('UPI');
  const [payerUpiRef, setPayerUpiRef] = useState('');
  const [latestOrder, setLatestOrder] = useState(null);

  // Manager & Admin Sub-Tabs
  const [managerTab, setManagerTab] = useState('dashboard'); // 'dashboard' | 'orders' | 'inventory' | 'sales'
  const [adminTab, setAdminTab] = useState('overview'); // 'overview' | 'outlets' | 'transactions' | 'settings'
  const [orderStatusFilter, setOrderStatusFilter] = useState('ALL');

  // Backend Data
  const [outlets, setOutlets] = useState([]);
  const [menuItems, setMenuItems] = useState([]);
  const [orders, setOrders] = useState([]);
  const [paymentSettings, setPaymentSettings] = useState({
    merchantName: 'Smart Food Court Central',
    upiId: 'smartfoodcourt@okicici',
    bankName: 'ICICI Bank',
    accountNumber: '123456789012',
    ifscCode: 'ICIC0001234',
    qrImageUrl: '',
  });

  const [submitting, setSubmitting] = useState(false);
  const [toastMsg, setToastMsg] = useState('');

  const fetchAllData = async () => {
    try {
      const [outletsRes, menuRes, ordersRes, payRes] = await Promise.all([
        fetch(`${API_BASE}/outlets`),
        fetch(`${API_BASE}/menu`),
        fetch(`${API_BASE}/orders`),
        fetch(`${API_BASE}/payment-settings`),
      ]);
      if (outletsRes.ok) setOutlets(await outletsRes.json());
      if (menuRes.ok) setMenuItems(await menuRes.json());
      if (ordersRes.ok) {
        const ordList = await ordersRes.json();
        setOrders(ordList);
        if (ordList.length > 0 && !latestOrder) {
          setLatestOrder(ordList[0]);
        }
      }
      if (payRes.ok) setPaymentSettings(await payRes.json());
    } catch (err) {
      console.error('Backend sync error:', err);
    }
  };

  useEffect(() => {
    fetchAllData();
    const timer = setInterval(fetchAllData, 5000);
    return () => clearInterval(timer);
  }, []);

  // Switch Top Portal Pills cleanly
  const switchPortal = (targetPortal) => {
    setPortalView(targetPortal);
    setAuthError('');
    if (targetPortal === 'OUTLET_MANAGER') {
      setAuthForm({ fullName: '', email: 'burger@smartfoodcourt.com', password: 'outlet123' });
    } else if (targetPortal === 'ADMIN') {
      setAuthForm({ fullName: '', email: 'admin@smartfoodcourt.com', password: 'admin123' });
    } else {
      setAuthForm({ fullName: '', email: 'user@smartfoodcourt.com', password: 'user123' });
    }
  };

  const handleLoginSubmit = async (e) => {
    e.preventDefault();
    setAuthError('');
    setAuthLoading(true);
    try {
      const res = await fetch(`${API_BASE}/auth`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: authMode,
          fullName: authForm.fullName,
          email: authForm.email,
          password: authForm.password,
        }),
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.error || 'Invalid credentials');
      }
      localStorage.setItem('sfc_user', JSON.stringify(data.user));
      setCurrentUser(data.user);
      if (data.user.role === 'OUTLET_MANAGER') setPortalView('OUTLET_MANAGER');
      else if (data.user.role === 'ADMIN') setPortalView('ADMIN');
    } catch (err) {
      setAuthError(err.message);
    } finally {
      setAuthLoading(false);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('sfc_user');
    setCurrentUser(null);
  };

  // Dynamic Categories strictly scoped to the selected outlet
  const categories = useMemo(() => {
    const baseItems = selectedOutletId
      ? menuItems.filter((m) => m.outletId === selectedOutletId)
      : menuItems;
    const cats = new Set(['All', 'Bestseller']);
    baseItems.forEach((m) => cats.add(m.category));
    return Array.from(cats);
  }, [menuItems, selectedOutletId]);

  const filteredMenu = useMemo(() => {
    return menuItems.filter((item) => {
      if (selectedOutletId && item.outletId !== selectedOutletId) return false;
      if (dietFilter === 'VEG' && isNonVegItem(item.itemName)) return false;
      if (dietFilter === 'NON_VEG' && !isNonVegItem(item.itemName)) return false;
      if (selectedCategory === 'Bestseller' && item.totalOrdered < 75) return false;
      if (
        selectedCategory !== 'All' &&
        selectedCategory !== 'Bestseller' &&
        item.category !== selectedCategory
      ) {
        return false;
      }
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        return (
          item.itemName.toLowerCase().includes(q) ||
          item.outletName.toLowerCase().includes(q) ||
          item.category.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [menuItems, selectedOutletId, selectedCategory, dietFilter, searchQuery]);

  const updateCartQty = (item, delta) => {
    setCart((prev) => {
      const curr = prev[item.itemId] || 0;
      const next = curr + delta;
      if (next <= 0) {
        const copy = { ...prev };
        delete copy[item.itemId];
        return copy;
      }
      if (next > item.stockQty) return prev;
      return { ...prev, [item.itemId]: next };
    });
  };

  const cartSummary = useMemo(() => {
    const grouped = {};
    let subtotal = 0;
    let count = 0;
    Object.entries(cart).forEach(([idStr, qty]) => {
      const item = menuItems.find((m) => m.itemId === Number(idStr));
      if (!item) return;
      const lineTotal = item.price * qty;
      subtotal += lineTotal;
      count += qty;
      if (!grouped[item.outletName]) grouped[item.outletName] = [];
      grouped[item.outletName].push({ ...item, qty, lineTotal });
    });
    const platformFee = count > 0 ? 10 : 0;
    return {
      grouped,
      subtotal,
      platformFee,
      totalPayable: subtotal + platformFee,
      count,
    };
  }, [cart, menuItems]);

  // Dynamic UPI QR Code (Uses Admin's uploaded QR scanner image or generates live UPI QR for exact payable amount)
  const activeQrSrc = useMemo(() => {
    if (paymentSettings.qrImageUrl && paymentSettings.qrImageUrl.trim().length > 10) {
      return paymentSettings.qrImageUrl.trim();
    }
    const upiLink = `upi://pay?pa=${encodeURIComponent(
      paymentSettings.upiId || 'smartfoodcourt@okicici'
    )}&pn=${encodeURIComponent(
      paymentSettings.merchantName || 'Smart Food Court'
    )}&am=${cartSummary.totalPayable.toFixed(2)}&cu=INR`;
    return `https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=${encodeURIComponent(
      upiLink
    )}`;
  }, [paymentSettings, cartSummary.totalPayable]);

  const handlePayNow = async () => {
    if (cartSummary.count === 0) return;
    setSubmitting(true);
    const mappedMethod = paymentMethod === 'BANK_TRANSFER' ? 'NET_BANKING' : paymentMethod;
    try {
      const res = await fetch(`${API_BASE}/orders`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          tableId,
          paymentMethod: mappedMethod,
          items: Object.entries(cart).map(([itemId, quantity]) => ({
            itemId: Number(itemId),
            quantity,
          })),
        }),
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.error || 'Payment failed');
      }
      setCart({});
      await fetchAllData();
      const ordRes = await fetch(`${API_BASE}/orders?masterOrderId=${data.masterOrderId}`);
      if (ordRes.ok) {
        const list = await ordRes.json();
        if (list.length > 0) setLatestOrder(list[0]);
      }
      setCustomerScreen('tracking');
    } catch (err) {
      alert(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const handleSubOrderStatusUpdate = async (subOrderId, status) => {
    await fetch(`${API_BASE}/orders`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ subOrderId, status }),
    });
    fetchAllData();
  };

  const handleSavePaymentSettings = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const res = await fetch(`${API_BASE}/payment-settings`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(paymentSettings),
      });
      const data = await res.json();
      if (data.success) {
        setToastMsg('UPI ID, Scanner & Bank Account saved successfully!');
        setTimeout(() => setToastMsg(''), 3500);
      }
    } finally {
      setSubmitting(false);
    }
  };

  const handleQrUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () =>
      setPaymentSettings((prev) => ({ ...prev, qrImageUrl: String(reader.result) }));
    reader.readAsDataURL(file);
  };

  // ==================== SHARED TOP PORTAL SWITCHER ====================
  const renderTopBar = () => (
    <div className="portal-switcher-bar">
      <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontWeight: 700 }}>
        <Utensils size={16} />
        <span>SMART FOOD COURT</span>
      </div>
      <div className="portal-pills">
        <button
          className={`portal-pill ${portalView === 'CUSTOMER' ? 'active' : ''}`}
          onClick={() => switchPortal('CUSTOMER')}
        >
          1. Customer Portal
        </button>
        <button
          className={`portal-pill ${portalView === 'OUTLET_MANAGER' ? 'active' : ''}`}
          onClick={() => switchPortal('OUTLET_MANAGER')}
        >
          2. Outlet Manager Panel
        </button>
        <button
          className={`portal-pill ${portalView === 'ADMIN' ? 'active' : ''}`}
          onClick={() => switchPortal('ADMIN')}
        >
          3. Food Court Super Admin
        </button>
      </div>
    </div>
  );

  // ==================== 1. CUSTOMER PORTAL (7-SCREEN MOBILE FLOW) ====================
  if (portalView === 'CUSTOMER') {
    const activeOutletObj = outlets.find((o) => o.outletId === selectedOutletId);

    return (
      <div>
        {renderTopBar()}
        <div className="customer-stage">
          <div className="phone-shell">
            <div className="phone-notch" />

            {/* Top Bar */}
            {customerScreen !== 'welcome' && (
              <div className="phone-topbar">
                <button
                  className="icon-circle-btn"
                  onClick={() => {
                    if (customerScreen === 'checkout') setCustomerScreen('cart');
                    else if (customerScreen === 'receipt') setCustomerScreen('tracking');
                    else if (selectedOutletId) {
                      setSelectedOutletId(null);
                      setSelectedCategory('All');
                    } else setCustomerScreen('welcome');
                  }}
                >
                  <ArrowLeft size={16} />
                </button>

                <div>
                  <h2>
                    {customerScreen === 'home'
                      ? activeOutletObj
                        ? activeOutletObj.name
                        : 'Food Court'
                      : customerScreen === 'cart'
                      ? `My Cart (${cartSummary.count} Items)`
                      : customerScreen === 'checkout'
                      ? 'Checkout'
                      : customerScreen === 'tracking'
                      ? 'Order Tracking'
                      : customerScreen === 'receipt'
                      ? 'Digital Receipt'
                      : 'Customer Account'}
                  </h2>
                  {customerScreen === 'home' && (
                    <span
                      style={{
                        display: 'block',
                        textAlign: 'center',
                        fontSize: '0.72rem',
                        color: 'var(--text-muted)',
                      }}
                    >
                      Table {tableId}
                    </span>
                  )}
                </div>

                <button
                  className="icon-circle-btn"
                  onClick={() => setCustomerScreen('cart')}
                  title="Cart"
                >
                  <ShoppingCart size={15} />
                </button>
              </div>
            )}

            {/* Screen Body */}
            <div className="phone-body">
              {/* SCREEN 1: QR SCAN / WELCOME */}
              {customerScreen === 'welcome' && (
                <div className="welcome-screen">
                  <div className="brand-crest">
                    <Utensils size={26} color="#1b4d3e" />
                    <span>FOOD COURT</span>
                  </div>

                  <div>
                    <h1 style={{ fontSize: '1.55rem', fontWeight: 800, color: '#1c2522' }}>
                      Welcome to
                      <br />
                      Food Court
                    </h1>
                    <p style={{ fontSize: '0.82rem', color: '#64706b', marginTop: '6px' }}>
                      Scan the QR Code on your table to continue
                    </p>

                    <div className="table-badge-circle">
                      <span>Table</span>
                      <strong>{tableId}</strong>
                    </div>

                    <div style={{ marginBottom: '8px' }}>
                      <label style={{ fontSize: '0.74rem', color: '#64706b', fontWeight: 600 }}>
                        Switch Table QR:{' '}
                      </label>
                      <select
                        value={tableId}
                        onChange={(e) => setTableId(Number(e.target.value))}
                        style={{
                          padding: '4px 8px',
                          borderRadius: '8px',
                          border: '1px solid #e4dfd3',
                          background: '#fff',
                          fontWeight: 700,
                        }}
                      >
                        {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12].map((n) => (
                          <option key={n} value={n}>
                            Table {n}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div className="qr-stand-card">
                      <QrCode size={115} color="#1b4d3e" strokeWidth={1.6} />
                    </div>
                  </div>

                  <button className="btn-forest" onClick={() => setCustomerScreen('home')}>
                    Let's Order
                  </button>
                </div>
              )}

              {/* SCREEN 2 & 3: OUTLETS, CATEGORIES & MENU */}
              {customerScreen === 'home' && (
                <div>
                  {!selectedOutletId ? (
                    <>
                      <div className="promo-banner">
                        <p>Order from multiple outlets in one cart</p>
                        <span style={{ fontSize: '2rem' }}>🍱</span>
                      </div>

                      <div
                        style={{
                          display: 'flex',
                          justifyContent: 'space-between',
                          alignItems: 'center',
                        }}
                      >
                        <strong style={{ fontSize: '0.88rem' }}>Our Outlets</strong>
                        <span style={{ fontSize: '0.72rem', color: '#64706b' }}>
                          Tap a counter to view menu
                        </span>
                      </div>

                      <div
                        className="outlets-strip"
                        style={{ gridTemplateColumns: 'repeat(3, 1fr)' }}
                      >
                        {outlets.map((o) => (
                          <div
                            key={o.outletId}
                            className={`outlet-mini-card ${
                              selectedOutletId === o.outletId ? 'active' : ''
                            }`}
                            onClick={() => {
                              setSelectedOutletId(o.outletId);
                              setSelectedCategory('All');
                            }}
                          >
                            <div className="outlet-avatar">
                              {o.name
                                .split(' ')
                                .map((w) => w[0])
                                .join('')
                                .slice(0, 2)}
                            </div>
                            <span className="outlet-mini-name">{o.name}</span>
                            <span className="outlet-mini-rating">★ {o.rating}</span>
                          </div>
                        ))}
                      </div>
                    </>
                  ) : (
                    <div
                      style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        background: '#e6f0ec',
                        padding: '8px 12px',
                        borderRadius: '10px',
                        marginBottom: '12px',
                        fontSize: '0.78rem',
                      }}
                    >
                      <span>
                        Showing <strong>{activeOutletObj?.name}</strong> menu only
                      </span>
                      <button
                        type="button"
                        onClick={() => {
                          setSelectedOutletId(null);
                          setSelectedCategory('All');
                        }}
                        style={{
                          background: '#1b4d3e',
                          color: '#fff',
                          border: 'none',
                          padding: '4px 9px',
                          borderRadius: '6px',
                          fontSize: '0.72rem',
                          fontWeight: 700,
                          cursor: 'pointer',
                        }}
                      >
                        All Outlets
                      </button>
                    </div>
                  )}

                  {/* Search Input */}
                  <div style={{ position: 'relative', marginBottom: '10px' }}>
                    <Search
                      size={15}
                      style={{
                        position: 'absolute',
                        left: '11px',
                        top: '50%',
                        transform: 'translateY(-50%)',
                        color: '#64706b',
                      }}
                    />
                    <input
                      type="text"
                      placeholder="Search burgers, pizza, tacos, rolls, momos..."
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      style={{
                        width: '100%',
                        padding: '8px 12px 8px 32px',
                        borderRadius: '10px',
                        border: '1px solid #e4dfd3',
                        background: '#fff',
                        fontSize: '0.82rem',
                      }}
                    />
                  </div>

                  {/* Veg / Non-Veg Toggle Filter */}
                  <div style={{ display: 'flex', gap: '6px', marginBottom: '10px' }}>
                    {[
                      { id: 'ALL', label: 'All Items' },
                      { id: 'VEG', label: '🟢 Pure Veg' },
                      { id: 'NON_VEG', label: '🔴 Non-Veg' },
                    ].map((d) => (
                      <button
                        key={d.id}
                        type="button"
                        className={`cat-chip ${dietFilter === d.id ? 'active' : ''}`}
                        onClick={() => setDietFilter(d.id)}
                      >
                        {d.label}
                      </button>
                    ))}
                  </div>

                  {/* Category Chips (Strictly scoped to selected outlet) */}
                  <div className="category-chips">
                    {categories.map((cat) => (
                      <button
                        key={cat}
                        className={`cat-chip ${selectedCategory === cat ? 'active' : ''}`}
                        onClick={() => setSelectedCategory(cat)}
                      >
                        {cat}
                      </button>
                    ))}
                  </div>

                  {/* Food Items */}
                  {filteredMenu.length === 0 ? (
                    <div
                      style={{
                        textAlign: 'center',
                        padding: '28px 12px',
                        color: '#64706b',
                        fontSize: '0.82rem',
                      }}
                    >
                      No dishes match this filter.
                    </div>
                  ) : (
                    filteredMenu.map((item) => {
                      const qty = cart[item.itemId] || 0;
                      const isBest = item.totalOrdered >= 95;
                      const nonVeg = isNonVegItem(item.itemName);
                      return (
                        <div key={item.itemId} className="menu-list-item">
                          <div className="food-thumb">
                            {FOOD_EMOJIS[item.category] || '🍽️'}
                          </div>
                          <div style={{ flex: 1 }}>
                            <div
                              style={{
                                fontWeight: 700,
                                fontSize: '0.86rem',
                                display: 'flex',
                                alignItems: 'center',
                                gap: '6px',
                              }}
                            >
                              <span
                                style={{
                                  width: '12px',
                                  height: '12px',
                                  border: `1.5px solid ${nonVeg ? '#dc2626' : '#16a34a'}`,
                                  display: 'inline-flex',
                                  alignItems: 'center',
                                  justifyContent: 'center',
                                  borderRadius: '2px',
                                  flexShrink: 0,
                                }}
                              >
                                <span
                                  style={{
                                    width: '6px',
                                    height: '6px',
                                    borderRadius: '50%',
                                    background: nonVeg ? '#dc2626' : '#16a34a',
                                  }}
                                />
                              </span>
                              <span>{item.itemName}</span>
                            </div>
                            <div style={{ fontSize: '0.72rem', color: '#64706b' }}>
                              {item.outletName} • {item.category}
                            </div>
                            <div
                              style={{
                                display: 'flex',
                                alignItems: 'center',
                                gap: '6px',
                                marginTop: '4px',
                                flexWrap: 'wrap',
                              }}
                            >
                              <strong style={{ fontSize: '0.86rem', color: '#1b4d3e' }}>
                                ₹{Number(item.price).toFixed(0)}
                              </strong>
                              {isBest && <span className="bestseller-tag">BESTSELLER</span>}
                              {item.isLowStock && !item.isOutOfStock && (
                                <span className="lowstock-tag">Only {item.stockQty} left</span>
                              )}
                            </div>
                          </div>

                          {qty === 0 ? (
                            <button
                              className="btn-forest-sm"
                              disabled={item.isOutOfStock}
                              onClick={() => updateCartQty(item, 1)}
                            >
                              {item.isOutOfStock ? 'Sold Out' : 'Add'}
                            </button>
                          ) : (
                            <div className="qty-pill-forest">
                              <button onClick={() => updateCartQty(item, -1)}>-</button>
                              <span>{qty}</span>
                              <button
                                disabled={qty >= item.stockQty}
                                onClick={() => updateCartQty(item, 1)}
                              >
                                +
                              </button>
                            </div>
                          )}
                        </div>
                      );
                    })
                  )}
                </div>
              )}

              {/* SCREEN 4: MULTI-OUTLET CART */}
              {customerScreen === 'cart' && (
                <div>
                  {cartSummary.count === 0 ? (
                    <div style={{ textAlign: 'center', padding: '60px 16px', color: '#64706b' }}>
                      <p style={{ fontWeight: 700, marginBottom: '8px' }}>Your Cart is Empty</p>
                      <button
                        className="btn-forest"
                        style={{ marginTop: '12px' }}
                        onClick={() => setCustomerScreen('home')}
                      >
                        Browse Food Court Menu
                      </button>
                    </div>
                  ) : (
                    <>
                      {Object.entries(cartSummary.grouped).map(([outletName, items]) => (
                        <div key={outletName} style={{ marginBottom: '16px' }}>
                          <div
                            style={{
                              fontWeight: 800,
                              fontSize: '0.88rem',
                              color: '#1b4d3e',
                              marginBottom: '8px',
                            }}
                          >
                            {outletName}
                          </div>
                          {items.map((it) => (
                            <div key={it.itemId} className="menu-list-item">
                              <div className="food-thumb" style={{ width: '44px', height: '44px' }}>
                                {FOOD_EMOJIS[it.category] || '🍽️'}
                              </div>
                              <div style={{ flex: 1 }}>
                                <div style={{ fontWeight: 700, fontSize: '0.84rem' }}>
                                  {it.itemName} × {it.qty}
                                </div>
                                <div style={{ fontSize: '0.75rem', color: '#64706b' }}>
                                  ₹{it.price} each
                                </div>
                              </div>
                              <div style={{ textAlign: 'right' }}>
                                <div style={{ fontWeight: 800, fontSize: '0.86rem' }}>
                                  ₹{it.lineTotal.toFixed(0)}
                                </div>
                                <div className="qty-pill-forest" style={{ marginTop: '4px' }}>
                                  <button onClick={() => updateCartQty(it, -1)}>-</button>
                                  <span>{it.qty}</span>
                                  <button onClick={() => updateCartQty(it, 1)}>+</button>
                                </div>
                              </div>
                            </div>
                          ))}
                        </div>
                      ))}

                      <div className="cream-card" style={{ marginTop: '14px' }}>
                        <div
                          style={{
                            display: 'flex',
                            justifyContent: 'space-between',
                            fontWeight: 800,
                            fontSize: '1rem',
                            marginBottom: '12px',
                          }}
                        >
                          <span>Total Amount</span>
                          <span>₹{cartSummary.subtotal.toFixed(0)}</span>
                        </div>
                        <button
                          className="btn-forest"
                          onClick={() => setCustomerScreen('checkout')}
                        >
                          Proceed to Pay
                        </button>
                      </div>
                    </>
                  )}
                </div>
              )}

              {/* SCREEN 5: ONLINE PAYMENT (WITH CUSTOM UPI QR SCANNER & BANK ACCOUNT) */}
              {customerScreen === 'checkout' && (
                <div>
                  <div className="cream-card" style={{ marginBottom: '14px' }}>
                    <strong style={{ fontSize: '0.9rem' }}>Payment Method</strong>
                    <div
                      style={{
                        fontSize: '0.76rem',
                        color: '#1b4d3e',
                        fontWeight: 700,
                        margin: '4px 0 12px',
                      }}
                    >
                      Online Payment Only (No Cash on Delivery)
                    </div>

                    {[
                      { id: 'UPI', label: 'UPI (Google Pay / PhonePe / Paytm)' },
                      { id: 'BANK_TRANSFER', label: 'Net Banking / Direct Bank Account' },
                      { id: 'CARD', label: 'Credit / Debit Card' },
                    ].map((opt) => (
                      <label
                        key={opt.id}
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          gap: '10px',
                          padding: '10px',
                          borderRadius: '10px',
                          border:
                            paymentMethod === opt.id
                              ? '1.5px solid #1b4d3e'
                              : '1px solid #e4dfd3',
                          background: paymentMethod === opt.id ? '#e6f0ec' : '#fff',
                          marginBottom: '8px',
                          cursor: 'pointer',
                          fontSize: '0.82rem',
                          fontWeight: 700,
                        }}
                      >
                        <input
                          type="radio"
                          name="payMode"
                          checked={paymentMethod === opt.id}
                          onChange={() => setPaymentMethod(opt.id)}
                        />
                        {opt.label}
                      </label>
                    ))}

                    {/* UPI QR Scanner + Custom UPI ID Box */}
                    {paymentMethod === 'UPI' && (
                      <div
                        style={{
                          background: '#f6f4ee',
                          border: '1px dashed #1b4d3e',
                          borderRadius: '12px',
                          padding: '12px',
                          textAlign: 'center',
                          marginTop: '10px',
                        }}
                      >
                        <div style={{ fontSize: '0.75rem', fontWeight: 700, color: '#1b4d3e' }}>
                          Scan QR to Pay ₹{cartSummary.totalPayable.toFixed(0)}
                        </div>
                        <img
                          src={activeQrSrc}
                          alt="UPI QR Scanner"
                          style={{
                            width: '145px',
                            height: '145px',
                            objectFit: 'contain',
                            background: '#fff',
                            padding: '6px',
                            borderRadius: '10px',
                            margin: '8px auto',
                            display: 'block',
                            border: '1px solid #e4dfd3',
                          }}
                        />
                        <div style={{ fontSize: '0.78rem', fontWeight: 800 }}>
                          UPI ID: {paymentSettings.upiId}
                        </div>
                        <div style={{ fontSize: '0.72rem', color: '#64706b', marginBottom: '8px' }}>
                          Payee: {paymentSettings.merchantName}
                        </div>
                        <input
                          type="text"
                          placeholder="Enter your UPI ID or Ref No. (optional)"
                          value={payerUpiRef}
                          onChange={(e) => setPayerUpiRef(e.target.value)}
                          style={{
                            width: '100%',
                            padding: '7px 10px',
                            borderRadius: '8px',
                            border: '1px solid #e4dfd3',
                            fontSize: '0.78rem',
                          }}
                        />
                      </div>
                    )}

                    {/* Direct Bank Account Details Box */}
                    {paymentMethod === 'BANK_TRANSFER' && (
                      <div
                        style={{
                          background: '#f6f4ee',
                          border: '1px solid #e4dfd3',
                          borderRadius: '12px',
                          padding: '12px',
                          marginTop: '10px',
                          fontSize: '0.78rem',
                        }}
                      >
                        <div style={{ fontWeight: 800, color: '#1b4d3e', marginBottom: '6px' }}>
                          Transfer to Merchant Bank Account:
                        </div>
                        <div>
                          <strong>Account Name:</strong> {paymentSettings.merchantName}
                        </div>
                        <div>
                          <strong>Bank:</strong> {paymentSettings.bankName}
                        </div>
                        <div>
                          <strong>Account No:</strong> {paymentSettings.accountNumber}
                        </div>
                        <div>
                          <strong>IFSC Code:</strong> {paymentSettings.ifscCode}
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Order Summary */}
                  <div className="cream-card">
                    <strong style={{ fontSize: '0.9rem', display: 'block', marginBottom: '8px' }}>
                      Order Summary
                    </strong>
                    <div
                      style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        fontSize: '0.82rem',
                        color: '#64706b',
                        marginBottom: '6px',
                      }}
                    >
                      <span>Items ({cartSummary.count})</span>
                      <span>₹{cartSummary.subtotal.toFixed(0)}</span>
                    </div>
                    <div
                      style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        fontSize: '0.82rem',
                        color: '#64706b',
                        marginBottom: '10px',
                      }}
                    >
                      <span>Platform Fee</span>
                      <span>₹{cartSummary.platformFee.toFixed(0)}</span>
                    </div>
                    <div
                      style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        fontWeight: 800,
                        fontSize: '1rem',
                        borderTop: '1px solid #e4dfd3',
                        paddingTop: '10px',
                        marginBottom: '14px',
                      }}
                    >
                      <span>Total Payable</span>
                      <span>₹{cartSummary.totalPayable.toFixed(0)}</span>
                    </div>

                    <button
                      className="btn-forest"
                      disabled={submitting}
                      onClick={handlePayNow}
                    >
                      {submitting ? 'Confirming Payment...' : 'Pay Now'}
                    </button>
                  </div>
                </div>
              )}

              {/* SCREEN 6: LIVE ORDER TRACKING */}
              {customerScreen === 'tracking' && (
                <div>
                  {!latestOrder ? (
                    <div className="cream-card" style={{ textAlign: 'center', padding: '32px' }}>
                      <p style={{ color: '#64706b', fontSize: '0.85rem' }}>
                        No recent order to track yet.
                      </p>
                      <button
                        className="btn-forest"
                        style={{ marginTop: '12px' }}
                        onClick={() => setCustomerScreen('home')}
                      >
                        Order Food Now
                      </button>
                    </div>
                  ) : (
                    <div className="cream-card">
                      <div
                        style={{
                          display: 'flex',
                          justifyContent: 'space-between',
                          alignItems: 'center',
                          marginBottom: '14px',
                        }}
                      >
                        <div>
                          <strong style={{ fontSize: '0.92rem' }}>
                            Order ID: {latestOrder.masterOrderId}
                          </strong>
                          <span
                            style={{
                              display: 'block',
                              fontSize: '0.72rem',
                              color: '#64706b',
                            }}
                          >
                            Table {latestOrder.tableId} • {latestOrder.createdAt}
                          </span>
                        </div>
                        <button
                          className="btn-forest-sm"
                          onClick={() => setCustomerScreen('receipt')}
                        >
                          Receipt
                        </button>
                      </div>

                      {latestOrder.subOrders.map((sub) => {
                        const isTaken = true;
                        const isPrep =
                          sub.status === 'PREPARING' ||
                          sub.status === 'READY_TO_COLLECT' ||
                          sub.status === 'COMPLETED';
                        const isReady =
                          sub.status === 'READY_TO_COLLECT' || sub.status === 'COMPLETED';

                        return (
                          <div
                            key={sub.subOrderId}
                            style={{
                              borderTop: '1px solid #e4dfd3',
                              paddingTop: '12px',
                              marginTop: '12px',
                            }}
                          >
                            <div
                              style={{
                                fontWeight: 800,
                                fontSize: '0.84rem',
                                color: '#1b4d3e',
                                marginBottom: '10px',
                              }}
                            >
                              {sub.outletName} (Token #{sub.subOrderId})
                            </div>

                            <div className={`timeline-step ${isTaken ? 'done' : ''}`}>
                              <div className="step-dot">
                                <CheckCircle2 size={14} />
                              </div>
                              <div>
                                <strong style={{ fontSize: '0.82rem' }}>Order Taken</strong>
                                <p style={{ fontSize: '0.72rem', color: '#64706b' }}>
                                  Your order has been received
                                </p>
                              </div>
                            </div>

                            <div className={`timeline-step ${isPrep ? 'done' : ''}`}>
                              <div className="step-dot">
                                <Clock size={14} />
                              </div>
                              <div>
                                <strong style={{ fontSize: '0.82rem' }}>Preparing</strong>
                                <p style={{ fontSize: '0.72rem', color: '#64706b' }}>
                                  Your food is being prepared (~{sub.estReadyMins} mins)
                                </p>
                              </div>
                            </div>

                            <div className={`timeline-step ${isReady ? 'done' : ''}`}>
                              <div className="step-dot">
                                <CheckCircle2 size={14} />
                              </div>
                              <div>
                                <strong style={{ fontSize: '0.82rem' }}>
                                  Ready for Collection
                                </strong>
                                <p style={{ fontSize: '0.72rem', color: '#64706b' }}>
                                  Please collect your order from the counter
                                </p>
                              </div>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              )}

              {/* SCREEN 7: DIGITAL RECEIPT */}
              {customerScreen === 'receipt' && latestOrder && (
                <div className="cream-card" style={{ textAlign: 'center' }}>
                  <CheckCircle2 size={42} color="#1b4d3e" style={{ margin: '0 auto 6px' }} />
                  <h3 style={{ fontSize: '1.15rem', fontWeight: 800 }}>Thank You!</h3>
                  <p style={{ fontSize: '0.76rem', color: '#64706b', marginBottom: '12px' }}>
                    Your order has been placed.
                  </p>

                  <div
                    style={{
                      background: '#f6f4ee',
                      padding: '10px',
                      borderRadius: '10px',
                      marginBottom: '14px',
                    }}
                  >
                    <div style={{ fontSize: '0.72rem', color: '#64706b' }}>Order ID</div>
                    <strong style={{ fontSize: '0.96rem', color: '#1b4d3e' }}>
                      {latestOrder.masterOrderId}
                    </strong>
                    <div style={{ fontSize: '0.72rem', color: '#64706b' }}>
                      Table {latestOrder.tableId} • {latestOrder.createdAt}
                    </div>
                  </div>

                  <div style={{ textAlign: 'left', fontSize: '0.8rem' }}>
                    <strong style={{ display: 'block', marginBottom: '6px' }}>Bill Summary</strong>
                    {latestOrder.subOrders.flatMap((s) =>
                      s.items.map((it, idx) => (
                        <div
                          key={`${s.subOrderId}-${idx}`}
                          style={{
                            display: 'flex',
                            justifyContent: 'space-between',
                            padding: '4px 0',
                            borderBottom: '1px dashed #e4dfd3',
                          }}
                        >
                          <span>
                            {it.itemName} ({s.outletName}) × {it.quantity}
                          </span>
                          <strong>₹{(it.unitPrice * it.quantity).toFixed(0)}</strong>
                        </div>
                      ))
                    )}

                    <div
                      style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        fontWeight: 800,
                        fontSize: '0.95rem',
                        marginTop: '10px',
                      }}
                    >
                      <span>Total Paid</span>
                      <span>₹{Number(latestOrder.totalAmount).toFixed(0)}</span>
                    </div>
                    <div style={{ fontSize: '0.74rem', color: '#64706b', marginTop: '6px' }}>
                      Payment Mode: {latestOrder.paymentMethod} • Paid to {paymentSettings.upiId}
                    </div>
                  </div>

                  <button
                    className="btn-forest"
                    style={{ marginTop: '16px' }}
                    onClick={() => window.print()}
                  >
                    <Download size={16} /> Download Receipt
                  </button>
                </div>
              )}

              {/* CUSTOMER PROFILE / LOGIN TAB */}
              {customerScreen === 'profile' && (
                <div className="cream-card">
                  <h3 style={{ fontSize: '1rem', fontWeight: 800, marginBottom: '10px' }}>
                    Customer Profile
                  </h3>
                  {currentUser ? (
                    <div>
                      <p style={{ fontSize: '0.85rem' }}>
                        <strong>Name:</strong> {currentUser.fullName}
                      </p>
                      <p style={{ fontSize: '0.85rem', marginBottom: '14px' }}>
                        <strong>Email:</strong> {currentUser.email}
                      </p>
                      <button className="btn-forest" onClick={handleLogout}>
                        Sign Out
                      </button>
                    </div>
                  ) : (
                    <form onSubmit={handleLoginSubmit}>
                      {authError && (
                        <p style={{ color: '#e05a47', fontSize: '0.78rem', marginBottom: '8px' }}>
                          {authError}
                        </p>
                      )}
                      {authMode === 'REGISTER' && (
                        <input
                          className="staff-input"
                          placeholder="Full Name"
                          required
                          value={authForm.fullName}
                          onChange={(e) => setAuthForm({ ...authForm, fullName: e.target.value })}
                        />
                      )}
                      <input
                        className="staff-input"
                        type="email"
                        placeholder="user@smartfoodcourt.com"
                        required
                        value={authForm.email}
                        onChange={(e) => setAuthForm({ ...authForm, email: e.target.value })}
                      />
                      <input
                        className="staff-input"
                        type="password"
                        placeholder="Password (user123)"
                        required
                        style={{ marginBottom: '12px' }}
                        value={authForm.password}
                        onChange={(e) => setAuthForm({ ...authForm, password: e.target.value })}
                      />
                      <button className="btn-forest" type="submit">
                        {authMode === 'LOGIN' ? 'Login' : 'Register'}
                      </button>
                      <button
                        type="button"
                        onClick={() => setAuthMode(authMode === 'LOGIN' ? 'REGISTER' : 'LOGIN')}
                        style={{
                          background: 'none',
                          border: 'none',
                          color: '#1b4d3e',
                          fontWeight: 700,
                          fontSize: '0.78rem',
                          marginTop: '10px',
                          cursor: 'pointer',
                        }}
                      >
                        {authMode === 'LOGIN'
                          ? 'New user? Create account'
                          : 'Already registered? Login'}
                      </button>
                    </form>
                  )}
                </div>
              )}
            </div>

            {/* Bottom 5-Icon Phone Navigation */}
            <div className="phone-bottom-nav">
              <button
                className={`bottom-nav-item ${customerScreen === 'home' ? 'active' : ''}`}
                onClick={() => setCustomerScreen('home')}
              >
                <Home size={17} />
                Home
              </button>
              <button
                className="bottom-nav-item"
                onClick={() => setCustomerScreen('home')}
              >
                <Search size={17} />
                Search
              </button>
              <button
                className={`bottom-nav-item ${customerScreen === 'cart' ? 'active' : ''}`}
                onClick={() => setCustomerScreen('cart')}
              >
                <ShoppingCart size={17} />
                {cartSummary.count > 0 && (
                  <span className="nav-cart-dot">{cartSummary.count}</span>
                )}
                Cart
              </button>
              <button
                className={`bottom-nav-item ${customerScreen === 'tracking' ? 'active' : ''}`}
                onClick={() => setCustomerScreen('tracking')}
              >
                <Receipt size={17} />
                Orders
              </button>
              <button
                className={`bottom-nav-item ${customerScreen === 'profile' ? 'active' : ''}`}
                onClick={() => setCustomerScreen('profile')}
              >
                <User size={17} />
                Profile
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // ==================== STAFF LOGIN SCREEN (OUTLET MANAGER OR SUPER ADMIN) ====================
  const requiresManagerAuth =
    portalView === 'OUTLET_MANAGER' && (!currentUser || currentUser.role !== 'OUTLET_MANAGER');
  const requiresAdminAuth =
    portalView === 'ADMIN' && (!currentUser || currentUser.role !== 'ADMIN');

  if (requiresManagerAuth || requiresAdminAuth) {
    const isManager = portalView === 'OUTLET_MANAGER';
    return (
      <div>
        {renderTopBar()}
        <div className="staff-login-bg">
          <div className="staff-login-card">
            <div style={{ textAlign: 'center', marginBottom: '20px' }}>
              <Utensils size={28} color="#1b4d3e" style={{ margin: '0 auto 6px' }} />
              <div style={{ fontSize: '0.75rem', fontWeight: 800, color: '#1b4d3e' }}>
                FOOD COURT
              </div>
              <h2 style={{ fontSize: '1.3rem', fontWeight: 800, marginTop: '4px' }}>
                {isManager ? 'Outlet Manager Login' : 'Super Admin Login'}
              </h2>
            </div>

            {authError && (
              <div
                style={{
                  background: '#fee2e2',
                  color: '#991b1b',
                  padding: '8px 12px',
                  borderRadius: '8px',
                  fontSize: '0.8rem',
                  marginBottom: '12px',
                }}
              >
                {authError}
              </div>
            )}

            <form onSubmit={handleLoginSubmit}>
              <div style={{ marginBottom: '12px' }}>
                <label style={{ fontSize: '0.78rem', fontWeight: 700 }}>Email / Username</label>
                <input
                  className="staff-input"
                  type="email"
                  required
                  value={authForm.email}
                  onChange={(e) => setAuthForm({ ...authForm, email: e.target.value })}
                />
              </div>

              <div style={{ marginBottom: '14px' }}>
                <label style={{ fontSize: '0.78rem', fontWeight: 700 }}>Password</label>
                <input
                  className="staff-input"
                  type="password"
                  required
                  value={authForm.password}
                  onChange={(e) => setAuthForm({ ...authForm, password: e.target.value })}
                />
              </div>

              <button type="submit" className="btn-forest" disabled={authLoading}>
                {authLoading ? 'Signing in...' : 'Login'}
              </button>
            </form>

            <div
              style={{
                marginTop: '16px',
                padding: '10px',
                background: '#efeae0',
                borderRadius: '10px',
                fontSize: '0.75rem',
                color: '#4b5563',
              }}
            >
              {isManager ? (
                <>
                  <strong>Demo Outlet Logins (Password: outlet123):</strong>
                  <div style={{ marginTop: '4px' }}>
                    burger@smartfoodcourt.com • pizza@smartfoodcourt.com • asian@smartfoodcourt.com • roll@smartfoodcourt.com
                  </div>
                </>
              ) : (
                <>
                  <strong>Demo Super Admin Login:</strong>
                  <div style={{ marginTop: '4px' }}>admin@smartfoodcourt.com / admin123</div>
                </>
              )}
            </div>
          </div>
        </div>
      </div>
    );
  }

  // ==================== 2. OUTLET MANAGER PANEL (FOREST SIDEBAR + CREAM WORKSPACE) ====================
  if (portalView === 'OUTLET_MANAGER') {
    const myOutletId = currentUser.outletId || 1;
    const mySubOrders = orders.flatMap((ord) =>
      ord.subOrders
        .filter((s) => s.outletId === myOutletId)
        .map((s) => ({
          ...s,
          masterOrderId: ord.masterOrderId,
          tableId: ord.tableId,
          createdAt: ord.createdAt,
        }))
    );
    const myMenu = menuItems.filter((m) => m.outletId === myOutletId);
    const todayRev = mySubOrders.reduce((sum, s) => sum + Number(s.outletSubtotal || 0), 0);
    const completedCnt = mySubOrders.filter((s) => s.status === 'COMPLETED').length;
    const pendingCnt = mySubOrders.filter((s) => s.status !== 'COMPLETED').length;
    const totalStock = myMenu.reduce((sum, m) => sum + Number(m.stockQty || 0), 0);

    return (
      <div>
        {renderTopBar()}
        <div className="dashboard-layout">
          <aside className="forest-sidebar">
            <div>
              <div className="sidebar-brand">
                <h3>{currentUser.outletName || 'Outlet Counter'}</h3>
                <span>Outlet Manager Panel</span>
              </div>
              <div className="sidebar-menu">
                {[
                  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
                  { id: 'orders', label: 'Orders', icon: ClipboardList },
                  { id: 'inventory', label: 'Inventory', icon: Package },
                  { id: 'sales', label: 'Sales', icon: BarChart3 },
                ].map((item) => {
                  const Icon = item.icon;
                  return (
                    <button
                      key={item.id}
                      className={`sidebar-link ${managerTab === item.id ? 'active' : ''}`}
                      onClick={() => setManagerTab(item.id)}
                    >
                      <Icon size={17} /> {item.label}
                    </button>
                  );
                })}
              </div>
            </div>

            <button className="sidebar-link" onClick={handleLogout}>
              <LogOut size={17} /> Logout
            </button>
          </aside>

          <main className="dashboard-main">
            <div className="dash-header">
              <div>
                <h2 style={{ fontSize: '1.35rem', fontWeight: 800 }}>Welcome, Manager!</h2>
                <span style={{ fontSize: '0.8rem', color: '#64706b' }}>
                  {currentUser.outletName} • Live Kitchen & Stock Console
                </span>
              </div>
              <button className="btn-forest-sm" onClick={fetchAllData}>
                <RefreshCw size={13} style={{ marginRight: '5px' }} /> Refresh
              </button>
            </div>

            {/* KPI Strip */}
            <div className="kpi-grid-4">
              <div className="cream-card">
                <div className="kpi-title">Today's Revenue</div>
                <div className="kpi-num">₹{todayRev.toFixed(0)}</div>
                <div className="kpi-trend-up">+12.5% vs yesterday</div>
              </div>
              <div className="cream-card">
                <div className="kpi-title">Completed Orders</div>
                <div className="kpi-num">{completedCnt}</div>
                <div className="kpi-trend-up">+15.3%</div>
              </div>
              <div className="cream-card">
                <div className="kpi-title">Pending Orders</div>
                <div className="kpi-num">{pendingCnt}</div>
                <div className="kpi-trend-warn">Live queue</div>
              </div>
              <div className="cream-card">
                <div className="kpi-title">Remaining Stock</div>
                <div className="kpi-num">{totalStock} items</div>
                <div className="kpi-trend-up">View Inventory</div>
              </div>
            </div>

            {managerTab === 'dashboard' && (
              <div className="dash-two-col">
                <div className="cream-card">
                  <strong style={{ display: 'block', marginBottom: '12px' }}>
                    Today's Revenue Trend
                  </strong>
                  <svg viewBox="0 0 360 130" style={{ width: '100%', height: '150px' }}>
                    <polyline
                      fill="none"
                      stroke="#1b4d3e"
                      strokeWidth="3"
                      points="15,105 80,82 145,90 210,55 275,40 340,22"
                    />
                    {[
                      [15, 105],
                      [80, 82],
                      [145, 90],
                      [210, 55],
                      [275, 40],
                      [340, 22],
                    ].map(([x, y], i) => (
                      <circle key={i} cx={x} cy={y} r="4.5" fill="#1b4d3e" />
                    ))}
                  </svg>
                </div>

                <div className="cream-card">
                  <strong style={{ display: 'block', marginBottom: '12px' }}>
                    Top Selling Items
                  </strong>
                  {myMenu.slice(0, 4).map((m) => (
                    <div
                      key={m.itemId}
                      style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        padding: '8px 0',
                        borderBottom: '1px solid #e4dfd3',
                        fontSize: '0.84rem',
                      }}
                    >
                      <span>{m.itemName}</span>
                      <strong>{m.totalOrdered}</strong>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {(managerTab === 'dashboard' || managerTab === 'orders') && (
              <div className="cream-card" style={{ marginBottom: '20px' }}>
                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    marginBottom: '12px',
                  }}
                >
                  <strong>Incoming Orders</strong>
                  <select
                    value={orderStatusFilter}
                    onChange={(e) => setOrderStatusFilter(e.target.value)}
                    style={{
                      padding: '6px 10px',
                      borderRadius: '8px',
                      border: '1px solid #e4dfd3',
                    }}
                  >
                    <option value="ALL">All Status</option>
                    <option value="ORDER_TAKEN">Order Taken</option>
                    <option value="PREPARING">Preparing</option>
                    <option value="READY_TO_COLLECT">Ready</option>
                    <option value="COMPLETED">Completed</option>
                  </select>
                </div>

                <table className="clean-table">
                  <thead>
                    <tr>
                      <th>Order ID</th>
                      <th>Table</th>
                      <th>Items</th>
                      <th>Amount</th>
                      <th>Status</th>
                      <th>Update Action</th>
                    </tr>
                  </thead>
                  <tbody>
                    {mySubOrders
                      .filter((s) =>
                        orderStatusFilter === 'ALL' ? true : s.status === orderStatusFilter
                      )
                      .map((s) => (
                        <tr key={s.subOrderId}>
                          <td>
                            <strong>{s.masterOrderId}</strong>
                          </td>
                          <td>#{s.tableId}</td>
                          <td>
                            {s.items.map((i) => `${i.quantity}× ${i.itemName}`).join(', ')}
                          </td>
                          <td>₹{Number(s.outletSubtotal).toFixed(0)}</td>
                          <td>
                            <span className={`pill-status pill-${s.status}`}>
                              {s.status.replace(/_/g, ' ')}
                            </span>
                          </td>
                          <td>
                            <div style={{ display: 'flex', gap: '5px', flexWrap: 'wrap' }}>
                              {['PREPARING', 'READY_TO_COLLECT', 'COMPLETED'].map((st) => (
                                <button
                                  key={st}
                                  className="btn-forest-sm"
                                  style={{ fontSize: '0.7rem', padding: '4px 8px' }}
                                  disabled={s.status === st}
                                  onClick={() => handleSubOrderStatusUpdate(s.subOrderId, st)}
                                >
                                  {st === 'READY_TO_COLLECT' ? 'Ready' : st}
                                </button>
                              ))}
                            </div>
                          </td>
                        </tr>
                      ))}
                  </tbody>
                </table>
              </div>
            )}

            {(managerTab === 'inventory' || managerTab === 'sales') && (
              <div className="cream-card">
                <strong style={{ display: 'block', marginBottom: '12px' }}>
                  Inventory / Stock Overview ({currentUser.outletName})
                </strong>
                <table className="clean-table">
                  <thead>
                    <tr>
                      <th>Item</th>
                      <th>Category</th>
                      <th>Price</th>
                      <th>Stock Qty</th>
                      <th>Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {myMenu.map((m) => (
                      <tr key={m.itemId}>
                        <td>
                          <strong>{m.itemName}</strong>
                        </td>
                        <td>{m.category}</td>
                        <td>₹{m.price}</td>
                        <td>{m.stockQty}</td>
                        <td>
                          <span
                            className={`pill-status ${
                              m.isLowStock ? 'pill-PREPARING' : 'pill-READY_TO_COLLECT'
                            }`}
                          >
                            {m.isOutOfStock
                              ? 'Out of Stock'
                              : m.isLowStock
                              ? 'Low Stock'
                              : 'In Stock'}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </main>
        </div>
      </div>
    );
  }

  // ==================== 3. FOOD COURT SUPER ADMIN PANEL ====================
  const totalCourtRevenue = orders.reduce((s, o) => s + Number(o.totalAmount || 0), 0);
  const outletStats = outlets.map((o) => {
    const subs = orders.flatMap((ord) => ord.subOrders.filter((s) => s.outletId === o.outletId));
    const rev = subs.reduce((sum, s) => sum + Number(s.outletSubtotal || 0), 0);
    return { ...o, orderCount: subs.length, revenue: rev };
  });

  return (
    <div>
      {renderTopBar()}
      <div className="dashboard-layout">
        <aside className="forest-sidebar">
          <div>
            <div className="sidebar-brand">
              <h3>Food Court Admin</h3>
              <span>Super Admin Console</span>
            </div>
            <div className="sidebar-menu">
              {[
                { id: 'overview', label: 'Overview', icon: LayoutDashboard },
                { id: 'outlets', label: 'Outlets Breakdown', icon: Store },
                { id: 'transactions', label: 'Transactions', icon: CreditCard },
                { id: 'settings', label: 'UPI / QR & Bank Setup', icon: Settings },
              ].map((item) => {
                const Icon = item.icon;
                return (
                  <button
                    key={item.id}
                    className={`sidebar-link ${adminTab === item.id ? 'active' : ''}`}
                    onClick={() => setAdminTab(item.id)}
                  >
                    <Icon size={17} /> {item.label}
                  </button>
                );
              })}
            </div>
          </div>

          <button className="sidebar-link" onClick={handleLogout}>
            <LogOut size={17} /> Logout
          </button>
        </aside>

        <main className="dashboard-main">
          {toastMsg && (
            <div
              style={{
                background: '#dcfce7',
                color: '#14532d',
                padding: '10px 16px',
                borderRadius: '10px',
                marginBottom: '16px',
                fontWeight: 700,
              }}
            >
              {toastMsg}
            </div>
          )}

          <div className="dash-header">
            <div>
              <h2 style={{ fontSize: '1.35rem', fontWeight: 800 }}>Welcome, Super Admin!</h2>
              <span style={{ fontSize: '0.8rem', color: '#64706b' }}>
                Central Food Court Analytics, Outlets & Payment Receiver Setup
              </span>
            </div>
            <button className="btn-forest-sm" onClick={() => setAdminTab('settings')}>
              Configure UPI / Bank
            </button>
          </div>

          {/* 4 KPI Cards */}
          <div className="kpi-grid-4">
            <div className="cream-card">
              <div className="kpi-title">Total Revenue</div>
              <div className="kpi-num">₹{totalCourtRevenue.toFixed(0)}</div>
              <div className="kpi-trend-up">+14.6%</div>
            </div>
            <div className="cream-card">
              <div className="kpi-title">Total Orders</div>
              <div className="kpi-num">{orders.length}</div>
              <div className="kpi-trend-up">+18.7%</div>
            </div>
            <div className="cream-card">
              <div className="kpi-title">Active Outlets</div>
              <div className="kpi-num">{outlets.length}</div>
              <div className="kpi-trend-up">All Outlets Online</div>
            </div>
            <div className="cream-card">
              <div className="kpi-title">Receiving UPI ID</div>
              <div className="kpi-num" style={{ fontSize: '0.95rem', wordBreak: 'break-all' }}>
                {paymentSettings.upiId}
              </div>
              <div className="kpi-trend-up">{paymentSettings.bankName}</div>
            </div>
          </div>

          {(adminTab === 'overview' || adminTab === 'outlets') && (
            <div className="dash-two-col">
              <div className="cream-card">
                <strong style={{ display: 'block', marginBottom: '12px' }}>
                  Outlet-wise Order Breakdown
                </strong>
                <table className="clean-table">
                  <thead>
                    <tr>
                      <th>Outlet</th>
                      <th>Orders</th>
                      <th>Revenue (₹)</th>
                      <th>Queue</th>
                    </tr>
                  </thead>
                  <tbody>
                    {outletStats.map((o) => (
                      <tr key={o.outletId}>
                        <td>
                          <strong>{o.name}</strong>
                        </td>
                        <td>{o.orderCount}</td>
                        <td>₹{o.revenue.toFixed(0)}</td>
                        <td>{o.activeOrdersCount} active</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <div className="cream-card">
                <strong style={{ display: 'block', marginBottom: '12px' }}>
                  Most-Visited Outlets
                </strong>
                {[...outletStats]
                  .sort((a, b) => b.orderCount - a.orderCount)
                  .map((o, idx) => (
                    <div
                      key={o.outletId}
                      style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        padding: '10px 0',
                        borderBottom: '1px solid #e4dfd3',
                        fontSize: '0.86rem',
                      }}
                    >
                      <span>
                        <strong>#{idx + 1}</strong> {o.name}
                      </span>
                      <strong>{o.orderCount} orders</strong>
                    </div>
                  ))}
              </div>
            </div>
          )}

          {adminTab === 'transactions' && (
            <div className="cream-card">
              <strong style={{ display: 'block', marginBottom: '12px' }}>
                Recent Transactions
              </strong>
              <table className="clean-table">
                <thead>
                  <tr>
                    <th>Order ID</th>
                    <th>Table</th>
                    <th>Amount (₹)</th>
                    <th>Payment Mode</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {orders.map((o) => (
                    <tr key={o.masterOrderId}>
                      <td>
                        <strong>{o.masterOrderId}</strong>
                      </td>
                      <td>Table #{o.tableId}</td>
                      <td>₹{Number(o.totalAmount).toFixed(2)}</td>
                      <td>{o.paymentMethod}</td>
                      <td>
                        <span className="pill-status pill-READY_TO_COLLECT">
                          {o.paymentStatus}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {adminTab === 'settings' && (
            <div className="cream-card" style={{ maxWidth: '640px' }}>
              <h3 style={{ fontSize: '1.05rem', fontWeight: 800, marginBottom: '6px' }}>
                Merchant UPI ID, QR Scanner & Bank Account Settings
              </h3>
              <p style={{ fontSize: '0.8rem', color: '#64706b', marginBottom: '16px' }}>
                Configure your UPI ID, upload your personal QR scanner, and set your bank account to receive all customer payments.
              </p>

              <form onSubmit={handleSavePaymentSettings}>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                  <div>
                    <label style={{ fontSize: '0.76rem', fontWeight: 700 }}>Merchant Name</label>
                    <input
                      className="staff-input"
                      required
                      value={paymentSettings.merchantName}
                      onChange={(e) =>
                        setPaymentSettings({ ...paymentSettings, merchantName: e.target.value })
                      }
                    />
                  </div>
                  <div>
                    <label style={{ fontSize: '0.76rem', fontWeight: 700 }}>
                      Your Receiving UPI ID
                    </label>
                    <input
                      className="staff-input"
                      required
                      placeholder="yourname@okicici"
                      value={paymentSettings.upiId}
                      onChange={(e) =>
                        setPaymentSettings({ ...paymentSettings, upiId: e.target.value })
                      }
                    />
                  </div>
                  <div>
                    <label style={{ fontSize: '0.76rem', fontWeight: 700 }}>Bank Name</label>
                    <input
                      className="staff-input"
                      placeholder="e.g., HDFC Bank"
                      value={paymentSettings.bankName}
                      onChange={(e) =>
                        setPaymentSettings({ ...paymentSettings, bankName: e.target.value })
                      }
                    />
                  </div>
                  <div>
                    <label style={{ fontSize: '0.76rem', fontWeight: 700 }}>
                      Bank Account Number
                    </label>
                    <input
                      className="staff-input"
                      placeholder="Enter account number"
                      value={paymentSettings.accountNumber}
                      onChange={(e) =>
                        setPaymentSettings({ ...paymentSettings, accountNumber: e.target.value })
                      }
                    />
                  </div>
                  <div>
                    <label style={{ fontSize: '0.76rem', fontWeight: 700 }}>IFSC Code</label>
                    <input
                      className="staff-input"
                      placeholder="e.g., HDFC0001234"
                      value={paymentSettings.ifscCode}
                      onChange={(e) =>
                        setPaymentSettings({ ...paymentSettings, ifscCode: e.target.value })
                      }
                    />
                  </div>
                  <div>
                    <label style={{ fontSize: '0.76rem', fontWeight: 700 }}>
                      Upload Your QR Scanner Image
                    </label>
                    <label
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: '8px',
                        padding: '10px 12px',
                        border: '1px dashed #1b4d3e',
                        borderRadius: '10px',
                        marginTop: '5px',
                        cursor: 'pointer',
                        fontSize: '0.8rem',
                        background: '#f6f4ee',
                      }}
                    >
                      <Upload size={15} />
                      <span>Upload Scanner (PNG/JPG)</span>
                      <input
                        type="file"
                        accept="image/*"
                        onChange={handleQrUpload}
                        style={{ display: 'none' }}
                      />
                    </label>
                  </div>
                </div>

                {paymentSettings.qrImageUrl && (
                  <div style={{ marginTop: '12px', display: 'flex', alignItems: 'center', gap: '12px' }}>
                    <img
                      src={paymentSettings.qrImageUrl}
                      alt="QR Preview"
                      style={{
                        width: '80px',
                        height: '80px',
                        objectFit: 'contain',
                        border: '1px solid #e4dfd3',
                        borderRadius: '8px',
                      }}
                    />
                    <button
                      type="button"
                      className="btn-forest-sm"
                      style={{ background: '#64706b' }}
                      onClick={() => setPaymentSettings({ ...paymentSettings, qrImageUrl: '' })}
                    >
                      Use Auto-Generated UPI QR Instead
                    </button>
                  </div>
                )}

                <button
                  type="submit"
                  className="btn-forest"
                  style={{ marginTop: '16px', maxWidth: '260px' }}
                  disabled={submitting}
                >
                  {submitting ? 'Saving...' : 'Save Payment Details'}
                </button>
              </form>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}