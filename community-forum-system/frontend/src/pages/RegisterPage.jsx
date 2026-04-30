import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { authAPI } from '../services/api';

export default function RegisterPage() {
  const navigate = useNavigate();
  const [form, setForm] = useState({ username: '', email: '', password: '', name: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true); setError('');
    try {
      await authAPI.register(form);
      navigate('/login');
    } catch (err) {
      const data = err.response?.data;
      if (typeof data === 'object' && data !== null) {
        const msgs = Object.values(data).join(', ');
        setError(msgs || 'Registration failed');
      } else {
        setError(data || 'Registration failed');
      }
    } finally { setLoading(false); }
  };

  const Field = ({ key: k, label, type = 'text', placeholder }) => (
    <div>
      <label style={{ display: 'block', fontSize: 13, fontWeight: 500, marginBottom: 6, color: 'var(--muted)' }}>
        {label}
      </label>
      <input
        type={type} value={form[k]} required
        onChange={e => setForm({ ...form, [k]: e.target.value })}
        placeholder={placeholder}
        style={{ width: '100%', padding: '10px 14px', borderRadius: 9, fontSize: 14,
          background: 'var(--bg)', border: '1px solid var(--border)', color: 'var(--text)' }}
      />
    </div>
  );

  return (
    <div style={{ maxWidth: 420, margin: '60px auto 0' }}>
      <div style={{ textAlign: 'center', marginBottom: 32 }}>
        <h1 style={{ fontFamily: 'Playfair Display, serif', fontSize: 32, fontWeight: 800, marginBottom: 8 }}>
          Join the Forum
        </h1>
        <p style={{ color: 'var(--muted)', fontSize: 14 }}>Create an account to start discussing</p>
      </div>

      <div style={{ background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 16, padding: '32px 28px' }}>
        {error && (
          <div style={{ marginBottom: 20, padding: '10px 14px', borderRadius: 9, fontSize: 13,
            background: 'rgba(239,68,68,0.08)', border: '1px solid rgba(239,68,68,0.25)', color: 'var(--danger)' }}>
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          {[
            { k: 'name', label: 'Full Name', placeholder: 'Your full name' },
            { k: 'username', label: 'Username', placeholder: 'Choose a username' },
            { k: 'email', label: 'Email', type: 'email', placeholder: 'your@email.com' },
            { k: 'password', label: 'Password', type: 'password', placeholder: 'At least 6 characters' }
          ].map(({ k, label, type, placeholder }) => (
            <div key={k}>
              <label style={{ display: 'block', fontSize: 13, fontWeight: 500, marginBottom: 6, color: 'var(--muted)' }}>
                {label}
              </label>
              <input
                type={type || 'text'} value={form[k]} required
                onChange={e => setForm({ ...form, [k]: e.target.value })}
                placeholder={placeholder}
                style={{ width: '100%', padding: '10px 14px', borderRadius: 9, fontSize: 14,
                  background: 'var(--bg)', border: '1px solid var(--border)', color: 'var(--text)' }}
              />
            </div>
          ))}

          <button type="submit" disabled={loading}
            style={{ width: '100%', padding: '11px', borderRadius: 9, fontSize: 15, fontWeight: 600,
              background: loading ? 'var(--accent-dim)' : 'var(--accent)', color: '#fff', border: 'none',
              cursor: loading ? 'not-allowed' : 'pointer', transition: 'all 0.2s', marginTop: 4 }}>
            {loading ? 'Creating account…' : 'Create Account'}
          </button>
        </form>

        <div style={{ textAlign: 'center', marginTop: 20, fontSize: 13, color: 'var(--muted)' }}>
          Already have an account?{' '}
          <Link to="/login" style={{ color: 'var(--accent)', fontWeight: 600 }}>Sign in</Link>
        </div>
      </div>
    </div>
  );
}
