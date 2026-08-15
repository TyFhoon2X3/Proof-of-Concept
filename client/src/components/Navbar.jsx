import React from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';

function Navbar() {
  const location = useLocation();
  const navigate = useNavigate();
  const isAdminRoute = 
    location.pathname.startsWith('/dashboard') || 
    location.pathname.startsWith('/admin') || 
    location.pathname.startsWith('/scholarship-types') || 
    location.pathname.startsWith('/login');

  const isLoggedIn = !!localStorage.getItem('token');

  const publicLinks = [
    { to: '/', label: 'หน้าแรก' },
    { to: '/apply', label: 'ยื่นคำขอทุน' },
    { to: '/status', label: 'ตรวจสอบสถานะ' },
    ...(isLoggedIn 
      ? [{ to: '/dashboard', label: 'เข้าสู่แผงควบคุม (Admin)' }] 
      : [{ to: '/login', label: 'เข้าสู่ระบบเจ้าหน้าที่' }]
    ),
  ];



  const adminLinks = [
    { to: '/dashboard', label: 'Dashboard' },
    { to: '/admin/applications', label: 'จัดการคำขอทุน' },
    { to: '/scholarship-types', label: 'จัดการประเภททุน' },
    { to: '/admin/register', label: 'ลงทะเบียนเจ้าหน้าที่' },
    { to: '/', label: 'กลับหน้าแรก (มุมมองนักศึกษา)' },
  ];


  const navItems = isAdminRoute ? adminLinks : publicLinks;
  const navbarStyle = isAdminRoute ? { ...styles.header, borderBottom: '3px solid #3182ce' } : styles.header;

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    navigate('/login');
  };

  return (
    <header style={navbarStyle}>
      <div style={styles.brandWrap}>
        <span style={{ fontSize: '1.6rem' }}>{isAdminRoute ? '🛡️' : '🎓'}</span>
        <Link to={isAdminRoute ? "/dashboard" : "/"} style={styles.brandLink}>
          {isAdminRoute ? 'Admin Panel' : 'Scholarship PSU'}
        </Link>
      </div>

      <nav style={styles.nav}>
        {navItems.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            end={item.to === '/'}
            style={({ isActive }) => ({
              ...styles.navLink,
              ...(isActive ? styles.activeNavLink : {}),
            })}
          >
            {item.label}
          </NavLink>
        ))}

        {isAdminRoute && (
          <button type="button" onClick={handleLogout} style={styles.logoutBtn}>
            ออกจากระบบ
          </button>
        )}
      </nav>
    </header>
  );
}

const styles = {
  header: {
    position: 'sticky',
    top: 0,
    zIndex: 10,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#ffffff',
    borderBottom: '1px solid #e2e8f0',
    boxShadow: '0 2px 10px rgba(15, 23, 42, 0.04)',
    padding: '0.9rem 2rem',
    gap: '1rem',
    fontFamily: 'sans-serif',
  },
  brandWrap: {
    display: 'flex',
    alignItems: 'center',
    gap: '0.6rem',
  },
  brandLink: {
    color: '#1a202c',
    textDecoration: 'none',
    fontWeight: '700',
    fontSize: '1.1rem',
  },
  nav: {
    display: 'flex',
    alignItems: 'center',
    gap: '0.7rem',
    flexWrap: 'wrap',
  },
  navLink: {
    textDecoration: 'none',
    color: '#4a5568',
    fontWeight: '600',
    fontSize: '0.95rem',
    padding: '0.55rem 0.9rem',
    borderRadius: '999px',
    transition: 'all 0.2s ease',
  },
  activeNavLink: {
    backgroundColor: '#ebf8ff',
    color: '#1d4ed8',
  },
  logoutBtn: {
    border: 'none',
    backgroundColor: '#e53e3e',
    color: '#ffffff',
    padding: '0.55rem 0.9rem',
    borderRadius: '999px',
    fontWeight: '700',
    cursor: 'pointer',
  },
};

export default Navbar;
