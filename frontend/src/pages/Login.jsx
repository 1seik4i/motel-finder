import React from 'react';
import { Lock, Mail, Sparkles } from 'lucide-react';
import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import axiosClient from '../api/axiosClient.js';

function Login() {
  const navigate = useNavigate();
  const [form, setForm] = useState({ email: '', password: '' });
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (event) => {
    event.preventDefault();
    setMessage('');
    setLoading(true);

    try {
      const { data } = await axiosClient.post('/auth/login', form);
      sessionStorage.setItem('token', data.token);
      sessionStorage.setItem('user', JSON.stringify(data.user));
      if (data.user.role === 'admin') {
        navigate('/admin/dashboard');
        return;
      }

      if (data.user.role === 'host') {
        navigate('/host/dashboard');
        return;
      }

      navigate('/');
    } catch (error) {
      setMessage(error.response?.data?.message || 'Login failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="auth-page">
      <section className="auth-visual login-visual">
        <div className="floating-badge">
          <Sparkles size={24} />
          <div>
            <span>Top rated</span>
            <strong>The Emerald Suite</strong>
          </div>
        </div>
        <div className="auth-copy">
          <span>Signature spaces</span>
          <h1>Find your inner sanctuary.</h1>
          <p>Curated living experiences designed for quiet stays and memorable vistas.</p>
        </div>
      </section>
      <section className="auth-form-panel">
        <Link to="/" className="auth-brand">
          <Sparkles size={24} />
          Hearth & Veridian
        </Link>
        <h2>Welcome back</h2>
        <p>Please enter your details to return to your sanctuary.</p>
        <form onSubmit={handleSubmit} className="auth-form">
          <label>
            Email Address
            <span className="input-shell">
              <Mail size={20} />
              <input
                type="email"
                placeholder="name@sanctuary.com"
                value={form.email}
                onChange={(event) => setForm({ ...form, email: event.target.value })}
                required
              />
            </span>
          </label>
          <label>
            Password
            <span className="input-shell">
              <Lock size={20} />
              <input
                type="password"
                placeholder="••••••••"
                value={form.password}
                onChange={(event) => setForm({ ...form, password: event.target.value })}
                required
              />
            </span>
          </label>
          <label className="check-row">
            <input type="checkbox" />
            <span>Remember this device</span>
          </label>
          {message && <p className="form-message">{message}</p>}
          <button className="auth-submit" disabled={loading}>
            {loading ? 'Signing in...' : 'Enter Sanctuary'}
          </button>
        </form>
        <p className="auth-switch">New to Hearth & Veridian? <strong>Create an account</strong></p>
        <div className="role-help">
          <strong>Role routing</strong>
          <span>guest: trang đặt phòng</span>
          <span>host: dashboard chủ nhà</span>
          <span>admin: dashboard quản trị toàn hệ thống</span>
        </div>
      </section>
    </main>
  );
}

export default Login;
