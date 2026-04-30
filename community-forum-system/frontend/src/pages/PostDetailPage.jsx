import { useEffect, useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { postsAPI, commentsAPI } from '../services/api';
import { useAuth } from '../context/AuthContext';
import CommentTree from '../components/CommentTree';

export default function PostDetailPage() {
  const { id } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [post, setPost] = useState(null);
  const [comments, setComments] = useState([]);
  const [newComment, setNewComment] = useState('');
  const [loading, setLoading] = useState(true);
  const [commenting, setCommenting] = useState(false);
  const [liked, setLiked] = useState(false);
  const [likeCount, setLikeCount] = useState(0);
  const [bookmarked, setBookmarked] = useState(false);

  const fetchPost = async () => {
    try {
      const res = await postsAPI.getOne(id);
      setPost(res.data);
      setLiked(res.data.likedByCurrentUser);
      setLikeCount(res.data.likeCount);
      setBookmarked(res.data.bookmarkedByCurrentUser);
    } catch { navigate('/'); }
    finally { setLoading(false); }
  };

  const fetchComments = async () => {
    try {
      const res = await commentsAPI.getForPost(id);
      setComments(res.data);
    } catch {}
  };

  useEffect(() => { fetchPost(); fetchComments(); }, [id]);

  const handleLike = async () => {
    if (!user) return navigate('/login');
    await postsAPI.toggleLike(id);
    setLiked(prev => !prev);
    setLikeCount(prev => liked ? prev - 1 : prev + 1);
  };

  const handleBookmark = async () => {
    if (!user) return navigate('/login');
    await postsAPI.toggleBookmark(id);
    setBookmarked(prev => !prev);
  };

  const handleComment = async (e) => {
    e.preventDefault();
    if (!newComment.trim() || commenting) return;
    setCommenting(true);
    try {
      await commentsAPI.add(id, { content: newComment });
      setNewComment('');
      fetchComments();
    } catch {} finally { setCommenting(false); }
  };

  const handleDeletePost = async () => {
    if (!window.confirm('Delete this post permanently?')) return;
    await postsAPI.delete(id);
    navigate('/');
  };

  if (loading) return (
    <div style={{ textAlign: 'center', padding: '80px 0', color: 'var(--muted)' }}>Loading…</div>
  );
  if (!post) return null;

  return (
    <div style={{ maxWidth: 760, margin: '0 auto' }}>
      {/* Back */}
      <button onClick={() => navigate(-1)}
        style={{ display: 'inline-flex', alignItems: 'center', gap: 6, fontSize: 13, color: 'var(--muted)',
          background: 'none', border: 'none', cursor: 'pointer', marginBottom: 20, padding: 0 }}>
        ← Back
      </button>

      {/* Post */}
      <div style={{ background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 16, padding: '32px' }}>
        {post.categoryName && (
          <span style={{ display: 'inline-block', marginBottom: 14, padding: '3px 12px', borderRadius: 20,
            fontSize: 11, fontWeight: 600, background: 'var(--accent-glow)', color: 'var(--accent)',
            border: '1px solid rgba(99,102,241,0.25)' }}>
            {post.categoryName}
          </span>
        )}

        <h1 style={{ fontFamily: 'Playfair Display, serif', fontSize: 28, fontWeight: 800, lineHeight: 1.3, marginBottom: 16 }}>
          {post.title}
        </h1>

        <div style={{ display: 'flex', alignItems: 'center', gap: 16, marginBottom: 24, paddingBottom: 20,
          borderBottom: '1px solid var(--border)', flexWrap: 'wrap' }}>
          <Link to={`/profile/${post.authorId}`}
            style={{ fontSize: 13, color: 'var(--accent)', fontWeight: 600, display: 'flex', alignItems: 'center', gap: 6 }}>
            <span style={{ width: 26, height: 26, borderRadius: '50%', background: 'var(--accent-glow)',
              border: '1px solid var(--accent)', display: 'inline-flex', alignItems: 'center',
              justifyContent: 'center', fontSize: 11, fontWeight: 700 }}>
              {post.authorUsername?.[0]?.toUpperCase()}
            </span>
            @{post.authorUsername}
          </Link>
          <span style={{ fontSize: 12, color: 'var(--muted)' }}>
            {new Date(post.createdAt).toLocaleDateString('en-US', { year:'numeric', month:'long', day:'numeric' })}
          </span>
          {post.updatedAt && (
            <span style={{ fontSize: 11, color: 'var(--muted)', fontStyle: 'italic' }}>
              (edited)
            </span>
          )}
        </div>

        <p style={{ fontSize: 15, lineHeight: 1.8, color: 'var(--text)', whiteSpace: 'pre-wrap', marginBottom: 28 }}>
          {post.description}
        </p>

        {/* Post actions */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 12, paddingTop: 20, borderTop: '1px solid var(--border)', flexWrap: 'wrap' }}>
          <button onClick={handleLike}
            style={{ display: 'flex', alignItems: 'center', gap: 7, padding: '7px 16px', borderRadius: 9, fontSize: 13, fontWeight: 600,
              background: liked ? 'var(--accent-glow)' : 'var(--surface2)',
              border: `1px solid ${liked ? 'rgba(99,102,241,0.4)' : 'var(--border)'}`,
              color: liked ? 'var(--accent)' : 'var(--muted)', cursor: 'pointer', transition: 'all 0.2s' }}>
            {liked ? '♥' : '♡'} {likeCount} {likeCount === 1 ? 'like' : 'likes'}
          </button>

          <button onClick={handleBookmark}
            style={{ display: 'flex', alignItems: 'center', gap: 7, padding: '7px 16px', borderRadius: 9, fontSize: 13, fontWeight: 600,
              background: bookmarked ? 'rgba(245,158,11,0.1)' : 'var(--surface2)',
              border: `1px solid ${bookmarked ? 'rgba(245,158,11,0.4)' : 'var(--border)'}`,
              color: bookmarked ? 'var(--warning)' : 'var(--muted)', cursor: 'pointer', transition: 'all 0.2s' }}>
            {bookmarked ? '🔖 Saved' : '📌 Save'}
          </button>

          <span style={{ fontSize: 13, color: 'var(--muted)', marginLeft: 4 }}>
            💬 {comments.length} comment{comments.length !== 1 ? 's' : ''}
          </span>

          {user && user.id === post.authorId && (
            <div style={{ display: 'flex', gap: 8, marginLeft: 'auto' }}>
              <Link to={`/edit-post/${post.id}`}
                style={{ padding: '7px 16px', borderRadius: 9, fontSize: 13, fontWeight: 600,
                  background: 'var(--surface2)', border: '1px solid var(--border)', color: 'var(--muted)' }}>
                ✏ Edit
              </Link>
              <button onClick={handleDeletePost}
                style={{ padding: '7px 16px', borderRadius: 9, fontSize: 13, fontWeight: 600,
                  background: 'rgba(239,68,68,0.08)', border: '1px solid rgba(239,68,68,0.25)',
                  color: 'var(--danger)', cursor: 'pointer' }}>
                🗑 Delete
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Comments section */}
      <div style={{ background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 16, padding: '28px', marginTop: 20 }}>
        <h2 style={{ fontSize: 18, fontWeight: 700, marginBottom: 20 }}>
          Comments ({comments.length})
        </h2>

        {/* New comment form */}
        {user ? (
          <form onSubmit={handleComment} style={{ marginBottom: 28 }}>
            <textarea
              value={newComment}
              onChange={e => setNewComment(e.target.value)}
              placeholder="Share your thoughts…"
              rows={3}
              style={{ width: '100%', padding: '12px 14px', borderRadius: 10, fontSize: 14,
                background: 'var(--bg)', border: '1px solid var(--border)', color: 'var(--text)',
                resize: 'vertical', fontFamily: 'inherit', lineHeight: 1.6 }}
            />
            <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: 10 }}>
              <button type="submit" disabled={commenting || !newComment.trim()}
                style={{ padding: '8px 20px', borderRadius: 9, fontSize: 14, fontWeight: 600,
                  background: 'var(--accent)', color: '#fff', border: 'none',
                  cursor: commenting || !newComment.trim() ? 'not-allowed' : 'pointer',
                  opacity: commenting || !newComment.trim() ? 0.6 : 1 }}>
                {commenting ? 'Posting…' : 'Post Comment'}
              </button>
            </div>
          </form>
        ) : (
          <div style={{ marginBottom: 24, padding: '14px 18px', borderRadius: 10, fontSize: 14,
            background: 'var(--surface2)', border: '1px solid var(--border)', color: 'var(--muted)', textAlign: 'center' }}>
            <Link to="/login" style={{ color: 'var(--accent)', fontWeight: 600 }}>Sign in</Link> to leave a comment
          </div>
        )}

        <CommentTree comments={comments} postId={id} onRefresh={fetchComments} />
      </div>
    </div>
  );
}
