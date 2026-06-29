import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, LineChart, Line } from 'recharts';
import TopNavbar from './TopNavbar';

const CustomTooltip = ({ active, payload, label, prefix = '₹' }) => {
  if (active && payload && payload.length) {
    return (
      <div style={{ background: 'var(--bg-surface)', border: '1px solid var(--border)', borderRadius: 8, padding: '10px 14px', fontSize: '0.85rem' }}>
        <p style={{ color: 'var(--text-secondary)', marginBottom: 4 }}>{label}</p>
        <p style={{ color: 'var(--accent)', fontWeight: 700 }}>{prefix}{payload[0].value?.toFixed(2)}</p>
      </div>
    );
  }
  return null;
};

function Dashboard() {
  const [stats, setStats] = useState({
    todaySales: 0, monthlySales: 0, lowStock: 0, outOfStock: 0,
    dailyData: [], monthlyProfitData: [], lowStockList: [], expiringSoonList: []
  });
  const [loading, setLoading] = useState(true);
  const token = localStorage.getItem('token');

  useEffect(() => {
    const fetchData = async () => {
      try {
        const auth = { headers: { Authorization: `Bearer ${token}` } };
        const [todayRes, monthlyRes, lowStockRes, expiringRes] = await Promise.all([
          axios.get('/api/billing/today',         auth),
          axios.get('/api/billing/monthly',       auth),
          axios.get('/api/billing/low-stock',     auth),
          axios.get('/api/billing/expiring-soon', auth),
        ]);

        const todaySales   = todayRes.data.reduce((s, b) => s + b.finalAmount, 0);
        const monthlySales = monthlyRes.data.reduce((s, b) => s + b.finalAmount, 0);
        const outOfStock   = lowStockRes.data.filter(p => p.quantity === 0).length;

        const dailyMap = {};
        todayRes.data.forEach(b => {
          const h = new Date(b.createdAt).getHours() + ':00';
          dailyMap[h] = (dailyMap[h] || 0) + b.finalAmount;
        });
        const dailyData = Object.keys(dailyMap).map(k => ({ name: k, sales: dailyMap[k] }));

        const monthMap = {};
        monthlyRes.data.forEach(b => {
          const day = new Date(b.createdAt).getDate();
          let profit = 0;
          b.products.forEach(item => {
            const margin = item.price - (item.product?.purchasePrice || 0);
            profit += margin * item.quantity;
          });
          monthMap[day] = (monthMap[day] || 0) + profit;
        });
        const monthlyProfitData = Object.keys(monthMap).map(k => ({ name: `Day ${k}`, profit: monthMap[k] }));

        setStats({ todaySales, monthlySales, lowStock: lowStockRes.data.length, outOfStock, dailyData, monthlyProfitData, lowStockList: lowStockRes.data, expiringSoonList: expiringRes.data });
        setLoading(false);
      } catch (err) {
        console.error(err);
        setLoading(false);
      }
    };
    fetchData();
  }, [token]);

  if (loading) return (
    <div className="page-wrapper">
      <div className="page-bg" />
      <TopNavbar />
      <div className="spinner" />
    </div>
  );

  const cards = [
    { icon: '💰', label: "Today's Sales",   value: `₹${stats.todaySales.toFixed(2)}`,   accent: '#00d2ff' },
    { icon: '📅', label: 'Monthly Sales',   value: `₹${stats.monthlySales.toFixed(2)}`,  accent: '#3a7bd5' },
    { icon: '⚠️', label: 'Low Stock',       value: stats.lowStock,                       accent: '#f5a623' },
    { icon: '❌', label: 'Out of Stock',    value: stats.outOfStock,                     accent: '#ff5b5b' },
  ];

  return (
    <div className="page-wrapper">
      <div className="page-bg" />
      <TopNavbar />

      <div className="page-content">
        <div className="page-title">
          <div className="page-title-icon">📊</div>
          <div>
            <h2>Dashboard</h2>
            <p>Real-time sales and inventory overview</p>
          </div>
        </div>

        {/* Stat Cards */}
        <div className="stat-grid">
          {cards.map(c => (
            <div key={c.label} className="stat-card" style={{ '--card-accent': c.accent }}>
              <div className="stat-icon">{c.icon}</div>
              <h3>{c.label}</h3>
              <p style={{ color: c.accent }}>{c.value}</p>
            </div>
          ))}
        </div>

        {/* Charts */}
        <div className="charts-grid">
          <div className="chart-card">
            <h3>Today's Sales by Hour</h3>
            <ResponsiveContainer width="100%" height={260}>
              <BarChart data={stats.dailyData} margin={{ left: -10 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.06)" />
                <XAxis dataKey="name" stroke="var(--text-muted)" tick={{ fontSize: 11 }} />
                <YAxis stroke="var(--text-muted)" tick={{ fontSize: 11 }} />
                <Tooltip content={<CustomTooltip />} />
                <Bar dataKey="sales" fill="url(#barGrad)" radius={[6,6,0,0]} />
                <defs>
                  <linearGradient id="barGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#00d2ff" />
                    <stop offset="100%" stopColor="#3a7bd5" />
                  </linearGradient>
                </defs>
              </BarChart>
            </ResponsiveContainer>
          </div>

          <div className="chart-card">
            <h3>Monthly Profit Trend</h3>
            <ResponsiveContainer width="100%" height={260}>
              <LineChart data={stats.monthlyProfitData} margin={{ left: -10 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.06)" />
                <XAxis dataKey="name" stroke="var(--text-muted)" tick={{ fontSize: 11 }} />
                <YAxis stroke="var(--text-muted)" tick={{ fontSize: 11 }} />
                <Tooltip content={<CustomTooltip />} />
                <Line type="monotone" dataKey="profit" stroke="#00d2ff" strokeWidth={2.5} dot={{ r: 4, fill: '#00d2ff' }} activeDot={{ r: 7 }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Alert Lists */}
        <div className="alerts-grid">
          <div className="chart-card">
            <h3 style={{ color: '#f5a623' }}>⚠️ Low Stock Alerts</h3>
            {stats.lowStockList.length === 0
              ? <p style={{ color: 'var(--text-muted)', fontSize: '0.88rem' }}>All items are well stocked 👍</p>
              : stats.lowStockList.map(p => (
                <div key={p._id} className="alert-list-item">
                  <span style={{ fontSize: '0.88rem' }}>{p.name}</span>
                  <span className="badge badge-warning">Qty: {p.quantity}</span>
                </div>
              ))
            }
          </div>

          <div className="chart-card">
            <h3 style={{ color: '#ff5b5b' }}>📅 Expiring Soon (30 days)</h3>
            {stats.expiringSoonList.length === 0
              ? <p style={{ color: 'var(--text-muted)', fontSize: '0.88rem' }}>No items expiring soon 👍</p>
              : stats.expiringSoonList.map(p => (
                <div key={p._id} className="alert-list-item">
                  <span style={{ fontSize: '0.88rem' }}>{p.name}</span>
                  <span className="badge badge-danger">{new Date(p.expiryDate).toLocaleDateString()}</span>
                </div>
              ))
            }
          </div>
        </div>
      </div>
    </div>
  );
}

export default Dashboard;
