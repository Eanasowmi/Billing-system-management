import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';

function Signup() {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState('staff');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    try {
      const res = await fetch('/api/users/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, password, role }),
      });
      const data = await res.json();
      if (res.ok) {
        setSuccess('Registration successful! You can now log in.');
        setTimeout(() => navigate('/login'), 1500);
      } else {
        setError(data.message);
      }
    } catch {
      setError('Server error');
    }
  };

  return (
    <div className='container' style={{ minHeight: '500px', display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center' }}>
      <h2>Sign Up</h2>
      {error && <div className='alert'>{error}</div>}
      {success && <div className='alert' style={{ background: 'linear-gradient(90deg, #43cea2 0%, #185a9d 100%)' }}>{success}</div>}
      <form onSubmit={handleSubmit} style={{ width: '100%', maxWidth: 400 }}>
        <input placeholder='Username' value={username} onChange={e => setUsername(e.target.value)} />
        <input type='password' placeholder='Password' value={password} onChange={e => setPassword(e.target.value)} />
        <select value={role} onChange={e => setRole(e.target.value)}>
          <option value='staff'>Staff</option>
          <option value='admin'>Admin</option>
        </select>
        <button className='btn' type='submit'>Sign Up</button>
      </form>
    </div>
  );
}

export default Signup;
