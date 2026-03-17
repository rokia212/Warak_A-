import React, { useState, useEffect } from 'react';
import { Outlet, Link, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import './PublicLayout.css';

export default function PublicLayout() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener('scroll', onScroll);
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <div className="public-shell">
      <header className={`navbar${scrolled ? ' scrolled' : ''}`}>
        <div className="navbar__inner">
          <Link to="/" className="navbar__logo">
            <span className="navbar__logo-icon">⬡</span>
            <span className="navbar__logo-text">Waraka</span>
          </Link>

          <nav className="navbar__links">
            <NavLink to="/"       className={({isActive}) => `navbar__link${isActive?' active':''}`}>Home</NavLink>
            <NavLink to="/about"  className={({isActive}) => `navbar__link${isActive?' active':''}`}>About</NavLink>
            <NavLink to="/team"   className={({isActive}) => `navbar__link${isActive?' active':''}`}>Team</NavLink>
          </nav>

          <div className="navbar__actions">
            {user ? (
              <button className="btn btn--primary btn--sm" onClick={() => navigate('/dashboard')}>
                Open App →
              </button>
            ) : (
              <>
                <Link to="/login" className="btn btn--ghost btn--sm">Sign In</Link>
                <Link to="/register" className="btn btn--primary btn--sm">Get Started Free</Link>
              </>
            )}
          </div>

          <button className="navbar__burger" onClick={() => setMobileOpen(o => !o)}>
            <span /><span /><span />
          </button>
        </div>

        {mobileOpen && (
          <div className="navbar__mobile">
            <NavLink to="/"       onClick={() => setMobileOpen(false)}>Home</NavLink>
            <NavLink to="/about"  onClick={() => setMobileOpen(false)}>About</NavLink>
            <NavLink to="/team"   onClick={() => setMobileOpen(false)}>Team</NavLink>
            <NavLink to="/login"  onClick={() => setMobileOpen(false)}>Sign In</NavLink>
            <NavLink to="/register" onClick={() => setMobileOpen(false)}>Get Started</NavLink>
          </div>
        )}
      </header>

      <main className="public-main">
        <Outlet />
      </main>

      <footer className="footer">
        <div className="footer__inner">
          <div className="footer__brand">
            <span className="footer__logo">⬡ Waraka</span>
            <p className="footer__tagline">The student productivity platform that defeats procrastination through gamification, habits, and AI coaching.</p>
          </div>
          <div className="footer__links">
            <div className="footer__col">
              <span className="footer__col-title">Platform</span>
              <Link to="/dashboard">Dashboard</Link>
              <Link to="/tasks">Tasks</Link>
              <Link to="/habits">Habits</Link>
              <Link to="/performance">Performance</Link>
            </div>
            <div className="footer__col">
              <span className="footer__col-title">Company</span>
              <Link to="/about">About</Link>
              <Link to="/team">Team</Link>
            </div>
            <div className="footer__col">
              <span className="footer__col-title">Account</span>
              <Link to="/login">Sign In</Link>
              <Link to="/register">Register</Link>
            </div>
          </div>
        </div>
        <div className="footer__bottom">
          <span>© {new Date().getFullYear()} Waraka. Built for students, by students.</span>
        </div>
      </footer>
    </div>
  );
}
