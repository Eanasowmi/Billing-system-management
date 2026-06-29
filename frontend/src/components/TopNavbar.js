import React from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';

function TopNavbar() {
  const navigate = useNavigate();
  const location = useLocation();
  const token = localStorage.getItem('token');
  const role = localStorage.getItem('role');

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('role');
    navigate('/login');
  };

  const isActive = (path) => location.pathname === path;

  return (
    <div className="top-navbar">
      {/* Brand */}
      <Link to="/" className="nav-brand">⚡ BillSync</Link>

      {/* Nav Links */}
      <div className="nav-links">
        {token ? (
          <>
            <Link to="/dashboard" className={`top-nav-link${isActive('/dashboard') ? ' active' : ''}`}>Dashboard</Link>
            <Link to="/products"  className={`top-nav-link${isActive('/products')  ? ' active' : ''}`}>Products</Link>
            <Link to="/billing"   className={`top-nav-link${isActive('/billing')   ? ' active' : ''}`}>Billing</Link>
            <Link to="/reports"   className={`top-nav-link${isActive('/reports')   ? ' active' : ''}`}>Reports</Link>
          </>
        ) : (
          <>
            <Link to="/login"  className={`top-nav-link${isActive('/login')  ? ' active' : ''}`}>Log In</Link>
            <Link to="/signup" className={`top-nav-link${isActive('/signup') ? ' active' : ''}`}>Sign Up</Link>
          </>
        )}
      </div>

      {/* Right side */}
      <div className="nav-right">
        {role && <span className="nav-role-badge">👤 {role}</span>}
        <select className="lang-dropdown" defaultValue="English">
          <option value="English">EN</option>
          <option value="Hindi">HI</option>
        </select>
        {token && (
          <button onClick={handleLogout} className="btn btn-ghost btn-sm" style={{ borderRadius: '99px' }}>
            Logout
          </button>
        )}
      </div>
    </div>
  );
}

export default TopNavbar;
