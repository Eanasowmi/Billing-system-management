import React, { useState, useEffect } from 'react';
import TopNavbar from './TopNavbar';

function Billing() {
  const [products,        setProducts]        = useState([]);
  const [cart,            setCart]            = useState([]);
  const [alertMsg,        setAlertMsg]        = useState('');
  const [bill,            setBill]            = useState(null);
  const [searchTerm,      setSearchTerm]      = useState('');
  const [discountPercent, setDiscountPercent] = useState(0);
  const [paymentMode,     setPaymentMode]     = useState('Cash');
  const token = localStorage.getItem('token');

  useEffect(() => {
    fetch('/api/products', { headers: { Authorization: `Bearer ${token}` } })
      .then(r => r.json())
      .then(setProducts);
  }, [token]);

  const showAlert = (msg) => {
    setAlertMsg(msg);
    setTimeout(() => setAlertMsg(''), 3000);
  };

  const addToCart = (p) => {
    if (cart.find(i => i.productId === p._id)) return showAlert('Already in cart');
    setCart(prev => [...prev, { productId: p._id, name: p.name, price: p.sellingPrice, quantity: 1 }]);
  };

  const updateQty = (id, qty) =>
    setCart(prev => prev.map(i => i.productId === id ? { ...i, quantity: Math.max(1, qty) } : i));

  const removeFromCart = (id) => setCart(prev => prev.filter(i => i.productId !== id));

  const total       = cart.reduce((s, i) => s + i.price * i.quantity, 0);
  const tax         = +(total * 0.05).toFixed(2);
  const discountVal = +(total * (discountPercent / 100)).toFixed(2);
  const finalAmount = +(total + tax - discountVal).toFixed(2);

  const handleCheckout = async () => {
    setAlertMsg('');
    const res = await fetch('/api/billing/bill', {
      method:  'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
      body:    JSON.stringify({
        cart:    cart.map(i => ({ productId: i.productId, quantity: i.quantity })),
        discount: discountPercent,
        paymentMode,
      }),
    });
    if (res.ok) { setBill(await res.json()); setCart([]); }
    else        { showAlert((await res.json()).message); }
  };

  const filtered = products.filter(p =>
    p.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const payIcons = { Cash: '💵', UPI: '📱', Card: '💳' };

  return (
    <div className="page-wrapper">
      <div className="page-bg" />
      <TopNavbar />

      <div className="page-content">

        {/* Page Title */}
        <div className="page-title">
          <div className="page-title-icon">🧾</div>
          <div>
            <h2>Billing Counter</h2>
            <p>Add products to cart and generate invoice</p>
          </div>
        </div>

        {alertMsg && <div className="alert alert-error">⚠ {alertMsg}</div>}

        <div className="billing-layout">

          {/* ── LEFT: Product catalog ─────────────────── */}
          <div className="glass" style={{ padding: 0, overflow: 'hidden' }}>
            <div style={{ padding: '20px 20px 14px' }}>
              <h3 style={{ marginBottom: 14, fontSize: '0.85rem', textTransform: 'uppercase', letterSpacing: '0.07em', color: 'var(--text-secondary)' }}>
                Products ({filtered.length})
              </h3>
              <div className="search-bar-wrapper">
                <span className="search-icon">🔍</span>
                <input
                  id="product-search"
                  type="text"
                  placeholder="Search by product name…"
                  value={searchTerm}
                  onChange={e => setSearchTerm(e.target.value)}
                />
              </div>
            </div>

            <div className="product-list-container" style={{ border: 'none', borderRadius: 0, maxHeight: 500 }}>
              {filtered.length === 0 && (
                <p style={{ padding: '40px', textAlign: 'center', color: 'var(--text-muted)' }}>No products found.</p>
              )}
              {filtered.map(p => (
                <div key={p._id} className="product-row">
                  <div className="product-row-info">
                    <strong>{p.name}</strong>
                    <span>₹{p.sellingPrice} &nbsp;·&nbsp; Stock: {p.quantity}</span>
                  </div>
                  <button
                    id={`add-${p._id}`}
                    className="btn btn-sm"
                    onClick={() => addToCart(p)}
                    disabled={p.quantity === 0 || !!cart.find(i => i.productId === p._id)}
                  >
                    {p.quantity === 0 ? 'Out of stock' : cart.find(i => i.productId === p._id) ? '✓ Added' : '+ Add'}
                  </button>
                </div>
              ))}
            </div>
          </div>

          {/* ── RIGHT: Cart + Summary ─────────────────── */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>

            {/* Cart */}
            <div className="glass">
              <h3 style={{ fontSize: '0.85rem', textTransform: 'uppercase', letterSpacing: '0.07em', color: 'var(--text-secondary)', marginBottom: 16 }}>
                Cart ({cart.length} item{cart.length !== 1 ? 's' : ''})
              </h3>

              {cart.length === 0 ? (
                <div style={{ textAlign: 'center', padding: '40px 0', color: 'var(--text-muted)' }}>
                  <div style={{ fontSize: '2.5rem', marginBottom: 10 }}>🛒</div>
                  <p>Your cart is empty</p>
                </div>
              ) : (
                <>
                  {cart.map(i => (
                    <div key={i.productId} className="cart-item">
                      <span className="cart-item-name">{i.name}</span>
                      <input
                        type="number"
                        min="1"
                        max="999"
                        value={i.quantity}
                        className="cart-item-qty"
                        onChange={e => updateQty(i.productId, Number(e.target.value))}
                      />
                      <span className="cart-item-price">₹{(i.price * i.quantity).toFixed(2)}</span>
                      <button className="btn btn-danger btn-sm" onClick={() => removeFromCart(i.productId)}>✕</button>
                    </div>
                  ))}
                </>
              )}
            </div>

            {/* Options */}
            <div className="glass">
              <div className="form-grid" style={{ gridTemplateColumns: '1fr 1fr', gap: 14 }}>
                <div className="form-group" style={{ marginBottom: 0 }}>
                  <label>Discount (%)</label>
                  <input
                    id="discount-input"
                    type="number"
                    min="0"
                    max="100"
                    value={discountPercent}
                    onChange={e => setDiscountPercent(Number(e.target.value))}
                  />
                </div>
                <div className="form-group" style={{ marginBottom: 0 }}>
                  <label>Payment Mode</label>
                  <select id="payment-mode" value={paymentMode} onChange={e => setPaymentMode(e.target.value)}>
                    <option value="Cash">💵 Cash</option>
                    <option value="UPI">📱 UPI</option>
                    <option value="Card">💳 Card</option>
                  </select>
                </div>
              </div>
            </div>

            {/* Bill Summary */}
            <div className="glass">
              <h3 style={{ fontSize: '0.85rem', textTransform: 'uppercase', letterSpacing: '0.07em', color: 'var(--text-secondary)', marginBottom: 16 }}>
                Summary
              </h3>
              <div className="bill-summary-row">
                <span>Subtotal</span>
                <span>₹{total.toFixed(2)}</span>
              </div>
              <div className="bill-summary-row">
                <span>Tax (5%)</span>
                <span className="green">+₹{tax.toFixed(2)}</span>
              </div>
              <div className="bill-summary-row">
                <span>Discount ({discountPercent}%)</span>
                <span className="red">−₹{discountVal.toFixed(2)}</span>
              </div>
              <div className="bill-summary-row total">
                <span>Total</span>
                <strong style={{ color: 'var(--accent)', fontSize: '1.4rem' }}>₹{finalAmount.toFixed(2)}</strong>
              </div>

              <button
                id="checkout-btn"
                className="btn btn-block btn-lg"
                style={{ marginTop: 20 }}
                onClick={handleCheckout}
                disabled={!cart.length}
              >
                {payIcons[paymentMode]} Generate Bill
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Invoice Modal */}
      {bill && (
        <div className="modal-overlay" onClick={() => setBill(null)}>
          <div className="modal-card" onClick={e => e.stopPropagation()}>

            <div className="invoice-header">
              <div style={{ fontSize: '2rem', marginBottom: 8 }}>🧾</div>
              <h2>Invoice</h2>
              <p>#{bill._id?.slice(-8).toUpperCase()}</p>
              <p>{new Date(bill.createdAt).toLocaleString()}</p>
            </div>

            <table className="invoice-table">
              <thead>
                <tr>
                  <th>Item</th>
                  <th style={{ textAlign: 'center' }}>Qty</th>
                  <th style={{ textAlign: 'right' }}>Amount</th>
                </tr>
              </thead>
              <tbody>
                {bill.products.map((item, idx) => (
                  <tr key={idx}>
                    <td>{products.find(p => p._id === (item.product?._id || item.product))?.name || 'Product'}</td>
                    <td style={{ textAlign: 'center' }}>{item.quantity}</td>
                    <td style={{ textAlign: 'right' }}>₹{(item.price * item.quantity).toFixed(2)}</td>
                  </tr>
                ))}
              </tbody>
            </table>

            <div className="invoice-totals">
              <p>Tax: +₹{bill.tax?.toFixed(2)}</p>
              <p>Discount: −₹{bill.discount?.toFixed(2)}</p>
              <div className="invoice-grand">Total: ₹{bill.finalAmount?.toFixed(2)}</div>
            </div>

            <div className="invoice-footer">
              <p>Paid via <strong>{bill.paymentMode}</strong></p>
              <p style={{ marginTop: 4 }}>Thank you for shopping with us! 🙏</p>
            </div>

            <button
              id="close-invoice"
              className="btn btn-block"
              style={{ marginTop: 24, background: 'linear-gradient(135deg,#1a1a2e,#16213e)', color: '#fff', boxShadow: 'none', border: '1px solid #e0e0e0' }}
              onClick={() => setBill(null)}
            >
              ✕ Close &amp; New Order
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

export default Billing;
