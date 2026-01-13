import React from 'react';
import { Link } from 'react-router-dom';
import TopNavbar from './TopNavbar';

function Home() {
  return (
    <div className='home-container'>
      <TopNavbar />

      {/* Existing content wrapped in container for styling consistency, or remove container if full page desire. 
          Keeping container but removing background/styles that conflict with new design if needed. 
          Actually, let's keep the content clean. */}

      <div style={{ textAlign: 'center', zIndex: 1, padding: '20px' }}>
        <h1 style={{ fontSize: '3.5rem', marginBottom: 20, color: '#fff', textShadow: '2px 2px 10px rgba(0,0,0,0.5)' }}>
          Smart Inventory & Billing System
        </h1>
        <p style={{ fontSize: '1.4rem', color: '#eee', maxWidth: 700, margin: '0 auto 40px', textShadow: '1px 1px 5px rgba(0,0,0,0.5)' }}>
          Manage your supermarket's inventory, billing, and reporting with ease. Secure, fast, and user-friendly for both staff and admin.
        </p>
        <div style={{ display: 'flex', gap: '20px', justifyContent: 'center' }}>
          <Link to='/signup' className='btn' style={{ fontSize: '1.2rem', padding: '16px 40px' }}>Sign Up</Link>
          <Link to='/login' className='btn' style={{ fontSize: '1.2rem', padding: '16px 40px' }}>Login</Link>
        </div>
      </div>
    </div>
  );
}

export default Home;
