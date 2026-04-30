import { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { postsAPI, categoriesAPI } from '../services/api';

export default function EditPostPage() {
  const navigate = useNavigate();
  const { id } = useParams();
  const [form, setForm] = useState({ title: '', description: '', categoryId: '' });
  const [categories, setCategories] = useState([]);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [fetching, setFetching] = useState(true);

  useEffect(() => {
    Promise.all([postsAPI.getOne(id), categoriesAPI.getAll()])
      .then(([postRes, catRes]) => {
        const p = postRes.data;
        setForm({ title: p.title, description: p.description, categoryId: p.categoryId || '' });
        setCategories(catRes.data);
      })
      .catch(() => navigate('/'))
      .finally(() => setFetching(false));
  }, [id]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true); setError('');
    try {
      const payload = { ...form, categoryId: form.categoryId ? Number(form.categoryId) : null };
      await postsAPI.update(id, payload);
      navigate(`/posts/${id}`);
    } catch (err) {
      const d = err.response?.data;
      setError(typeof d === 'object' ? Object.values(d).join(', ') : d || 'Update failed');
    } finally { setLoading(false); }
  };

  const inputStyle = {
    width: '100%', padding: '10px 14px', borderRadius: 9, fontSize: 14,
    background: 'var(--bg)', border: '1px solid var(--border)', color: 'var(--text)', fontFamily: 'inherit'
  };

  if (fetching) return <div style={{ textAlign: 'center', padding: '80px 0', color: 'var(--muted)' }}>Loading…</div>;

  return (
    <div style={{ maxWidth: 700, margin: '0 auto' }}>
      <h1 style={{ fontFamily: 'Playfair Display, serif', fontSize: 28, fontWeight: 800, marginBottom: 28 }}>
        Edit Post
      </h1>
      <div style={{ background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 16, padding: '32px' }}>
        {error && (
          <div style={{ marginBottom: 20, padding: '10px 14px', borderRadius: 9, fontSize: 13,
            background: 'rgba(239,68,68,0.08)', border: '1px solid rgba(239,68,68,0.25)', color: 'var(--danger)' }}>
            {error}
          </div>
        )}
        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
          <div>
            <label style={{ display: 'block', fontSize: 13, fontWeight: 500, marginBottom: 6, color: 'var(--muted)' }}>Title</label>
            <input value={form.title} required maxLength={200}
              onChange={e => setForm({ ...form, title: e.target.value })}
              style={inputStyle} />
          </div>
          <div>
            <label style={{ display: 'block', fontSize: 13, fontWeight: 500, marginBottom: 6, color: 'var(--muted)' }}>Category</label>
            <select value={form.categoryId} onChange={e => setForm({ ...form, categoryId: e.target.value })} style={inputStyle}>
              <option value="">No category</option>
              {categories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
            </select>
          </div>
          <div>
            <label style={{ display: 'block', fontSize: 13, fontWeight: 500, marginBottom: 6, color: 'var(--muted)' }}>Content</label>
            <textarea value={form.description} required rows={10}
              onChange={e => setForm({ ...form, description: e.target.value })}
              style={{ ...inputStyle, resize: 'vertical', lineHeight: 1.7 }} />
          </div>
          <div style={{ display: 'flex', gap: 12, justifyContent: 'flex-end' }}>
            <button type="button" onClick={() => navigate(-1)}
              style={{ padding: '9px 22px', borderRadius: 9, fontSize: 14, fontWeight: 600,
                background: 'var(--surface2)', border: '1px solid var(--border)', color: 'var(--muted)', cursor: 'pointer' }}>
              Cancel
            </button>
            <button type="submit" disabled={loading}
              style={{ padding: '9px 24px', borderRadius: 9, fontSize: 14, fontWeight: 600,
                background: loading ? 'var(--accent-dim)' : 'var(--accent)', color: '#fff', border: 'none',
                cursor: loading ? 'not-allowed' : 'pointer' }}>
              {loading ? 'Saving…' : 'Save Changes'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
