import React from 'react';
import { Bell, CircleUserRound, Home, LayoutDashboard, ShieldCheck } from 'lucide-react';
import { NavLink, Outlet } from 'react-router-dom';

function Layout() {
  const user = JSON.parse(localStorage.getItem('user') || 'null');

  return (
    <div className="app-shell">
      <header className="topbar">
        <NavLink to="/" className="brand">Sanctuary</NavLink>
        <nav className="nav-links" aria-label="Main navigation">
          <NavLink to="/">Home</NavLink>
          <NavLink to="/search">Search stays</NavLink>
          <a href="#destinations">Destinations</a>
          <NavLink to="/host/dashboard">Hosting</NavLink>
          {user?.role === 'admin' && <NavLink to="/admin/dashboard">Admin</NavLink>}
        </nav>
        <div className="top-actions">
          {user?.role && (
            <span className={`role-pill role-${user.role}`}>
              {user.role === 'admin' ? <ShieldCheck size={16} /> : <LayoutDashboard size={16} />}
              {user.role}
            </span>
          )}
          <NavLink to="/host/dashboard" className="list-home">
            <Home size={18} />
            <span>List your place</span>
          </NavLink>
          <button className="icon-btn" aria-label="Notifications">
            <Bell size={19} />
          </button>
          <NavLink to="/login" className="icon-btn" aria-label="Account">
            <CircleUserRound size={22} />
          </NavLink>
        </div>
      </header>
      <main>
        <Outlet />
      </main>
      <footer className="footer">
        <strong>Sanctuary</strong>
        <span>Privacy Policy</span>
        <span>Terms of Service</span>
        <span>Help Center</span>
        <span>© 2026 Sanctuary Homestays.</span>
      </footer>
    </div>
  );
}

export default Layout;
