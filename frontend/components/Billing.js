import React, { useState, useEffect } from 'react';

function Billing() {
  const [products, setProducts] = useState([]);
  const [cart, setCart] = useState([]);
  const [alert, setAlert] = useState('');
  const [bill, setBill] = useState(null);
  const token = localStorage.getItem('token');

  useEffect(() => {
    fetch('/api/products', { headers: { Authorization: `Bearer ${token}` } })
      .then(res => res.json())
      .then(setProducts);
  }, []);

  const addToCart = p => {
    const exists = cart.find(i => i.productId === p._id);
    if (exists) return setAlert('Already in cart');
    setCart([...cart, { productId: p._id, name: p.name, price: p.price, quantity: 1 }]);
  };

  const updateQty = (id, qty) => setCart(cart.map(i => i.productId === id ? { ...i, quantity: qty } : i));
  const removeFromCart = id => setCart(cart.filter(i => i.productId !== id));

  const total = cart.reduce((sum, i) => sum + i.price * i.quantity, 0);
  const tax = +(total * 0.05).toFixed(2);
  const discount = +(total * 0.1).toFixed(2);
  const finalAmount = total + tax - discount;

  const handleCheckout = async () => {
    setAlert('');
    const res = await fetch('/api/billing/bill', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
      body: JSON.stringify({ cart: cart.map(i => ({ productId: i.productId, quantity: i.quantity })), tax, discount }),
    });
    if (res.ok) {
      setBill(await res.json());
      setCart([]);
    } else {
      setAlert((await res.json()).message);
    }
  };

  return (
    <div className='container'>
      <h2>Billing</h2>
      {alert && <div className='alert'>{alert}</div>}
      <div>
        <h3>Products</h3>
        <ul>
          {products.map(p => (
            <li key={p._id}>
              {p.name} (${p.price}) Qty: {p.quantity}
              <button className='btn' onClick={() => addToCart(p)} disabled={cart.find(i => i.productId === p._id) || p.quantity === 0}>Add</button>
            </li>
          ))}
        </ul>
      </div>
      <div>
        <h3>Cart</h3>
        <ul>
          {cart.map(i => (
            <li key={i.productId}>
              {i.name} (${i.price})
              <input type='number' min='1' max='99' value={i.quantity} onChange={e => updateQty(i.productId, Number(e.target.value))} />
              <button className='btn' onClick={() => removeFromCart(i.productId)}>Remove</button>
            </li>
          ))}
        </ul>
        <div>Total: ${total} | Tax: ${tax} | Discount: ${discount} | Final: ${finalAmount}</div>
        <button className='btn' onClick={handleCheckout} disabled={!cart.length}>Checkout</button>
      </div>
      {bill && (
        <div style={{ marginTop: 24 }}>
          <h3>Bill Generated</h3>
          <pre>{JSON.stringify(bill, null, 2)}</pre>
        </div>
      )}
    </div>
  );
}

export default Billing;
