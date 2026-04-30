import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { usersAPI, postsAPI } from '../services/api';
import { useAuth } from '../context/AuthContext';
import PostCard from '../components/PostCard';

export default function ProfilePage() {
  const { id } = useParams();
  const { user: currentUser } = useAuth();
  const [profile, setProfile] = useState(null);
  const [posts, setPosts] = useState([]);
  const [editing, setEditing] = useState(false);
  const [form, setForm] = useState({ name: '', bio: '' });
  const [saving, setSaving] = useState(false);
  const isOwn = currentUser && String(currentUser.id) === String(id);

  useEffect(() => {
    usersAPI.getById(id)
      .then(r => { setProfile(r.data); setForm({ name: r.data.name || '', bio: r.data.bio || '' }); })
      .catch(() => {});
    postsAPI.getUserPosts(id, { page: 0, size: 10 })
      .then(r => setPosts(r.data.content))
      .catch(() => {});
  }, [id]);

  const handleUpdate = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await usersAPI.updateProfile(form.name, form.bio);
      setProfile(res.data);
      setEditing(false);
    } catch {} finally { setSaving(false); }
  };

  const handleAvatarChange = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const res = await usersAPI.uploadAvatar(file);
      setProfile(res.data);
    } catch {}
  };

  if (!profile) return (
    <div style={{ textAlign: 'center', padding: '80px 0', color: 'var(--muted)' }}>Loading…</div>
  );

  const inputStyle = {
    width: '100%', padding: '9px 13px', borderRadius: 8, fontSize: 14,
    background: 'var(--bg)', border: '1px solid var(--border)', color: 'var(--text)', fontFamily: 'inherit'
  };

  return (
    <div style={{ maxWidth: 760, margin: '0 auto' }}>
      {/* Profile card */}
      <div style={{ background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 16, padding: '32px', marginBottom: 24 }}>
        <div style={{ display: 'flex', gap: 24, alignItems: 'flex-start', flexWrap: 'wrap' }}>
          {/* Avatar */}
          <div style={{ position: 'relative', flexShrink: 0 }}>
            <div style={{ width: 88, height: 88, borderRadius: '50%', overflow: 'hidden',
              background: 'var(--border)', display: 'flex', alignItems: 'center', justifyContent: 'center',
              fontSize: 36, border: '3px solid var(--border)' }}>
              {profile.profileImage
                ? <img src={profile.profileImage} alt="avatar" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                : (profile.name || profile.username)?.[0]?.toUpperCase()
              }
            </div>
            {isOwn && (
              <label style={{
                position: 'absolute', bottom: 2, right: 2, width: 26, height: 26,
                borderRadius: '50%', background: 'var(--accent)', display: 'flex',
                alignItems: 'center', justifyContent: 'center', cursor: 'pointer',
                fontSize: 12, border: '2px solid var(--surface)'
              }}>
                ✎
                <input type="file" accept="image/*" onChange={handleAvatarChange} style={{ display: 'none' }} />
              </label>
            )}
          </div>

          {/* Info */}
          <div style={{ flex: 1 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 4, flexWrap: 'wrap' }}>
              <h1 style={{ fontSize: 22, fontWeight: 700 }}>{profile.name || profile.username}</h1>
              {profile.role === 'ROLE_ADMIN' && (
                <span style={{ fontSize: 11, padding: '2px 10px', borderRadius: 20, fontWeight: 700,
                  background: 'rgba(245,158,11,0.12)', color: 'var(--warning)', border: '1px solid rgba(245,158,11,0.3)' }}>
                  ADMIN
                </span>
              )}
              {profile.blocked && (
                <span style={{ fontSize: 11, padding: '2px 10px', borderRadius: 20, fontWeight: 700,
                  background: 'rgba(239,68,68,0.1)', color: 'var(--danger)', border: '1px solid rgba(239,68,68,0.3)' }}>
                  BLOCKED
                </span>
              )}
            </div>
            <p style={{ fontSize: 13, color: 'var(--accent)', marginBottom: 8 }}>@{profile.username}</p>
            <p style={{ fontSize: 14, color: profile.bio ? 'var(--text)' : 'var(--muted)', lineHeight: 1.6 }}>
              {profile.bio || 'No bio yet.'}
            </p>
            {profile.createdAt && (
              <p style={{ fontSize: 12, color: 'var(--muted)', marginTop: 8 }}>
                Joined {new Date(profile.createdAt).toLocaleDateString('en-US', { year: 'numeric', month: 'long' })}
              </p>
            )}
          </div>

          {/* Edit button */}
          {isOwn && !editing && (
            <button onClick={() => setEditing(true)}
              style={{ padding: '7px 18px', borderRadius: 9, fontSize: 13, fontWeight: 600,
                background: 'var(--surface2)', border: '1px solid var(--border)', color: 'var(--muted)', cursor: 'pointer' }}>
              ✏ Edit Profile
            </button>
          )}
        </div>

        {/* Edit form */}
        {isOwn && editing && (
          <form onSubmit={handleUpdate}
            style={{ marginTop: 24, paddingTop: 24, borderTop: '1px solid var(--border)', display: 'flex', flexDirection: 'column', gap: 14 }}>
            <div>
              <label style={{ display: 'block', fontSize: 13, fontWeight: 500, marginBottom: 5, color: 'var(--muted)' }}>Display Name</label>
              <input value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} style={inputStyle} placeholder="Your full name" />
            </div>
            <div>
              <label style={{ display: 'block', fontSize: 13, fontWeight: 500, marginBottom: 5, color: 'var(--muted)' }}>Bio</label>
              <textarea value={form.bio} onChange={e => setForm({ ...form, bio: e.target.value })}
                rows={3} maxLength={500} placeholder="Tell people about yourself…"
                style={{ ...inputStyle, resize: 'vertical', lineHeight: 1.6 }} />
              <span style={{ fontSize: 11, color: 'var(--muted)', display: 'block', marginTop: 3 }}>{form.bio.length}/500</span>
            </div>
            <div style={{ display: 'flex', gap: 10 }}>
              <button type="submit" disabled={saving}
                style={{ padding: '8px 20px', borderRadius: 9, fontSize: 13, fontWeight: 600,
                  background: 'var(--accent)', color: '#fff', border: 'none', cursor: 'pointer' }}>
                {saving ? 'Saving…' : 'Save Changes'}
              </button>
              <button type="button" onClick={() => setEditing(false)}
                style={{ padding: '8px 18px', borderRadius: 9, fontSize: 13,
                  background: 'var(--surface2)', border: '1px solid var(--border)', color: 'var(--muted)', cursor: 'pointer' }}>
                Cancel
              </button>
            </div>
          </form>
        )}
      </div>

      {/* User's posts */}
      <h2 style={{ fontSize: 18, fontWeight: 700, marginBottom: 16 }}>
        Posts by @{profile.username}
      </h2>
      {posts.length === 0 ? (
        <div style={{ textAlign: 'center', padding: '48px 0', color: 'var(--muted)', fontSize: 14 }}>
          No posts yet.
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          {posts.map(p => <PostCard key={p.id} post={p} />)}
        </div>
      )}
    </div>
  );
}
