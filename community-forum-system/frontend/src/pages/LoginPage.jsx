import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { authAPI } from '../services/api';
import { useAuth } from '../context/AuthContext';

export default function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ username: '', password: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true); setError('');
    try {
      const res = await authAPI.login(form);
      const { token, id, username, email, role } = res.data;
      login({ id, username, email, role }, token);
      navigate('/');
    } catch (err) {
      setError(err.response?.data?.message || 'Invalid credentials. Please try again.');
    } finally { setLoading(false); }
  };

  return (
    <div style={{ maxWidth: 420, margin: '60px auto 0' }}>
      <div style={{ textAlign: 'center', marginBottom: 32 }}>
        <h1 style={{ fontFamily: 'Playfair Display, serif', fontSize: 32, fontWeight: 800, marginBottom: 8 }}>
          Welcome back
        </h1>
        <p style={{ color: 'var(--muted)', fontSize: 14 }}>Sign in to continue to the forum</p>
      </div>

      <div style={{ background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 16, padding: '32px 28px' }}>
        {error && (
          <div style={{ marginBottom: 20, padding: '10px 14px', borderRadius: 9, fontSize: 13,
            background: 'rgba(239,68,68,0.08)', border: '1px solid rgba(239,68,68,0.25)', color: 'var(--danger)' }}>
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
          <div>
            <label style={{ display: 'block', fontSize: 13, fontWeight: 500, marginBottom: 6, color: 'var(--muted)' }}>
              Username
            </label>
            <input
              type="text" value={form.username} required
              onChange={e => setForm({ ...form, username: e.target.value })}
              placeholder="Enter your username"
              style={{ width: '100%', padding: '10px 14px', borderRadius: 9, fontSize: 14,
                background: 'var(--bg)', border: '1px solid var(--border)', color: 'var(--text)' }}
            />
          </div>

          <div>
            <label style={{ display: 'block', fontSize: 13, fontWeight: 500, marginBottom: 6, color: 'var(--muted)' }}>
              Password
            </label>
            <input
              type="password" value={form.password} required
              onChange={e => setForm({ ...form, password: e.target.value })}
              placeholder="Enter your password"
              style={{ width: '100%', padding: '10px 14px', borderRadius: 9, fontSize: 14,
                background: 'var(--bg)', border: '1px solid var(--border)', color: 'var(--text)' }}
            />
          </div>

          <button type="submit" disabled={loading}
            style={{ width: '100%', padding: '11px', borderRadius: 9, fontSize: 15, fontWeight: 600,
              background: loading ? 'var(--accent-dim)' : 'var(--accent)', color: '#fff', border: 'none', cursor: loading ? 'not-allowed' : 'pointer',
              transition: 'all 0.2s', marginTop: 4 }}>
            {loading ? 'Signing in…' : 'Sign In'}
          </button>
        </form>

        <div style={{ textAlign: 'center', marginTop: 20, fontSize: 13, color: 'var(--muted)' }}>
          Don't have an account?{' '}
          <Link to="/register" style={{ color: 'var(--accent)', fontWeight: 600 }}>Register</Link>
        </div>
        <div style={{ textAlign: 'center', marginTop: 8, fontSize: 12 }}>
          <span style={{ color: 'var(--muted)', fontStyle: 'italic' }}>
            Demo admin: <strong style={{ color: 'var(--text)' }}>admin</strong> / <strong style={{ color: 'var(--text)' }}>admin123</strong>
          </span>
        </div>
      </div>
    </div>
  );
}
