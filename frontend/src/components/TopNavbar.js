import React from 'react';
import { Link, useNavigate } from 'react-router-dom';

function TopNavbar() {
    const navigate = useNavigate();
    const token = localStorage.getItem('token');
    const role = localStorage.getItem('role');

    const handleLogout = () => {
        localStorage.removeItem('token');
        localStorage.removeItem('role');
        navigate('/login');
    };

    return (
        <div className="top-navbar">
            <div className="nav-links">
                <Link to="/" className="top-nav-link">Home</Link>
                {token ? (
                    <>
                        <Link to="/dashboard" className="top-nav-link">Dashboard</Link>
                        <Link to="/products" className="top-nav-link">Products</Link>
                        <Link to="/billing" className="top-nav-link">Billing</Link>
                        <Link to="/reports" className="top-nav-link">Reports</Link>
                        <button
                            onClick={handleLogout}
                            className="top-nav-link"
                            style={{ background: 'none', border: 'none', cursor: 'pointer', font: 'inherit' }}
                        >
                            Logout
                        </button>
                    </>
                ) : (
                    <>
                        <Link to="/login" className="top-nav-link">Log In</Link>
                        <Link to="/signup" className="top-nav-link">Sign Up</Link>
                    </>
                )}
            </div>
            <div className="language-selector">
                <span className="lang-label" style={{ marginRight: '8px' }}>Role: {role || 'Guest'}</span>
                <select className="lang-dropdown" defaultValue="English">
                    <option value="English">English</option>
                    <option value="Hindi">Hindi</option>
                </select>
            </div>
        </div>
    );
}

export default TopNavbar;
