import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { adminAPI, categoriesAPI } from '../services/api';

export default function AdminDashboard() {
  const [stats, setStats] = useState(null);
  const [users, setUsers] = useState([]);
  const [categories, setCategories] = useState([]);
  const [newCategoryName, setNewCategoryName] = useState('');
  const [tab, setTab] = useState('stats');
  const [addingCat, setAddingCat] = useState(false);

  useEffect(() => {
    adminAPI.getStats().then(r => setStats(r.data)).catch(() => {});
    adminAPI.getAllUsers().then(r => setUsers(r.data)).catch(() => {});
    categoriesAPI.getAll().then(r => setCategories(r.data)).catch(() => {});
  }, []);

  const handleBlock = async (id, block) => {
    try {
      await adminAPI.blockUser(id, block);
      setUsers(prev => prev.map(u => u.id === id ? { ...u, blocked: block } : u));
    } catch {}
  };

  const handleAddCategory = async (e) => {
    e.preventDefault();
    if (!newCategoryName.trim()) return;
    setAddingCat(true);
    try {
      const res = await categoriesAPI.create(newCategoryName.trim(), '');
      setCategories(prev => [...prev, res.data]);
      setNewCategoryName('');
    } catch {} finally { setAddingCat(false); }
  };

  const handleDeleteCategory = async (id) => {
    if (!window.confirm('Delete this category? Posts in it will become uncategorized.')) return;
    try {
      await categoriesAPI.delete(id);
      setCategories(prev => prev.filter(c => c.id !== id));
    } catch {}
  };

  const tabs = ['stats', 'users', 'categories'];

  const StatCard = ({ icon, label, value }) => (
    <div style={{ background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 14,
      padding: '24px', textAlign: 'center' }}>
      <div style={{ fontSize: 32, marginBottom: 8 }}>{icon}</div>
      <div style={{ fontSize: 32, fontWeight: 800, color: 'var(--text)', marginBottom: 4 }}>
        {value ?? '…'}
      </div>
      <div style={{ fontSize: 13, color: 'var(--muted)' }}>{label}</div>
    </div>
  );

  return (
    <div>
      <div style={{ marginBottom: 28 }}>
        <h1 style={{ fontFamily: 'Playfair Display, serif', fontSize: 28, fontWeight: 800 }}>Admin Dashboard</h1>
        <p style={{ color: 'var(--muted)', fontSize: 13, marginTop: 4 }}>Manage your community</p>
      </div>

      {/* Tab bar */}
      <div style={{ display: 'flex', gap: 8, marginBottom: 28, borderBottom: '1px solid var(--border)', paddingBottom: 0 }}>
        {tabs.map(t => (
          <button key={t} onClick={() => setTab(t)}
            style={{
              padding: '9px 20px', borderRadius: '9px 9px 0 0', fontSize: 14, fontWeight: 600,
              cursor: 'pointer', border: 'none', textTransform: 'capitalize',
              background: tab === t ? 'var(--surface)' : 'transparent',
              color: tab === t ? 'var(--accent)' : 'var(--muted)',
              borderBottom: tab === t ? '2px solid var(--accent)' : '2px solid transparent',
              marginBottom: -1
            }}>
            {t}
          </button>
        ))}
      </div>

      {/* STATS TAB */}
      {tab === 'stats' && (
        <div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))', gap: 16, marginBottom: 32 }}>
            <StatCard icon="👥" label="Total Users" value={stats?.totalUsers} />
            <StatCard icon="📝" label="Total Posts" value={stats?.totalPosts} />
            <StatCard icon="💬" label="Total Comments" value={stats?.totalComments} />
            <StatCard icon="🏆" label="Active Users Tracked" value={stats?.mostActiveUsers?.length} />
          </div>

          <h2 style={{ fontSize: 17, fontWeight: 700, marginBottom: 14 }}>Most Active Users</h2>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {stats?.mostActiveUsers?.map((u, i) => (
              <div key={u.id} style={{ display: 'flex', alignItems: 'center', gap: 16,
                background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 12, padding: '14px 18px' }}>
                <span style={{ fontSize: 20, fontWeight: 800, color: 'var(--accent)', minWidth: 28 }}>#{i + 1}</span>
                <Link to={`/profile/${u.id}`}
                  style={{ fontWeight: 600, color: 'var(--text)', flex: 1 }}>
                  {u.username}
                </Link>
                <span style={{ fontSize: 12, color: 'var(--muted)' }}>{u.email}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* USERS TAB */}
      {tab === 'users' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          {users.map(u => (
            <div key={u.id} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between',
              gap: 12, background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 12, padding: '14px 18px', flexWrap: 'wrap' }}>
              <div style={{ flex: 1 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                  <Link to={`/profile/${u.id}`} style={{ fontWeight: 600, color: 'var(--text)' }}>{u.username}</Link>
                  {u.role === 'ROLE_ADMIN' && (
                    <span style={{ fontSize: 10, padding: '2px 8px', borderRadius: 20, background: 'rgba(245,158,11,0.12)',
                      color: 'var(--warning)', border: '1px solid rgba(245,158,11,0.3)', fontWeight: 700 }}>ADMIN</span>
                  )}
                  {u.blocked && (
                    <span style={{ fontSize: 10, padding: '2px 8px', borderRadius: 20, background: 'rgba(239,68,68,0.1)',
                      color: 'var(--danger)', border: '1px solid rgba(239,68,68,0.3)', fontWeight: 700 }}>BLOCKED</span>
                  )}
                </div>
                <p style={{ fontSize: 12, color: 'var(--muted)', marginTop: 3 }}>{u.email}</p>
              </div>
              <button onClick={() => handleBlock(u.id, !u.blocked)}
                style={{ padding: '6px 16px', borderRadius: 8, fontSize: 12, fontWeight: 600, cursor: 'pointer', border: 'none',
                  background: u.blocked ? 'rgba(34,197,94,0.1)' : 'rgba(239,68,68,0.1)',
                  color: u.blocked ? 'var(--success)' : 'var(--danger)' }}>
                {u.blocked ? '✓ Unblock' : '✗ Block'}
              </button>
            </div>
          ))}
        </div>
      )}

      {/* CATEGORIES TAB */}
      {tab === 'categories' && (
        <div>
          <form onSubmit={handleAddCategory} style={{ display: 'flex', gap: 10, marginBottom: 20 }}>
            <input
              value={newCategoryName}
              onChange={e => setNewCategoryName(e.target.value)}
              placeholder="New category name…"
              style={{ flex: 1, padding: '9px 14px', borderRadius: 9, fontSize: 14,
                background: 'var(--surface)', border: '1px solid var(--border)', color: 'var(--text)' }}
            />
            <button type="submit" disabled={addingCat || !newCategoryName.trim()}
              style={{ padding: '9px 20px', borderRadius: 9, fontSize: 13, fontWeight: 600,
                background: 'var(--accent)', color: '#fff', border: 'none', cursor: 'pointer' }}>
              {addingCat ? 'Adding…' : '+ Add'}
            </button>
          </form>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            {categories.map(c => (
              <div key={c.id} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 11, padding: '12px 18px' }}>
                <div>
                  <span style={{ fontWeight: 600, fontSize: 14 }}>{c.name}</span>
                  {c.description && (
                    <span style={{ fontSize: 12, color: 'var(--muted)', marginLeft: 10 }}>{c.description}</span>
                  )}
                </div>
                <button onClick={() => handleDeleteCategory(c.id)}
                  style={{ padding: '5px 14px', borderRadius: 8, fontSize: 12, fontWeight: 600, cursor: 'pointer', border: 'none',
                    background: 'rgba(239,68,68,0.1)', color: 'var(--danger)' }}>
                  Delete
                </button>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
