import React from 'react';
import { Link } from 'react-router-dom';

function Dashboard() {
  const role = localStorage.getItem('role');
  return (
    <div>
      <nav>
        <Link to='/products'>Products</Link>
        <Link to='/billing'>Billing</Link>
        <Link to='/reports'>Reports</Link>
        <span style={{ float: 'right' }}>Role: {role}</span>
      </nav>
      <div className='container'>
        <h2>Dashboard</h2>
        <p>Welcome to Smart Inventory & Billing System.</p>
      </div>
    </div>
  );
}

export default Dashboard;
