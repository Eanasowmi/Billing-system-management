import React, { useEffect, useState } from 'react';

function Reports() {
  const [daily, setDaily] = useState({});
  const [monthly, setMonthly] = useState({});
  const [mostSold, setMostSold] = useState([]);
  const token = localStorage.getItem('token');

  useEffect(() => {
    fetch('/api/reports/daily-sales', { headers: { Authorization: `Bearer ${token}` } })
      .then(res => res.json()).then(setDaily);
    fetch('/api/reports/monthly-sales', { headers: { Authorization: `Bearer ${token}` } })
      .then(res => res.json()).then(setMonthly);
    fetch('/api/reports/most-sold', { headers: { Authorization: `Bearer ${token}` } })
      .then(res => res.json()).then(setMostSold);
  }, []);

  return (
    <div className='container'>
      <h2>Reports</h2>
      <div>
        <h3>Daily Sales</h3>
        <div>Total: ${daily.totalSales || 0}</div>
      </div>
      <div>
        <h3>Monthly Sales</h3>
        <div>Total: ${monthly.totalSales || 0}</div>
      </div>
      <div>
        <h3>Most Sold Products</h3>
        <ul>
          {mostSold.map((item, idx) => (
            <li key={idx}>{item.product?.name} - Qty: {item.quantity}</li>
          ))}
        </ul>
      </div>
      {/* Simple chart placeholder */}
      <div style={{ marginTop: 24 }}>
        <h3>Charts (Sample)</h3>
        <div style={{ background: '#e3f2fd', padding: 16, borderRadius: 8 }}>
          <p>Charts can be added here using chart libraries (e.g., Chart.js, Recharts).</p>
        </div>
      </div>
    </div>
  );
}

export default Reports;
