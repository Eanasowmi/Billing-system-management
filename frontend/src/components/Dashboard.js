import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, LineChart, Line } from 'recharts';
import TopNavbar from './TopNavbar';

function Dashboard() {
  const [stats, setStats] = useState({
    todaySales: 0,
    monthlySales: 0,
    lowStock: 0,
    outOfStock: 0,
    dailyData: [],
    monthlyProfitData: [],
    lowStockList: [],
    expiringSoonList: []
  });
  const [loading, setLoading] = useState(true);
  const token = localStorage.getItem('token');

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [todayRes, monthlyRes, lowStockRes, expiringRes] = await Promise.all([
          axios.get('/api/billing/today', { headers: { Authorization: `Bearer ${token}` } }),
          axios.get('/api/billing/monthly', { headers: { Authorization: `Bearer ${token}` } }),
          axios.get('/api/billing/low-stock', { headers: { Authorization: `Bearer ${token}` } }),
          axios.get('/api/billing/expiring-soon', { headers: { Authorization: `Bearer ${token}` } })
        ]);

        const todaySales = todayRes.data.reduce((sum, b) => sum + b.finalAmount, 0);
        const monthlySales = monthlyRes.data.reduce((sum, b) => sum + b.finalAmount, 0);
        const outOfStock = lowStockRes.data.filter(p => p.quantity === 0).length;

        // Process daily data for bar chart
        const dailyMap = {};
        todayRes.data.forEach(b => {
          const hour = new Date(b.createdAt).getHours() + ":00";
          dailyMap[hour] = (dailyMap[hour] || 0) + b.finalAmount;
        });
        const dailyData = Object.keys(dailyMap).map(k => ({ name: k, sales: dailyMap[k] }));

        // Process monthly profit data for line chart
        const monthlyMap = {};
        monthlyRes.data.forEach(b => {
          const day = new Date(b.createdAt).getDate();
          // Profit calculation: 15% estimated if cost is not tracked per item in bill, 
          // but we have purchasePrice in Product now. 
          // Let's calculate exactly since we have it.
          let profit = 0;
          b.products.forEach(item => {
            const margin = item.price - (item.product?.purchasePrice || 0);
            profit += margin * item.quantity;
          });
          monthlyMap[day] = (monthlyMap[day] || 0) + profit;
        });
        const monthlyProfitData = Object.keys(monthlyMap).map(k => ({ name: `Day ${k}`, profit: monthlyMap[k] }));

        setStats({
          todaySales,
          monthlySales,
          lowStock: lowStockRes.data.length,
          outOfStock,
          dailyData,
          monthlyProfitData,
          lowStockList: lowStockRes.data,
          expiringSoonList: expiringRes.data
        });
        setLoading(false);
      } catch (err) {
        console.error(err);
        setLoading(false);
      }
    };
    fetchData();
  }, [token]);

  if (loading) return <div className='dashboard-page'><TopNavbar /><div className='container'>Loading...</div></div>;

  return (
    <div className='dashboard-page'>
      <TopNavbar />
      <div className='container' style={{ background: 'rgba(255, 255, 255, 0.05)', backdropFilter: 'blur(10px)', width: '95%', maxWidth: '1400px', margin: '20px auto' }}>
        <h2 style={{ marginBottom: '30px' }}>Management Dashboard</h2>

        {/* Summary Cards */}
        <div className='dashboard-grid'>
          <div className='stat-card'>
            <h3>Today's Sales</h3>
            <p>${stats.todaySales.toFixed(2)}</p>
          </div>
          <div className='stat-card' style={{ borderLeft: '4px solid #4facfe' }}>
            <h3>Monthly Sales</h3>
            <p>${stats.monthlySales.toFixed(2)}</p>
          </div>
          <div className='stat-card' style={{ borderLeft: '4px solid #ffd200' }}>
            <h3>Low Stock Items</h3>
            <p>{stats.lowStock}</p>
          </div>
          <div className='stat-card' style={{ borderLeft: '4px solid #ff4d4d' }}>
            <h3>Out of Stock</h3>
            <p>{stats.outOfStock}</p>
          </div>
        </div>

        {/* Charts Section */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(400px, 1fr))', gap: '20px', marginBottom: '40px' }}>
          <div style={{ background: 'rgba(255,255,255,0.05)', padding: '20px', borderRadius: '16px' }}>
            <h3 style={{ marginBottom: '20px' }}>Today's Sales Hourly</h3>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={stats.dailyData}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.1)" />
                <XAxis dataKey="name" stroke="#ccc" />
                <YAxis stroke="#ccc" />
                <Tooltip contentStyle={{ background: '#333', border: 'none' }} />
                <Bar dataKey="sales" fill="#43cea2" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>

          <div style={{ background: 'rgba(255,255,255,0.05)', padding: '20px', borderRadius: '16px' }}>
            <h3 style={{ marginBottom: '20px' }}>Monthly Profit Trend</h3>
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={stats.monthlyProfitData}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.1)" />
                <XAxis dataKey="name" stroke="#ccc" />
                <YAxis stroke="#ccc" />
                <Tooltip contentStyle={{ background: '#333', border: 'none' }} />
                <Line type="monotone" dataKey="profit" stroke="#4facfe" strokeWidth={3} dot={{ r: 6 }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Alerts Section */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '20px' }}>
          <div style={{ background: 'rgba(255,255,255,0.05)', padding: '20px', borderRadius: '16px' }}>
            <h3 style={{ color: '#ffd200', marginBottom: '15px' }}>⚠️ Inventory Alerts</h3>
            <div style={{ maxHeight: '250px', overflowY: 'auto' }}>
              {stats.lowStockList.length === 0 && <p>All items in stock.</p>}
              {stats.lowStockList.map(p => (
                <div key={p._id} style={{ padding: '10px', background: 'rgba(255,165,0,0.1)', borderRadius: '8px', marginBottom: '8px', display: 'flex', justifyContent: 'space-between' }}>
                  <span>{p.name}</span>
                  <span style={{ fontWeight: 'bold' }}>Qty: {p.quantity}</span>
                </div>
              ))}
            </div>
          </div>

          <div style={{ background: 'rgba(255,255,255,0.05)', padding: '20px', borderRadius: '16px' }}>
            <h3 style={{ color: '#ff4d4d', marginBottom: '15px' }}>📅 Expiry Alerts (Next 30 Days)</h3>
            <div style={{ maxHeight: '250px', overflowY: 'auto' }}>
              {stats.expiringSoonList.length === 0 && <p>No items expiring soon.</p>}
              {stats.expiringSoonList.map(p => (
                <div key={p._id} style={{ padding: '10px', background: 'rgba(255,77,77,0.1)', borderRadius: '8px', marginBottom: '8px', display: 'flex', justifyContent: 'space-between' }}>
                  <span>{p.name}</span>
                  <span style={{ color: '#ff4d4d' }}>Exp: {new Date(p.expiryDate).toLocaleDateString()}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Dashboard;
