import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { notificationsAPI } from '../services/api';

const typeIcon = { LIKE: '♥', REPLY: '↩', COMMENT: '💬' };

export default function NotificationsPage() {
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(0);
  const [totalPages, setTotalPages] = useState(0);

  const fetchNotifications = async () => {
    setLoading(true);
    try {
      const res = await notificationsAPI.getAll({ page, size: 20 });
      setNotifications(res.data.content);
      setTotalPages(res.data.totalPages);
    } catch {} finally { setLoading(false); }
  };

  useEffect(() => { fetchNotifications(); }, [page]);

  const markAllRead = async () => {
    await notificationsAPI.markAllRead();
    fetchNotifications();
  };

  return (
    <div style={{ maxWidth: 680, margin: '0 auto' }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 24 }}>
        <h1 style={{ fontFamily: 'Playfair Display, serif', fontSize: 28, fontWeight: 800 }}>Notifications</h1>
        <button onClick={markAllRead}
          style={{ padding: '7px 16px', borderRadius: 9, fontSize: 13, fontWeight: 600,
            background: 'var(--surface)', border: '1px solid var(--border)', color: 'var(--muted)', cursor: 'pointer' }}>
          Mark all read
        </button>
      </div>

      {loading ? (
        <div style={{ textAlign: 'center', padding: '60px 0', color: 'var(--muted)' }}>Loading…</div>
      ) : notifications.length === 0 ? (
        <div style={{ textAlign: 'center', padding: '60px 0' }}>
          <p style={{ fontSize: 40, marginBottom: 12 }}>🔔</p>
          <p style={{ color: 'var(--muted)', fontSize: 15 }}>No notifications yet</p>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          {notifications.map(n => (
            <div key={n.id}
              style={{
                display: 'flex', alignItems: 'flex-start', gap: 14, padding: '14px 18px',
                borderRadius: 12, transition: 'border-color 0.2s',
                background: n.read ? 'var(--surface)' : 'rgba(99,102,241,0.06)',
                border: `1px solid ${n.read ? 'var(--border)' : 'rgba(99,102,241,0.28)'}`
              }}>
              <span style={{ fontSize: 20, flexShrink: 0, marginTop: 1 }}>
                {typeIcon[n.type] || '🔔'}
              </span>
              <div style={{ flex: 1, minWidth: 0 }}>
                <p style={{ fontSize: 14, color: 'var(--text)', lineHeight: 1.5 }}>{n.message}</p>
                <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginTop: 6 }}>
                  <span style={{ fontSize: 12, color: 'var(--muted)' }}>
                    {new Date(n.createdAt).toLocaleString()}
                  </span>
                  {n.postId && (
                    <Link to={`/posts/${n.postId}`}
                      style={{ fontSize: 12, color: 'var(--accent)', fontWeight: 600 }}>
                      View post →
                    </Link>
                  )}
                </div>
              </div>
              {!n.read && (
                <div style={{ width: 8, height: 8, borderRadius: '50%', background: 'var(--accent)', flexShrink: 0, marginTop: 6 }} />
              )}
            </div>
          ))}
        </div>
      )}

      {totalPages > 1 && (
        <div style={{ display: 'flex', justifyContent: 'center', gap: 10, marginTop: 24 }}>
          <button disabled={page === 0} onClick={() => setPage(p => p - 1)}
            style={{ padding: '8px 18px', borderRadius: 9, fontSize: 13, cursor: page === 0 ? 'not-allowed' : 'pointer',
              opacity: page === 0 ? 0.4 : 1, background: 'var(--surface)', border: '1px solid var(--border)', color: 'var(--text)' }}>
            ← Prev
          </button>
          <button disabled={page >= totalPages - 1} onClick={() => setPage(p => p + 1)}
            style={{ padding: '8px 18px', borderRadius: 9, fontSize: 13, cursor: page >= totalPages - 1 ? 'not-allowed' : 'pointer',
              opacity: page >= totalPages - 1 ? 0.4 : 1, background: 'var(--surface)', border: '1px solid var(--border)', color: 'var(--text)' }}>
            Next →
          </button>
        </div>
      )}
    </div>
  );
}
