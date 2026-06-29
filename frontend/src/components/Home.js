import React from 'react';
import { Link } from 'react-router-dom';
import TopNavbar from './TopNavbar';

const features = [
  { icon: '🧾', title: 'Smart Billing',      desc: 'Generate instant invoices with tax, discounts & multiple payment modes.' },
  { icon: '📦', title: 'Inventory Control',  desc: 'Track stock levels, get low-stock alerts and manage expiry dates.' },
  { icon: '📊', title: 'Rich Reports',       desc: 'Monthly income, expense and profit reports downloadable as Excel.' },
  { icon: '🔐', title: 'Role-Based Access',  desc: 'Admin and staff roles with granular permission control.' },
];

function Home() {
  return (
    <div className="home-container">
      {/* Animated background */}
      <div className="home-bg-anim" />
      <TopNavbar />

      {/* Hero */}
      <div className="home-badge">✦ Supermarket Management System</div>

      <h1 className="home-title">
        Run Your Store<br />
        <span className="gradient-text">Smarter & Faster</span>
      </h1>

      <p className="home-subtitle">
        All-in-one billing, inventory, and reporting platform built for modern supermarkets.
        Secure, real-time, and beautifully simple.
      </p>

      <div className="home-cta">
        <Link to="/signup" className="btn btn-lg">Get Started Free →</Link>
        <Link to="/login"  className="btn btn-ghost btn-lg">Log In</Link>
      </div>

      {/* Feature cards */}
      <div className="home-features">
        {features.map((f) => (
          <div key={f.title} className="feature-card">
            <div className="icon">{f.icon}</div>
            <h4>{f.title}</h4>
            <p>{f.desc}</p>
          </div>
        ))}
      </div>
    </div>
  );
}

export default Home;
