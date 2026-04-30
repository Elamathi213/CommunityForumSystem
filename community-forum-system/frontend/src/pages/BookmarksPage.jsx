import { useEffect, useState } from 'react';
import { postsAPI } from '../services/api';
import PostCard from '../components/PostCard';

export default function BookmarksPage() {
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchBookmarks = async () => {
    setLoading(true);
    try {
      const res = await postsAPI.getBookmarked({ page: 0, size: 50 });
      setPosts(res.data.content);
    } catch {} finally { setLoading(false); }
  };

  useEffect(() => { fetchBookmarks(); }, []);

  return (
    <div style={{ maxWidth: 760, margin: '0 auto' }}>
      <div style={{ marginBottom: 24 }}>
        <h1 style={{ fontFamily: 'Playfair Display, serif', fontSize: 28, fontWeight: 800 }}>Bookmarks</h1>
        <p style={{ color: 'var(--muted)', fontSize: 13, marginTop: 4 }}>Posts you've saved for later</p>
      </div>

      {loading ? (
        <div style={{ textAlign: 'center', padding: '60px 0', color: 'var(--muted)' }}>Loading…</div>
      ) : posts.length === 0 ? (
        <div style={{ textAlign: 'center', padding: '60px 0' }}>
          <p style={{ fontSize: 40, marginBottom: 12 }}>📌</p>
          <p style={{ color: 'var(--muted)', fontSize: 15 }}>No bookmarks yet</p>
          <p style={{ color: 'var(--muted)', fontSize: 13, marginTop: 6 }}>
            Click the bookmark icon on any post to save it here
          </p>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          {posts.map(p => <PostCard key={p.id} post={p} onUpdate={fetchBookmarks} />)}
        </div>
      )}
    </div>
  );
}
