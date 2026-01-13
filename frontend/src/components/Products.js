import React, { useEffect, useState } from 'react';
import TopNavbar from './TopNavbar';

function Products() {
  const [products, setProducts] = useState([]);
  const [form, setForm] = useState({ name: '', category: '', purchasePrice: '', sellingPrice: '', quantity: '', reorderLevel: 10, expiryDate: '' });
  const [editing, setEditing] = useState(null);
  const [alert, setAlert] = useState('');
  const token = localStorage.getItem('token');
  const role = localStorage.getItem('role');

  const fetchProducts = async () => {
    const res = await fetch('/api/products', { headers: { Authorization: `Bearer ${token}` } });
    setProducts(await res.json());
  };

  useEffect(() => { fetchProducts(); }, []);

  const handleChange = e => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async e => {
    e.preventDefault();
    setAlert('');

    // Validation Logic
    if (!form.name || !form.category || form.purchasePrice === '' || form.sellingPrice === '' || form.quantity === '' || !form.expiryDate) {
      return setAlert('Required fields missing.');
    }

    if (form.name.trim().length < 2) {
      return setAlert('Product name must be at least 2 characters long.');
    }

    if (Number(form.purchasePrice) < 0 || Number(form.sellingPrice) < 0) {
      return setAlert('Prices must be non-negative.');
    }

    if (Number(form.quantity) < 0 || !Number.isInteger(Number(form.quantity))) {
      return setAlert('Quantity must be a non-negative whole number.');
    }

    const expiryDate = new Date(form.expiryDate);
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    if (expiryDate < today) {
      return setAlert('Expiry date cannot be in the past.');
    }

    const method = editing ? 'PUT' : 'POST';
    const url = editing ? `/api/products/${editing}` : '/api/products';
    const res = await fetch(url, {
      method,
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
      body: JSON.stringify(form),
    });
    if (res.ok) {
      setForm({ name: '', category: '', purchasePrice: '', sellingPrice: '', quantity: '', reorderLevel: 10, expiryDate: '' });
      setEditing(null);
      fetchProducts();
      setAlert('Product saved successfully!');
      setTimeout(() => setAlert(''), 3000);
    } else {
      setAlert((await res.json()).message);
    }
  };

  const handleEdit = p => {
    setForm({
      ...p,
      expiryDate: p.expiryDate ? new Date(p.expiryDate).toISOString().split('T')[0] : ''
    });
    setEditing(p._id);
  };
  const handleDelete = async id => {
    if (!window.confirm('Delete product?')) return;
    const res = await fetch(`/api/products/${id}`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${token}` },
    });
    if (res.ok) fetchProducts();
  };

  return (
    <div className='products-page'>
      <TopNavbar />
      <div className='container' style={{ background: 'rgba(255, 255, 255, 0.1)', backdropFilter: 'blur(10px)', zIndex: 1, position: 'relative', width: '95%', maxWidth: '1200px' }}>
        <h2>Inventory Management</h2>
        {alert && <div className='alert'>{alert}</div>}
        {role === 'admin' && (
          <>
            <form onSubmit={handleSubmit} style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '10px' }}>
              <input name='name' placeholder='Product Name' value={form.name} onChange={handleChange} />
              <input name='category' placeholder='Category' value={form.category} onChange={handleChange} />
              <input name='purchasePrice' type='number' placeholder='Purchase Price' value={form.purchasePrice} onChange={handleChange} />
              <input name='sellingPrice' type='number' placeholder='Selling Price' value={form.sellingPrice} onChange={handleChange} />
              <input name='quantity' type='number' placeholder='Quantity' value={form.quantity} onChange={handleChange} />
              <input name='reorderLevel' type='number' placeholder='Reorder Level' value={form.reorderLevel} onChange={handleChange} />
              <input name='expiryDate' type='date' placeholder='Expiry Date' value={form.expiryDate} onChange={handleChange} />
              <div style={{ gridColumn: '1 / -1', display: 'flex', gap: '10px' }}>
                <button className='btn' type='submit' style={{ flex: 1 }}>{editing ? 'Update' : 'Add'} Product</button>
                <button className='btn' type='button' style={{ background: '#bdbdbd', color: '#222', flex: 1 }} onClick={() => { setForm({ name: '', category: '', purchasePrice: '', sellingPrice: '', quantity: '', reorderLevel: 10, expiryDate: '' }); setEditing(null); }}>Clear Form</button>
              </div>
            </form>
          </>
        )}
        <div style={{ overflowX: 'auto', marginTop: 32 }}>
          <table width='100%'>
            <thead>
              <tr>
                <th>Name</th><th>Category</th><th>Purchase</th><th>Selling</th><th>Qty</th><th>Expiry</th>{role === 'admin' && <th>Actions</th>}
              </tr>
            </thead>
            <tbody>
              {products.map(p => {
                const isLowStock = p.quantity <= p.reorderLevel;
                const isOutOfStock = p.quantity === 0;
                return (
                  <tr key={p._id} style={{ background: isOutOfStock ? 'rgba(255, 0, 0, 0.2)' : isLowStock ? 'rgba(255, 165, 0, 0.2)' : 'inherit' }}>
                    <td>{p.name} {isLowStock && <span style={{ color: '#ff4d4d', fontWeight: 'bold' }}>(Low Stock)</span>}</td>
                    <td>{p.category}</td>
                    <td>${p.purchasePrice}</td>
                    <td>${p.sellingPrice}</td>
                    <td>{p.quantity}</td>
                    <td>{new Date(p.expiryDate).toLocaleDateString()}</td>
                    {role === 'admin' && <td>
                      <button className='btn' style={{ background: '#ffd200', color: '#222', padding: '5px 10px' }} onClick={() => handleEdit(p)}>Edit</button>
                      <button className='btn' style={{ background: '#ff5858', padding: '5px 10px' }} onClick={() => handleDelete(p._id)}>Delete</button>
                    </td>}
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}


export default Products;
