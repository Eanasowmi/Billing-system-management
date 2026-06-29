import React, { useEffect, useState } from 'react';
import TopNavbar from './TopNavbar';

const emptyForm = { name: '', category: '', purchasePrice: '', sellingPrice: '', quantity: '', reorderLevel: 10, expiryDate: '' };

function Products() {
  const [products, setProducts] = useState([]);
  const [form,     setForm]     = useState(emptyForm);
  const [editing,  setEditing]  = useState(null);
  const [alertMsg, setAlertMsg] = useState('');
  const [alertType,setAlertType]= useState('error');
  const [search,   setSearch]   = useState('');
  const token = localStorage.getItem('token');
  const role  = localStorage.getItem('role');

  const fetchProducts = async () => {
    const res = await fetch('/api/products', { headers: { Authorization: `Bearer ${token}` } });
    setProducts(await res.json());
  };

  useEffect(() => { fetchProducts(); }, []);

  const showAlert = (msg, type = 'error') => {
    setAlertMsg(msg); setAlertType(type);
    if (type === 'success') setTimeout(() => setAlertMsg(''), 3000);
  };

  const handleChange = e => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async e => {
    e.preventDefault();
    setAlertMsg('');
    if (!form.name || !form.category || form.purchasePrice === '' || form.sellingPrice === '' || form.quantity === '' || !form.expiryDate)
      return showAlert('All fields are required.');
    if (form.name.trim().length < 2)
      return showAlert('Product name must be at least 2 characters.');
    if (Number(form.purchasePrice) < 0 || Number(form.sellingPrice) < 0)
      return showAlert('Prices must be non-negative.');
    if (Number(form.quantity) < 0 || !Number.isInteger(Number(form.quantity)))
      return showAlert('Quantity must be a whole number.');
    const expiry = new Date(form.expiryDate);
    const today  = new Date(); today.setHours(0,0,0,0);
    if (expiry < today) return showAlert('Expiry date cannot be in the past.');

    const method = editing ? 'PUT' : 'POST';
    const url    = editing ? `/api/products/${editing}` : '/api/products';
    const res    = await fetch(url, {
      method,
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
      body:    JSON.stringify(form),
    });

    if (res.ok) {
      setForm(emptyForm); setEditing(null);
      fetchProducts();
      showAlert(editing ? 'Product updated!' : 'Product added!', 'success');
    } else {
      showAlert((await res.json()).message);
    }
  };

  const handleEdit = p => {
    setForm({ ...p, expiryDate: p.expiryDate ? new Date(p.expiryDate).toISOString().split('T')[0] : '' });
    setEditing(p._id);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleDelete = async id => {
    if (!window.confirm('Delete this product?')) return;
    const res = await fetch(`/api/products/${id}`, { method: 'DELETE', headers: { Authorization: `Bearer ${token}` } });
    if (res.ok) fetchProducts();
  };

  const filtered = products.filter(p =>
    p.name.toLowerCase().includes(search.toLowerCase()) ||
    p.category.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="page-wrapper">
      <div className="page-bg" />
      <TopNavbar />

      <div className="page-content">
        <div className="page-title">
          <div className="page-title-icon">📦</div>
          <div>
            <h2>Inventory Management</h2>
            <p>{products.length} products total</p>
          </div>
        </div>

        {alertMsg && (
          <div className={`alert alert-${alertType}`}>
            {alertType === 'success' ? '✓' : '⚠'} {alertMsg}
          </div>
        )}

        {/* Add / Edit Form — admin only */}
        {role === 'admin' && (
          <div className="products-form-card">
            <h3>{editing ? '✏️ Edit Product' : '+ Add New Product'}</h3>
            <form onSubmit={handleSubmit}>
              <div className="form-grid">
                <div className="form-group">
                  <label>Product Name</label>
                  <input name="name" placeholder="e.g. Basmati Rice 5kg" value={form.name} onChange={handleChange} />
                </div>
                <div className="form-group">
                  <label>Category</label>
                  <input name="category" placeholder="e.g. Grains" value={form.category} onChange={handleChange} />
                </div>
                <div className="form-group">
                  <label>Purchase Price (₹)</label>
                  <input name="purchasePrice" type="number" placeholder="0.00" value={form.purchasePrice} onChange={handleChange} />
                </div>
                <div className="form-group">
                  <label>Selling Price (₹)</label>
                  <input name="sellingPrice" type="number" placeholder="0.00" value={form.sellingPrice} onChange={handleChange} />
                </div>
                <div className="form-group">
                  <label>Quantity</label>
                  <input name="quantity" type="number" placeholder="0" value={form.quantity} onChange={handleChange} />
                </div>
                <div className="form-group">
                  <label>Reorder Level</label>
                  <input name="reorderLevel" type="number" placeholder="10" value={form.reorderLevel} onChange={handleChange} />
                </div>
                <div className="form-group">
                  <label>Expiry Date</label>
                  <input name="expiryDate" type="date" value={form.expiryDate} onChange={handleChange} />
                </div>
              </div>
              <div style={{ display: 'flex', gap: 12, marginTop: 8 }}>
                <button id="product-submit" className="btn" type="submit">{editing ? 'Update Product' : 'Add Product'}</button>
                {editing && (
                  <button className="btn btn-ghost" type="button" onClick={() => { setForm(emptyForm); setEditing(null); }}>
                    Cancel Edit
                  </button>
                )}
              </div>
            </form>
          </div>
        )}

        {/* Search */}
        <div className="search-bar-wrapper" style={{ marginBottom: 16 }}>
          <span className="search-icon">🔍</span>
          <input
            id="product-table-search"
            placeholder="Search products by name or category…"
            value={search}
            onChange={e => setSearch(e.target.value)}
          />
        </div>

        {/* Table */}
        <div className="table-wrapper">
          <table>
            <thead>
              <tr>
                <th>Name</th>
                <th>Category</th>
                <th>Purchase (₹)</th>
                <th>Selling (₹)</th>
                <th>Qty</th>
                <th>Expiry</th>
                <th>Status</th>
                {role === 'admin' && <th>Actions</th>}
              </tr>
            </thead>
            <tbody>
              {filtered.map(p => {
                const isOut  = p.quantity === 0;
                const isLow  = !isOut && p.quantity <= p.reorderLevel;
                return (
                  <tr key={p._id} className={isOut ? 'row-out-stock' : isLow ? 'row-low-stock' : ''}>
                    <td style={{ fontWeight: 600 }}>{p.name}</td>
                    <td style={{ color: 'var(--text-secondary)' }}>{p.category}</td>
                    <td>₹{p.purchasePrice}</td>
                    <td style={{ fontWeight: 600, color: 'var(--accent)' }}>₹{p.sellingPrice}</td>
                    <td style={{ fontWeight: 700 }}>{p.quantity}</td>
                    <td style={{ color: 'var(--text-secondary)', fontSize: '0.85rem' }}>{new Date(p.expiryDate).toLocaleDateString()}</td>
                    <td>
                      {isOut  ? <span className="badge badge-danger">Out of Stock</span>
                      : isLow ? <span className="badge badge-warning">Low Stock</span>
                              : <span className="badge badge-success">In Stock</span>}
                    </td>
                    {role === 'admin' && (
                      <td>
                        <div style={{ display: 'flex', gap: 8 }}>
                          <button className="btn btn-warning btn-sm" onClick={() => handleEdit(p)}>Edit</button>
                          <button className="btn btn-danger btn-sm" onClick={() => handleDelete(p._id)}>Delete</button>
                        </div>
                      </td>
                    )}
                  </tr>
                );
              })}
              {filtered.length === 0 && (
                <tr>
                  <td colSpan={role === 'admin' ? 8 : 7} style={{ textAlign: 'center', padding: '40px', color: 'var(--text-muted)' }}>
                    No products found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

export default Products;
