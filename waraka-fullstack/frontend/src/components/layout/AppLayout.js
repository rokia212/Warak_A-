import React, { useState } from 'react';
import { Outlet, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import './AppLayout.css';

const NAV_ITEMS = [
  { path: '/dashboard',    icon: '◈', label: 'Dashboard' },
  { path: '/tasks',        icon: '✦', label: 'Tasks' },
  { path: '/habits',       icon: '◎', label: 'Habits' },
  { path: '/performance',  icon: '◰', label: 'Performance' },
  { path: '/competitions', icon: '⬟', label: 'Compete' },
  { path: '/communities',  icon: '⬡', label: 'Community' },
];

export default function AppLayout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [collapsed, setCollapsed] = useState(false);

  const handleLogout = async () => {
    await logout();
    navigate('/');
  };

  const initials = user ? (user.first_name?.[0] || user.username?.[0] || 'W').toUpperCase() : 'W';

  return (
    <div className={`app-shell${collapsed ? ' collapsed' : ''}`}>
      <aside className="sidebar">
        <div className="sidebar__top">
          <NavLink to="/" className="sidebar__logo">
            <span className="sidebar__logo-icon">⬡</span>
            {!collapsed && <span className="sidebar__logo-text">Waraka</span>}
          </NavLink>
          <button className="sidebar__collapse-btn" onClick={() => setCollapsed(c => !c)}>
            {collapsed ? '›' : '‹'}
          </button>
        </div>

        {!collapsed && <span className="sidebar__section-label">Navigation</span>}

        <nav className="sidebar__nav">
          {NAV_ITEMS.map(({ path, icon, label }) => (
            <NavLink
              key={path}
              to={path}
              className={({ isActive }) => `sidebar__item${isActive ? ' active' : ''}`}
            >
              <span className="sidebar__item-icon">{icon}</span>
              {!collapsed && <span className="sidebar__item-label">{label}</span>}
            </NavLink>
          ))}
        </nav>

        <div className="sidebar__bottom">
          <NavLink
            to="/settings"
            className={({ isActive }) => `sidebar__item${isActive ? ' active' : ''}`}
          >
            <span className="sidebar__item-icon">⚙</span>
            {!collapsed && <span className="sidebar__item-label">Settings</span>}
          </NavLink>

          {!collapsed && user && (
            <div className="sidebar__user">
              <div className="sidebar__user-avatar">{initials}</div>
              <div className="sidebar__user-info">
                <span className="sidebar__user-name">{user.first_name || user.username}</span>
                <span className="sidebar__user-level">
                  Lv {user.level} · {user.level_title}
                </span>
              </div>
              <button className="sidebar__logout-btn" onClick={handleLogout} title="Logout">↩</button>
            </div>
          )}
        </div>
      </aside>

      <main className="app-main">
        <Outlet />
      </main>
    </div>
  );
}
