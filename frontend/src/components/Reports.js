import React, { useEffect, useState } from 'react';
import TopNavbar from './TopNavbar';
import axios from 'axios';

function Reports() {
  const [selectedMonth, setSelectedMonth] = useState(new Date().toISOString().slice(0, 7)); // YYYY-MM
  const [summary, setSummary] = useState({ totalIncome: 0, totalExpense: 0, netProfit: 0 });
  const [reportData, setReportData] = useState([]);
  const [loading, setLoading] = useState(false);
  const token = localStorage.getItem('token');

  const fetchReport = async () => {
    setLoading(true);
    try {
      const authHeader = { headers: { Authorization: `Bearer ${token}` } };

      const [incomeRes, expenseRes, summaryRes] = await Promise.all([
        axios.get(`/api/reports/monthly-income?month=${selectedMonth}`, authHeader),
        axios.get(`/api/reports/monthly-expense?month=${selectedMonth}`, authHeader),
        axios.get(`/api/reports/monthly-summary?month=${selectedMonth}`, authHeader)
      ]);

      setSummary(summaryRes.data);

      // Combine income and expenses for the preview table
      const incomeTable = incomeRes.data.bills.map(b => ({
        date: new Date(b.createdAt).toLocaleDateString(),
        description: `Bill #${b._id.slice(-6)}`,
        category: 'Income',
        paymentMode: b.paymentMode,
        amount: b.finalAmount,
        type: 'income'
      }));

      const expenseTable = expenseRes.data.expenses.map(e => ({
        date: new Date(e.date).toLocaleDateString(),
        description: e.description,
        category: e.category,
        paymentMode: 'N/A',
        amount: e.amount,
        type: 'expense'
      }));

      setReportData([...incomeTable, ...expenseTable].sort((a, b) => new Date(b.date) - new Date(a.date)));
      setLoading(false);
    } catch (err) {
      console.error(err);
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchReport();
  }, []);

  const handleDownloadExcel = async () => {
    try {
      const res = await axios.get(`/api/reports/download-excel?month=${selectedMonth}`, {
        headers: { Authorization: `Bearer ${token}` },
        responseType: 'blob'
      });

      const url = window.URL.createObjectURL(new Blob([res.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `Monthly_Report_${selectedMonth}.xlsx`);
      document.body.appendChild(link);
      link.click();
      link.parentNode.removeChild(link);
    } catch (err) {
      console.error(err);
      alert('Failed to download report');
    }
  };

  return (
    <div className='dashboard-page'>
      <TopNavbar />
      <div className='container' style={{ background: 'rgba(255, 255, 255, 0.1)', backdropFilter: 'blur(10px)', width: '95%', maxWidth: '1200px' }}>
        <h2>Financial Reports</h2>

        {/* Controls */}
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '20px', alignItems: 'flex-end', marginBottom: '30px', background: 'rgba(0,0,0,0.2)', padding: '20px', borderRadius: '12px' }}>
          <div>
            <label style={{ display: 'block', marginBottom: '8px' }}>Select Month</label>
            <input
              type="month"
              value={selectedMonth}
              onChange={(e) => setSelectedMonth(e.target.value)}
              style={{ width: '200px', margin: 0 }}
            />
          </div>
          <button className='btn' onClick={fetchReport} disabled={loading}>Generate Report</button>
          <button className='btn' style={{ background: '#4facfe' }} onClick={handleDownloadExcel}>Download Excel</button>
        </div>

        {/* Summary Cards */}
        <div className='dashboard-grid'>
          <div className='stat-card' style={{ borderLeft: '4px solid #43cea2' }}>
            <h3>Total Income</h3>
            <p>₹{summary.totalIncome.toFixed(2)}</p>
          </div>
          <div className='stat-card' style={{ borderLeft: '4px solid #ff5858' }}>
            <h3>Total Expense</h3>
            <p>₹{summary.totalExpense.toFixed(2)}</p>
          </div>
          <div className='stat-card' style={{ borderLeft: `4px solid ${summary.netProfit >= 0 ? '#4facfe' : '#f09819'}` }}>
            <h3>Net Profit / Loss</h3>
            <p>₹{summary.netProfit.toFixed(2)}</p>
          </div>
        </div>

        {/* Add Expense Form */}
        <div style={{ background: 'rgba(255,255,255,0.05)', padding: '20px', borderRadius: '12px', marginBottom: '40px' }}>
          <h3>Record New Expense</h3>
          <form style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '10px' }}
            onSubmit={async (e) => {
              e.preventDefault();
              const formData = new FormData(e.target);
              const data = {
                category: formData.get('category'),
                description: formData.get('description'),
                amount: Number(formData.get('amount')),
                date: new Date().toISOString()
              };
              try {
                await axios.post('/api/reports/expense', data, { headers: { Authorization: `Bearer ${token}` } });
                e.target.reset();
                fetchReport();
                alert('Expense recorded!');
              } catch (err) {
                alert('Error recording expense');
              }
            }}>
            <input name='category' placeholder='Category (e.g. Rent, Salary)' required />
            <input name='description' placeholder='Description' required />
            <input name='amount' type='number' placeholder='Amount (₹)' required />
            <button className='btn' type='submit'>Add Expense</button>
          </form>
        </div>

        {/* Preview Table */}
        <div style={{ marginTop: '40px' }}>
          <h3>Report Preview</h3>
          <div style={{ maxHeight: '500px', overflowY: 'auto' }}>
            <table width='100%'>
              <thead>
                <tr>
                  <th>Date</th>
                  <th>Description</th>
                  <th>Category</th>
                  <th>Payment Mode</th>
                  <th>Amount (₹)</th>
                </tr>
              </thead>
              <tbody>
                {reportData.map((row, idx) => (
                  <tr key={idx} style={{ background: row.type === 'expense' ? 'rgba(255, 88, 88, 0.1)' : 'inherit' }}>
                    <td>{row.date}</td>
                    <td>{row.description}</td>
                    <td>{row.category}</td>
                    <td>{row.paymentMode}</td>
                    <td style={{ textAlign: 'right', fontWeight: 'bold', color: row.type === 'expense' ? '#ff5858' : '#43cea2' }}>
                      {row.type === 'expense' ? '-' : '+'}₹{row.amount.toFixed(2)}
                    </td>
                  </tr>
                ))}
                {reportData.length === 0 && !loading && (
                  <tr><td colSpan="5" style={{ textAlign: 'center' }}>No transactions found for this month.</td></tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Reports;
