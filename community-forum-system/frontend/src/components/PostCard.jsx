import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { postsAPI } from '../services/api';
import { useState } from 'react';

export default function PostCard({ post, onUpdate }) {
  const { user } = useAuth();
  const [liked, setLiked] = useState(post.likedByCurrentUser);
  const [likeCount, setLikeCount] = useState(post.likeCount);
  const [bookmarked, setBookmarked] = useState(post.bookmarkedByCurrentUser);
  const [likeLoading, setLikeLoading] = useState(false);
  const [bookmarkLoading, setBookmarkLoading] = useState(false);

  const handleLike = async (e) => {
    e.preventDefault();
    if (!user || likeLoading) return;
    setLikeLoading(true);
    try {
      await postsAPI.toggleLike(post.id);
      setLiked(prev => !prev);
      setLikeCount(prev => liked ? prev - 1 : prev + 1);
    } catch {} finally { setLikeLoading(false); }
  };

  const handleBookmark = async (e) => {
    e.preventDefault();
    if (!user || bookmarkLoading) return;
    setBookmarkLoading(true);
    try {
      await postsAPI.toggleBookmark(post.id);
      setBookmarked(prev => !prev);
      if (onUpdate) onUpdate();
    } catch {} finally { setBookmarkLoading(false); }
  };

  const timeAgo = (date) => {
    const diff = Date.now() - new Date(date).getTime();
    const mins = Math.floor(diff / 60000);
    if (mins < 1) return 'just now';
    if (mins < 60) return `${mins}m ago`;
    const hrs = Math.floor(mins / 60);
    if (hrs < 24) return `${hrs}h ago`;
    const days = Math.floor(hrs / 24);
    if (days < 30) return `${days}d ago`;
    return new Date(date).toLocaleDateString();
  };

  return (
    <div style={{
      background: 'var(--surface)',
      border: '1px solid var(--border)',
      borderRadius: 14,
      padding: '20px 22px',
      transition: 'border-color 0.2s, transform 0.15s',
    }}
    onMouseEnter={e => { e.currentTarget.style.borderColor = 'rgba(99,102,241,0.4)'; e.currentTarget.style.transform = 'translateY(-1px)'; }}
    onMouseLeave={e => { e.currentTarget.style.borderColor = 'var(--border)'; e.currentTarget.style.transform = 'none'; }}>
      <div style={{ display: 'flex', gap: 16, alignItems: 'flex-start' }}>
        {/* Content */}
        <div style={{ flex: 1, minWidth: 0 }}>
          {post.categoryName && (
            <span style={{
              display: 'inline-block', marginBottom: 8,
              padding: '2px 10px', borderRadius: 20, fontSize: 11, fontWeight: 600,
              background: 'var(--accent-glow)', color: 'var(--accent)',
              border: '1px solid rgba(99,102,241,0.2)', letterSpacing: '0.3px'
            }}>
              {post.categoryName}
            </span>
          )}

          <Link to={`/posts/${post.id}`}>
            <h3 style={{
              fontSize: 16, fontWeight: 600, lineHeight: 1.4,
              marginBottom: 6, color: 'var(--text)',
              display: '-webkit-box', WebkitLineClamp: 2,
              WebkitBoxOrient: 'vertical', overflow: 'hidden',
              transition: 'color 0.2s'
            }}
            onMouseEnter={e => e.target.style.color = 'var(--accent)'}
            onMouseLeave={e => e.target.style.color = 'var(--text)'}>
              {post.title}
            </h3>
          </Link>

          <p style={{
            fontSize: 13, color: 'var(--muted)', lineHeight: 1.6, marginBottom: 12,
            display: '-webkit-box', WebkitLineClamp: 2,
            WebkitBoxOrient: 'vertical', overflow: 'hidden'
          }}>
            {post.description}
          </p>

          <div style={{ display: 'flex', alignItems: 'center', gap: 16, flexWrap: 'wrap' }}>
            <Link to={`/profile/${post.authorId}`}
              style={{ fontSize: 12, color: 'var(--muted)', fontWeight: 500 }}
              onMouseEnter={e => e.target.style.color = 'var(--accent)'}
              onMouseLeave={e => e.target.style.color = 'var(--muted)'}>
              @{post.authorUsername}
            </Link>
            <span style={{ fontSize: 12, color: 'var(--muted)' }}>{timeAgo(post.createdAt)}</span>
            <span style={{ fontSize: 12, color: 'var(--muted)' }}>💬 {post.commentCount}</span>
          </div>
        </div>

        {/* Actions */}
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 8, flexShrink: 0 }}>
          <button onClick={handleLike} disabled={likeLoading}
            style={{
              display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 2,
              fontSize: 11, fontWeight: 600, cursor: user ? 'pointer' : 'default',
              color: liked ? 'var(--accent)' : 'var(--muted)',
              background: liked ? 'var(--accent-glow)' : 'transparent',
              border: `1px solid ${liked ? 'rgba(99,102,241,0.3)' : 'transparent'}`,
              borderRadius: 8, padding: '6px 10px', transition: 'all 0.2s',
              minWidth: 44
            }}>
            <span style={{ fontSize: 16 }}>{liked ? '♥' : '♡'}</span>
            <span>{likeCount}</span>
          </button>

          <button onClick={handleBookmark} disabled={bookmarkLoading}
            style={{
              fontSize: 16, cursor: user ? 'pointer' : 'default',
              color: bookmarked ? 'var(--warning)' : 'var(--muted)',
              background: 'transparent', border: 'none',
              padding: '4px 8px', borderRadius: 8, transition: 'all 0.2s'
            }}>
            {bookmarked ? '🔖' : '📌'}
          </button>
        </div>
      </div>
    </div>
  );
}
