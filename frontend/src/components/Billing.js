import React, { useState, useEffect } from 'react';
import TopNavbar from './TopNavbar';

function Billing() {
  const [products, setProducts] = useState([]);
  const [cart, setCart] = useState([]);
  const [alert, setAlert] = useState('');
  const [bill, setBill] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [discountPercent, setDiscountPercent] = useState(0);
  const [paymentMode, setPaymentMode] = useState('Cash');
  const token = localStorage.getItem('token');

  useEffect(() => {
    fetch('/api/products', { headers: { Authorization: `Bearer ${token}` } })
      .then(res => res.json())
      .then(setProducts);
  }, []);

  const addToCart = p => {
    const exists = cart.find(i => i.productId === p._id);
    if (exists) return setAlert('Already in cart');
    setCart([...cart, { productId: p._id, name: p.name, price: p.sellingPrice, quantity: 1 }]);
  };

  const updateQty = (id, qty) => setCart(cart.map(i => i.productId === id ? { ...i, quantity: qty } : i));
  const removeFromCart = id => setCart(cart.filter(i => i.productId !== id));

  const total = cart.reduce((sum, i) => sum + i.price * i.quantity, 0);
  const tax = +(total * 0.05).toFixed(2);
  const discountVal = +(total * (discountPercent / 100)).toFixed(2);
  const finalAmount = +(total + tax - discountVal).toFixed(2);

  const handleCheckout = async () => {
    setAlert('');
    const res = await fetch('/api/billing/bill', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
      body: JSON.stringify({
        cart: cart.map(i => ({ productId: i.productId, quantity: i.quantity })),
        discount: discountPercent,
        paymentMode
      }),
    });
    if (res.ok) {
      setBill(await res.json());
      setCart([]);
    } else {
      setAlert((await res.json()).message);
    }
  };

  const filteredProducts = products.filter(p =>
    p.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className='billing-page'>
      <TopNavbar />
      <div className='container' style={{ background: 'rgba(255, 255, 255, 0.1)', backdropFilter: 'blur(10px)', zIndex: 1, position: 'relative', width: '90%', maxWidth: '1200px', display: 'flex', flexWrap: 'wrap', gap: '20px' }}>

        {/* Left Side: Product Selection */}
        <div style={{ flex: '1 1 400px', minWidth: '300px' }}>
          <h2>Billing Counter</h2>
          {alert && <div className='alert'>{alert}</div>}

          <div style={{ marginBottom: '20px' }}>
            <input
              type="text"
              placeholder="Search product (name / scan)..."
              value={searchTerm}
              onChange={e => setSearchTerm(e.target.value)}
              style={{ padding: '12px', fontSize: '1.1rem' }}
            />
          </div>

          <div style={{ maxHeight: '400px', overflowY: 'auto', background: 'rgba(0,0,0,0.1)', borderRadius: '12px', padding: '10px' }}>
            <ul style={{ listStyle: 'none', padding: 0 }}>
              {filteredProducts.map(p => (
                <li key={p._id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '10px', borderBottom: '1px solid rgba(255,255,255,0.1)' }}>
                  <div>
                    <strong>{p.name}</strong> <br />
                    <small>${p.sellingPrice} | Stock: {p.quantity}</small>
                  </div>
                  <button className='btn' onClick={() => addToCart(p)} disabled={p.quantity === 0}>Add</button>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Right Side: Cart and Summary */}
        <div style={{ flex: '1 1 500px', minWidth: '300px', background: 'rgba(255,255,255,0.05)', borderRadius: '12px', padding: '20px' }}>
          <h3>Order Details</h3>
          <div style={{ minHeight: '300px' }}>
            <ul style={{ listStyle: 'none', padding: 0 }}>
              {cart.map(i => (
                <li key={i.productId} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px' }}>
                  <span style={{ flex: 2 }}>{i.name}</span>
                  <input type='number' min='1' value={i.quantity} onChange={e => updateQty(i.productId, Number(e.target.value))} style={{ width: '60px', margin: '0 10px' }} />
                  <span style={{ flex: 1, textAlign: 'right' }}>${(i.price * i.quantity).toFixed(2)}</span>
                  <button className='btn' style={{ background: '#ff5858', padding: '5px 10px', marginLeft: '10px' }} onClick={() => removeFromCart(i.productId)}>X</button>
                </li>
              ))}
              {cart.length === 0 && <p style={{ textAlign: 'center', color: '#ccc' }}>Cart is empty</p>}
            </ul>
          </div>

          <div style={{ borderTop: '2px solid rgba(255,255,255,0.2)', paddingTop: '20px' }}>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px', marginBottom: '20px' }}>
              <div>
                <label>Discount (%)</label>
                <input type='number' min='0' max='100' value={discountPercent} onChange={e => setDiscountPercent(Number(e.target.value))} />
              </div>
              <div>
                <label>Payment Mode</label>
                <select value={paymentMode} onChange={e => setPaymentMode(e.target.value)}>
                  <option value='Cash'>Cash</option>
                  <option value='UPI'>UPI</option>
                  <option value='Card'>Card</option>
                </select>
              </div>
            </div>

            <div style={{ fontSize: '1.2rem', padding: '15px', background: 'rgba(255,255,255,0.1)', borderRadius: '8px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}><span>Total:</span> <strong>${total.toFixed(2)}</strong></div>
              <div style={{ display: 'flex', justifyContent: 'space-between', color: '#ccc' }}><span>Tax (5%):</span> <span>+${tax}</span></div>
              <div style={{ display: 'flex', justifyContent: 'space-between', color: '#4facfe' }}><span>Discount:</span> <span>-${discountVal}</span></div>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '1.5rem', marginTop: '10px', borderTop: '1px solid rgba(255,255,255,0.1)', paddingTop: '10px' }}>
                <span>Amount:</span> <strong>${finalAmount.toFixed(2)}</strong>
              </div>
            </div>

            <button className='btn' style={{ width: '100%', padding: '15px', fontSize: '1.2rem', marginTop: '20px' }} onClick={handleCheckout} disabled={!cart.length}>Generate Bill</button>
          </div>
        </div>

        {/* Invoice Modal */}
        {bill && (
          <div style={{ position: 'fixed', top: 0, left: 0, width: '100%', height: '100%', background: 'rgba(0,0,0,0.8)', display: 'flex', justifyContent: 'center', alignItems: 'center', zIndex: 1000 }}>
            <div style={{ background: '#fff', color: '#333', padding: '32px', borderRadius: '16px', width: '90%', maxWidth: '500px', maxHeight: '90vh', overflowY: 'auto' }}>
              <h2 style={{ textAlign: 'center', color: '#185a9d' }}>Supermarket Invoice</h2>
              <hr />
              <div style={{ display: 'flex', justifyContent: 'space-between', margin: '20px 0' }}>
                <div>ID: <strong>#{bill._id.slice(-6)}</strong></div>
                <div>{new Date(bill.createdAt).toLocaleDateString()}</div>
              </div>
              <table style={{ width: '100%', marginBottom: '20px' }}>
                <thead>
                  <tr style={{ background: '#f5f5f5' }}><th style={{ padding: '8px' }}>Item</th><th style={{ padding: '8px' }}>Qty</th><th style={{ padding: '8px' }}>Total</th></tr>
                </thead>
                <tbody>
                  {bill.products.map((item, idx) => (
                    <tr key={idx} style={{ borderBottom: '1px solid #eee' }}>
                      <td style={{ padding: '8px' }}>{products.find(p => p._id === item.product)?.name || 'Product'}</td>
                      <td style={{ padding: '8px', textAlign: 'center' }}>{item.quantity}</td>
                      <td style={{ padding: '8px', textAlign: 'right' }}>${(item.price * item.quantity).toFixed(2)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
              <div style={{ textAlign: 'right', fontSize: '1.1rem' }}>
                <p>Tax: ${bill.tax.toFixed(2)}</p>
                <p>Discount: -${bill.discount.toFixed(2)}</p>
                <h3 style={{ borderTop: '2px solid #333', paddingTop: '10px' }}>Total: ${bill.finalAmount.toFixed(2)}</h3>
              </div>
              <p style={{ textAlign: 'center', marginTop: '20px' }}>Paid via: <strong>{bill.paymentMode}</strong></p>
              <button className='btn' style={{ width: '100%', marginTop: '20px' }} onClick={() => setBill(null)}>Close & New Order</button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default Billing;
