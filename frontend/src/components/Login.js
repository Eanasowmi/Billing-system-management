import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';

function Login() {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    try {
      const res = await fetch('/api/users/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, password }),
      });
      const data = await res.json();
      if (res.ok) {
        localStorage.setItem('token', data.token);
        localStorage.setItem('role', data.role);
        navigate('/dashboard');
      } else {
        setError(data.message);
      }
    } catch {
      setError('Server error');
    }
  };

  return (
    <div className='container home-bg'>
      <h2>Login</h2>
      {error && <div className='alert'>{error}</div>}
      <form onSubmit={handleSubmit}>
        <input placeholder='Username' value={username} onChange={e => setUsername(e.target.value)} />
        <input type='password' placeholder='Password' value={password} onChange={e => setPassword(e.target.value)} />
        <button className='btn' type='submit'>Login</button>
      </form>
    </div>
  );
}

export default Login;
