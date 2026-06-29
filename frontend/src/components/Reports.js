import React, { useEffect, useState } from 'react';
import TopNavbar from './TopNavbar';
import axios from 'axios';

function Reports() {
  const [selectedMonth, setSelectedMonth] = useState(new Date().toISOString().slice(0, 7));
  const [summary,  setSummary]  = useState({ totalIncome: 0, totalExpense: 0, netProfit: 0 });
  const [reportData, setReport] = useState([]);
  const [loading,  setLoading]  = useState(false);
  const [pageError,setPageError]= useState('');
  const [expForm,  setExpForm]  = useState({ category: '', description: '', amount: '' });
  const [expAlert, setExpAlert] = useState('');
  const token = localStorage.getItem('token');

  const fetchReport = async () => {
    setLoading(true);
    try {
      const auth = { headers: { Authorization: `Bearer ${token}` } };
      const [incRes, expRes, sumRes] = await Promise.all([
        axios.get(`/api/reports/monthly-income?month=${selectedMonth}`,  auth),
        axios.get(`/api/reports/monthly-expense?month=${selectedMonth}`, auth),
        axios.get(`/api/reports/monthly-summary?month=${selectedMonth}`, auth),
      ]);
      setSummary(sumRes.data);

      const incRows = incRes.data.bills.map(b => ({
        date: new Date(b.createdAt).toLocaleDateString(),
        description: `Bill #${b._id.slice(-6)}`,
        category: 'Sales Income',
        paymentMode: b.paymentMode,
        amount: b.finalAmount,
        type: 'income',
      }));

      const expRows = expRes.data.expenses.map(e => ({
        date: new Date(e.date).toLocaleDateString(),
        description: e.description,
        category: e.category,
        paymentMode: '—',
        amount: e.amount,
        type: 'expense',
      }));

      setReport([...incRows, ...expRows].sort((a, b) => new Date(b.date) - new Date(a.date)));
    } catch (err) {
      console.error(err);
      const status = err.response?.status;
      if (status === 403) setPageError('Access denied: you do not have permission to view reports.');
      else if (status === 401) setPageError('Session expired. Please log in again.');
      else setPageError('Failed to load report. Is the backend running?');
    } finally {
      setLoading(false);
    }
  };

  // Re-fetch automatically whenever selected month changes
  useEffect(() => { fetchReport(); }, [selectedMonth]);

  const handleDownloadExcel = async () => {
    try {
      const res = await axios.get(`/api/reports/download-excel?month=${selectedMonth}`, {
        headers: { Authorization: `Bearer ${token}` },
        responseType: 'blob',
      });
      const url  = window.URL.createObjectURL(new Blob([res.data]));
      const link = document.createElement('a');
      link.href  = url;
      link.setAttribute('download', `Report_${selectedMonth}.xlsx`);
      document.body.appendChild(link);
      link.click();
      link.parentNode.removeChild(link);
    } catch {
      alert('Failed to download report');
    }
  };

  const handleAddExpense = async e => {
    e.preventDefault();
    try {
      await axios.post('/api/reports/expense', {
        category:    expForm.category,
        description: expForm.description,
        amount:      Number(expForm.amount),
        date:        new Date().toISOString(),
      }, { headers: { Authorization: `Bearer ${token}` } });
      setExpForm({ category: '', description: '', amount: '' });
      setExpAlert('Expense recorded successfully!');
      setTimeout(() => setExpAlert(''), 3000);
      fetchReport();
    } catch {
      setExpAlert('error');
    }
  };

  const summaryCards = [
    { icon: '📈', label: 'Total Income',   value: `₹${summary.totalIncome.toFixed(2)}`,  accent: '#00c48c', cls: 'success' },
    { icon: '📉', label: 'Total Expense',  value: `₹${summary.totalExpense.toFixed(2)}`, accent: '#ff5b5b', cls: 'danger'  },
    {
      icon: summary.netProfit >= 0 ? '💹' : '⚠️',
      label: 'Net Profit / Loss',
      value: `₹${summary.netProfit.toFixed(2)}`,
      accent: summary.netProfit >= 0 ? '#00d2ff' : '#f5a623',
      cls: summary.netProfit >= 0 ? 'success' : 'warning',
    },
  ];

  return (
    <div className="page-wrapper">
      <div className="page-bg" />
      <TopNavbar />

      <div className="page-content">
        <div className="page-title">
          <div className="page-title-icon">📋</div>
          <div>
            <h2>Financial Reports</h2>
            <p>Monthly income, expenses and profit analysis</p>
          </div>
        </div>

        {pageError && <div className="alert alert-error">⚠ {pageError}</div>}

        {/* Controls */}
        <div className="report-controls">
          <div className="form-group" style={{ marginBottom: 0 }}>
            <label>Select Month</label>
            <input
              id="report-month"
              type="month"
              value={selectedMonth}
              onChange={e => setSelectedMonth(e.target.value)}
              style={{ width: 200 }}
            />
          </div>
          <button id="generate-report" className="btn" onClick={fetchReport} disabled={loading}>
            {loading ? 'Loading…' : '📊 Generate Report'}
          </button>
          <button id="download-excel" className="btn" style={{ background: 'linear-gradient(135deg,#00c48c,#00a86b)' }} onClick={handleDownloadExcel}>
            ⬇ Download Excel
          </button>
        </div>

        {/* Summary Cards */}
        <div className="stat-grid" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))' }}>
          {summaryCards.map(c => (
            <div key={c.label} className="stat-card">
              <div className="stat-icon">{c.icon}</div>
              <h3>{c.label}</h3>
              <p style={{ color: c.accent }}>{c.value}</p>
            </div>
          ))}
        </div>

        {/* Add Expense */}
        <div className="expense-form-card">
          <h3 style={{ fontSize: '0.85rem', textTransform: 'uppercase', letterSpacing: '0.07em', color: 'var(--text-secondary)', marginBottom: 16 }}>
            + Record Expense
          </h3>
          {expAlert && <div className="alert alert-success">✓ {expAlert}</div>}
          <form onSubmit={handleAddExpense}>
            <div className="form-grid">
              <div className="form-group" style={{ marginBottom: 0 }}>
                <label>Category</label>
                <input
                  id="exp-category"
                  placeholder="e.g. Rent, Salary"
                  value={expForm.category}
                  onChange={e => setExpForm({ ...expForm, category: e.target.value })}
                  required
                />
              </div>
              <div className="form-group" style={{ marginBottom: 0 }}>
                <label>Description</label>
                <input
                  id="exp-description"
                  placeholder="Brief description"
                  value={expForm.description}
                  onChange={e => setExpForm({ ...expForm, description: e.target.value })}
                  required
                />
              </div>
              <div className="form-group" style={{ marginBottom: 0 }}>
                <label>Amount (₹)</label>
                <input
                  id="exp-amount"
                  type="number"
                  placeholder="0.00"
                  value={expForm.amount}
                  onChange={e => setExpForm({ ...expForm, amount: e.target.value })}
                  required
                />
              </div>
              <div style={{ display: 'flex', alignItems: 'flex-end' }}>
                <button id="exp-submit" className="btn" type="submit" style={{ width: '100%' }}>Add Expense</button>
              </div>
            </div>
          </form>
        </div>

        {/* Report Table */}
        <h3 style={{ fontSize: '0.85rem', textTransform: 'uppercase', letterSpacing: '0.07em', color: 'var(--text-secondary)', marginBottom: 12 }}>
          Transactions — {selectedMonth}
        </h3>
        <div className="table-wrapper">
          <table>
            <thead>
              <tr>
                <th>Date</th>
                <th>Description</th>
                <th>Category</th>
                <th>Payment</th>
                <th style={{ textAlign: 'right' }}>Amount (₹)</th>
              </tr>
            </thead>
            <tbody>
              {loading && (
                <tr><td colSpan={5} style={{ textAlign: 'center', padding: 40 }}><div className="spinner" style={{ margin: '0 auto' }} /></td></tr>
              )}
              {!loading && reportData.map((row, idx) => (
                <tr key={idx}>
                  <td style={{ color: 'var(--text-secondary)', fontSize: '0.85rem' }}>{row.date}</td>
                  <td>{row.description}</td>
                  <td><span className={`badge badge-${row.type === 'income' ? 'success' : 'danger'}`}>{row.category}</span></td>
                  <td style={{ color: 'var(--text-secondary)' }}>{row.paymentMode}</td>
                  <td style={{ textAlign: 'right', fontWeight: 700, color: row.type === 'income' ? 'var(--success)' : 'var(--danger)' }}>
                    {row.type === 'income' ? '+' : '−'}₹{row.amount.toFixed(2)}
                  </td>
                </tr>
              ))}
              {!loading && reportData.length === 0 && (
                <tr><td colSpan={5} style={{ textAlign: 'center', padding: 40, color: 'var(--text-muted)' }}>No transactions found for this month.</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

export default Reports;
