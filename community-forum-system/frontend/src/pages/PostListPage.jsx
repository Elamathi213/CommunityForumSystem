import { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { postsAPI, categoriesAPI } from '../services/api';
import PostCard from '../components/PostCard';

export default function PostListPage() {
  const [posts, setPosts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [page, setPage] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const [sort, setSort] = useState('latest');
  const [categoryId, setCategoryId] = useState('');
  const [search, setSearch] = useState('');
  const [searchInput, setSearchInput] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    categoriesAPI.getAll().then(r => setCategories(r.data)).catch(() => {});
  }, []);

  const fetchPosts = useCallback(async () => {
    setLoading(true);
    try {
      const params = { page, size: 10, sort };
      if (categoryId) params.categoryId = categoryId;
      if (search) params.search = search;
      const res = await postsAPI.getAll(params);
      setPosts(res.data.content);
      setTotalPages(res.data.totalPages);
    } catch {} finally { setLoading(false); }
  }, [page, sort, categoryId, search]);

  useEffect(() => { fetchPosts(); }, [fetchPosts]);

  const handleSearch = (e) => {
    e.preventDefault();
    setSearch(searchInput);
    setPage(0);
  };

  const clearFilters = () => {
    setSearch(''); setSearchInput(''); setCategoryId(''); setPage(0);
  };

  const selectStyle = {
    padding: '8px 12px', borderRadius: 9, fontSize: 13,
    background: 'var(--surface)', border: '1px solid var(--border)',
    color: 'var(--text)', cursor: 'pointer', outline: 'none'
  };

  return (
    <div>
      {/* Hero bar */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 }}>
        <div>
          <h1 style={{ fontFamily: 'Playfair Display, serif', fontSize: 28, fontWeight: 800 }}>Community Forum</h1>
          <p style={{ color: 'var(--muted)', fontSize: 13, marginTop: 4 }}>Browse and discuss topics</p>
        </div>
        <Link to="/create-post" style={{
          padding: '9px 20px', borderRadius: 9, fontSize: 14, fontWeight: 600,
          background: 'var(--accent)', color: '#fff', display: 'inline-flex', alignItems: 'center', gap: 6
        }}>
          + New Post
        </Link>
      </div>

      {/* Filters */}
      <div style={{ display: 'flex', gap: 10, marginBottom: 20, flexWrap: 'wrap', alignItems: 'center' }}>
        <form onSubmit={handleSearch} style={{ display: 'flex', gap: 8, flex: '1 1 260px' }}>
          <input
            value={searchInput}
            onChange={e => setSearchInput(e.target.value)}
            placeholder="Search posts…"
            style={{ flex: 1, padding: '8px 14px', borderRadius: 9, fontSize: 13,
              background: 'var(--surface)', border: '1px solid var(--border)', color: 'var(--text)' }}
          />
          <button type="submit"
            style={{ padding: '8px 16px', borderRadius: 9, fontSize: 13, fontWeight: 600,
              background: 'var(--accent)', color: '#fff', border: 'none', cursor: 'pointer' }}>
            Search
          </button>
        </form>

        <select value={sort} onChange={e => { setSort(e.target.value); setPage(0); }} style={selectStyle}>
          <option value="latest">Latest</option>
          <option value="popular">Most Popular</option>
        </select>

        <select value={categoryId} onChange={e => { setCategoryId(e.target.value); setPage(0); }} style={selectStyle}>
          <option value="">All Categories</option>
          {categories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
        </select>

        {(search || categoryId) && (
          <button onClick={clearFilters}
            style={{ padding: '8px 14px', borderRadius: 9, fontSize: 12, background: 'var(--surface2)',
              border: '1px solid var(--border)', color: 'var(--muted)', cursor: 'pointer' }}>
            ✕ Clear
          </button>
        )}
      </div>

      {/* Post list */}
      {loading ? (
        <div style={{ textAlign: 'center', padding: '80px 0', color: 'var(--muted)' }}>
          <div style={{ fontSize: 13 }}>Loading posts…</div>
        </div>
      ) : posts.length === 0 ? (
        <div style={{ textAlign: 'center', padding: '80px 0' }}>
          <p style={{ fontSize: 32, marginBottom: 12 }}>🔍</p>
          <p style={{ color: 'var(--muted)', fontSize: 15 }}>No posts found</p>
          {(search || categoryId) && (
            <button onClick={clearFilters}
              style={{ marginTop: 16, padding: '8px 18px', borderRadius: 9, fontSize: 13,
                background: 'var(--accent)', color: '#fff', border: 'none', cursor: 'pointer' }}>
              Clear filters
            </button>
          )}
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          {posts.map(post => <PostCard key={post.id} post={post} onUpdate={fetchPosts} />)}
        </div>
      )}

      {/* Pagination */}
      {totalPages > 1 && (
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 10, marginTop: 32 }}>
          <button disabled={page === 0} onClick={() => setPage(p => p - 1)}
            style={{ padding: '8px 18px', borderRadius: 9, fontSize: 13, cursor: page === 0 ? 'not-allowed' : 'pointer',
              opacity: page === 0 ? 0.4 : 1, background: 'var(--surface)', border: '1px solid var(--border)', color: 'var(--text)' }}>
            ← Prev
          </button>
          <span style={{ fontSize: 13, color: 'var(--muted)', padding: '0 8px' }}>
            Page {page + 1} of {totalPages}
          </span>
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
