import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';
import './Auth.css';

export default function Register() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ email: '', username: '', first_name: '', last_name: '', password: '', password2: '' });
  const [loading, setLoading] = useState(false);

  const handleChange = e => setForm(f => ({ ...f, [e.target.name]: e.target.value }));

  const handleSubmit = async e => {
    e.preventDefault();
    if (form.password !== form.password2) { toast.error('Passwords do not match'); return; }
    setLoading(true);
    try {
      await register(form);
      toast.success('Account created! Let\'s study smarter. 🚀');
      navigate('/dashboard');
    } catch (err) {
      const errors = err.response?.data;
      if (errors) {
        const first = Object.values(errors)[0];
        toast.error(Array.isArray(first) ? first[0] : first);
      } else {
        toast.error('Registration failed. Please try again.');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-orb auth-orb--1" />
      <div className="auth-orb auth-orb--2" />
      <div className="auth-grid" />

      <div className="auth-card auth-card--wide animate-fade-up">
        <div className="auth-logo">
          <span className="auth-logo__icon">⬡</span>
          <span className="auth-logo__text">Waraka</span>
        </div>

        <h1 className="auth-title">Create your account</h1>
        <p className="auth-sub">Join 12,000+ students studying smarter</p>

        <form className="auth-form" onSubmit={handleSubmit}>
          <div className="auth-form__row">
            <div className="input-group">
              <label>First Name</label>
              <input className="input" name="first_name" value={form.first_name} onChange={handleChange} placeholder="Alex" />
            </div>
            <div className="input-group">
              <label>Last Name</label>
              <input className="input" name="last_name" value={form.last_name} onChange={handleChange} placeholder="Chen" />
            </div>
          </div>

          <div className="input-group">
            <label>Username</label>
            <input className="input" name="username" value={form.username} onChange={handleChange} placeholder="alex_chen" required />
          </div>

          <div className="input-group">
            <label>Email Address</label>
            <input className="input" type="email" name="email" value={form.email} onChange={handleChange} placeholder="you@example.com" required />
          </div>

          <div className="auth-form__row">
            <div className="input-group">
              <label>Password</label>
              <input className="input" type="password" name="password" value={form.password} onChange={handleChange} placeholder="Min. 8 characters" required minLength={8} />
            </div>
            <div className="input-group">
              <label>Confirm Password</label>
              <input className="input" type="password" name="password2" value={form.password2} onChange={handleChange} placeholder="Repeat password" required />
            </div>
          </div>

          <button type="submit" className="btn btn--primary btn--full btn--lg" disabled={loading}>
            {loading ? <span className="spinner" /> : 'Create Account →'}
          </button>
        </form>

        <p className="auth-footer-link">
          Already have an account? <Link to="/login">Sign in</Link>
        </p>
      </div>
    </div>
  );
}
