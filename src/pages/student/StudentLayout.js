import React, { useState } from 'react';
import { Outlet, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import './StudentLayout.css';

const WHATSAPP = process.env.REACT_APP_TEACHER_WHATSAPP || '91XXXXXXXXXX';

const navItems = [
  { to: '/student/dashboard', icon: '▦', label: 'Dashboard' },
  { to: '/student/learning', icon: '📚', label: 'My Learning' },
  { to: '/student/progress', icon: '📊', label: 'My Progress' },
  { to: '/student/profile', icon: '👤', label: 'Profile' },
];

export default function StudentLayout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [collapsed, setCollapsed] = useState(false);

  const handleLogout = () => { logout(); navigate('/login'); };

  const openWhatsApp = () => {
    window.open(`https://wa.me/${WHATSAPP}?text=Hi%20Teacher%2C%20I%20have%20a%20doubt%20about%20the%20course.`, '_blank');
  };

  return (
    <div className={`student-shell ${collapsed ? 'collapsed' : ''}`}>
      <aside className="student-sidebar">
        <div className="sidebar-header">
          <span className="logo-icon">⚡</span>
          {!collapsed && <span className="logo-text">QuvonLabs</span>}
        </div>

        {!collapsed && (
          <div className="student-welcome">
            <div className="welcome-avatar">{user?.name?.[0]?.toUpperCase()}</div>
            <div>
              <div style={{ fontSize: 13, fontWeight: 600 }}>{user?.name}</div>
              <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>Student</div>
            </div>
          </div>
        )}

        <nav className="sidebar-nav">
          {navItems.map(item => (
            <NavLink key={item.to} to={item.to} className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}>
              <span className="nav-icon">{item.icon}</span>
              {!collapsed && <span>{item.label}</span>}
            </NavLink>
          ))}
        </nav>

        <div className="sidebar-footer">
          <button className="btn-ask-doubt" onClick={openWhatsApp} title="Ask Doubt on WhatsApp">
            <span>💬</span>
            {!collapsed && <span>Ask Doubts</span>}
          </button>
          <button className="btn btn-secondary btn-sm" onClick={handleLogout} title="Logout">
            {collapsed ? '⇥' : '⇥ Logout'}
          </button>
        </div>

        <button className="collapse-btn" onClick={() => setCollapsed(!collapsed)}>
          {collapsed ? '→' : '←'}
        </button>
      </aside>

      <main className="student-main">
        <Outlet />
      </main>
    </div>
  );
}
