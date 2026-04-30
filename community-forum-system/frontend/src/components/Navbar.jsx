import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useEffect, useState } from 'react';
import { notificationsAPI } from '../services/api';

export default function Navbar() {
  const { user, logout, isAdmin } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [unread, setUnread] = useState(0);
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    if (!user) return;
    const fetch = () => notificationsAPI.getUnreadCount().then(r => setUnread(r.data.count)).catch(() => {});
    fetch();
    const id = setInterval(fetch, 30000);
    return () => clearInterval(id);
  }, [user]);

  const handleLogout = () => { logout(); navigate('/login'); setMenuOpen(false); };

  const navLink = (to, label) => (
    <Link to={to} onClick={() => setMenuOpen(false)}
      style={{
        color: location.pathname === to ? 'var(--text)' : 'var(--muted)',
        fontSize: 14, fontWeight: location.pathname === to ? 600 : 400,
        transition: 'color 0.2s',
        padding: '4px 0',
        borderBottom: location.pathname === to ? '2px solid var(--accent)' : '2px solid transparent'
      }}>
      {label}
    </Link>
  );

  return (
    <>
      <nav style={{
        background: 'var(--surface)',
        borderBottom: '1px solid var(--border)',
        position: 'sticky', top: 0, zIndex: 100,
        backdropFilter: 'blur(12px)'
      }}>
        <div style={{ maxWidth: 1100, margin: '0 auto', padding: '0 16px', height: 60, display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          {/* Logo */}
          <Link to="/" style={{ fontFamily: 'Playfair Display, serif', fontSize: 22, fontWeight: 800, color: 'var(--accent)', letterSpacing: '-0.5px' }}>
            Forum
          </Link>

          {/* Desktop nav */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 24 }}>
            {navLink('/', 'Posts')}
            {user && navLink('/create-post', '+ New Post')}
            {user && navLink('/bookmarks', 'Bookmarks')}

            {user && (
              <Link to="/notifications" style={{ position: 'relative', color: location.pathname === '/notifications' ? 'var(--text)' : 'var(--muted)', fontSize: 18 }}>
                🔔
                {unread > 0 && (
                  <span style={{
                    position: 'absolute', top: -6, right: -8,
                    background: 'var(--danger)', color: '#fff',
                    fontSize: 10, fontWeight: 700,
                    borderRadius: '50%', width: 16, height: 16,
                    display: 'flex', alignItems: 'center', justifyContent: 'center'
                  }}>
                    {unread > 9 ? '9+' : unread}
                  </span>
                )}
              </Link>
            )}

            {user && isAdmin() && (
              <Link to="/admin" style={{ color: 'var(--warning)', fontSize: 14, fontWeight: 600 }}>Admin</Link>
            )}

            {user ? (
              <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                <Link to={`/profile/${user.id}`}
                  style={{ fontSize: 14, color: 'var(--accent)', fontWeight: 600, display: 'flex', alignItems: 'center', gap: 6 }}>
                  <span style={{ width: 28, height: 28, borderRadius: '50%', background: 'var(--accent-glow)', border: '1px solid var(--accent)', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', fontSize: 11, fontWeight: 700 }}>
                    {user.username?.[0]?.toUpperCase()}
                  </span>
                  {user.username}
                </Link>
                <button onClick={handleLogout}
                  style={{ fontSize: 13, padding: '5px 14px', borderRadius: 8, background: 'var(--surface2)', border: '1px solid var(--border)', color: 'var(--muted)', cursor: 'pointer', transition: 'all 0.2s' }}>
                  Logout
                </button>
              </div>
            ) : (
              <div style={{ display: 'flex', gap: 10 }}>
                <Link to="/register" style={{ fontSize: 13, padding: '6px 14px', borderRadius: 8, border: '1px solid var(--border)', color: 'var(--muted)' }}>Register</Link>
                <Link to="/login" style={{ fontSize: 13, padding: '6px 14px', borderRadius: 8, background: 'var(--accent)', color: '#fff', fontWeight: 600 }}>Sign In</Link>
              </div>
            )}
          </div>
        </div>
      </nav>
    </>
  );
}
