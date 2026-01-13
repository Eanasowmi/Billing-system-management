import React, { useEffect, useState } from 'react';

function Products() {
  const [products, setProducts] = useState([]);
  const [form, setForm] = useState({ name: '', category: '', price: '', quantity: '', expiryDate: '' });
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
    const method = editing ? 'PUT' : 'POST';
    const url = editing ? `/api/products/${editing}` : '/api/products';
    const res = await fetch(url, {
      method,
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
      body: JSON.stringify(form),
    });
    if (res.ok) {
      setForm({ name: '', category: '', price: '', quantity: '', expiryDate: '' });
      setEditing(null);
      fetchProducts();
    } else {
      setAlert((await res.json()).message);
    }
  };

  const handleEdit = p => setForm(p) || setEditing(p._id);
  const handleDelete = async id => {
    if (!window.confirm('Delete product?')) return;
    const res = await fetch(`/api/products/${id}`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${token}` },
    });
    if (res.ok) fetchProducts();
  };

  return (
    <div className='container'>
      <h2>Products</h2>
      {alert && <div className='alert'>{alert}</div>}
      {role === 'admin' && (
        <form onSubmit={handleSubmit}>
          <input name='name' placeholder='Name' value={form.name} onChange={handleChange} />
          <input name='category' placeholder='Category' value={form.category} onChange={handleChange} />
          <input name='price' type='number' placeholder='Price' value={form.price} onChange={handleChange} />
          <input name='quantity' type='number' placeholder='Quantity' value={form.quantity} onChange={handleChange} />
          <input name='expiryDate' type='date' placeholder='Expiry Date' value={form.expiryDate} onChange={handleChange} />
          <button className='btn' type='submit'>{editing ? 'Update' : 'Add'} Product</button>
        </form>
      )}
      <table width='100%' style={{ marginTop: 24 }}>
        <thead>
          <tr>
            <th>Name</th><th>Category</th><th>Price</th><th>Qty</th><th>Expiry</th>{role === 'admin' && <th>Actions</th>}
          </tr>
        </thead>
        <tbody>
          {products.map(p => (
            <tr key={p._id}>
              <td>{p.name}</td><td>{p.category}</td><td>{p.price}</td><td>{p.quantity}</td><td>{new Date(p.expiryDate).toLocaleDateString()}</td>
              {role === 'admin' && <td>
                <button className='btn' onClick={() => handleEdit(p)}>Edit</button>
                <button className='btn' onClick={() => handleDelete(p._id)}>Delete</button>
              </td>}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default Products;
