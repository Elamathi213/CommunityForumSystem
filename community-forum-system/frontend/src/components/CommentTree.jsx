import { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { commentsAPI } from '../services/api';

function CommentNode({ comment, postId, onRefresh, depth = 0 }) {
  const { user } = useAuth();
  const [replying, setReplying] = useState(false);
  const [editing, setEditing] = useState(false);
  const [replyText, setReplyText] = useState('');
  const [editText, setEditText] = useState(comment.content);
  const [loading, setLoading] = useState(false);

  const handleReply = async () => {
    if (!replyText.trim() || loading) return;
    setLoading(true);
    try {
      await commentsAPI.add(postId, { content: replyText, parentId: comment.id });
      setReplyText(''); setReplying(false); onRefresh();
    } catch {} finally { setLoading(false); }
  };

  const handleEdit = async () => {
    if (!editText.trim() || loading) return;
    setLoading(true);
    try {
      await commentsAPI.update(comment.id, { content: editText });
      setEditing(false); onRefresh();
    } catch {} finally { setLoading(false); }
  };

  const handleDelete = async () => {
    if (!window.confirm('Delete this comment?')) return;
    try { await commentsAPI.delete(comment.id); onRefresh(); } catch {}
  };

  const isOwn = user && user.id === comment.authorId;

  return (
    <div style={{
      marginLeft: depth > 0 ? 24 : 0,
      borderLeft: depth > 0 ? '2px solid var(--border)' : 'none',
      paddingLeft: depth > 0 ? 16 : 0,
      marginTop: 12
    }}>
      <div style={{
        background: depth === 0 ? 'var(--surface2)' : 'rgba(255,255,255,0.02)',
        border: '1px solid var(--border)',
        borderRadius: 10, padding: '12px 16px'
      }}>
        {/* Header */}
        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
          <span style={{ fontSize: 13, fontWeight: 600, color: 'var(--accent)' }}>
            @{comment.authorUsername}
          </span>
          <span style={{ fontSize: 11, color: 'var(--muted)' }}>
            {new Date(comment.createdAt).toLocaleString()}
          </span>
        </div>

        {/* Content */}
        {editing ? (
          <div>
            <textarea
              value={editText}
              onChange={e => setEditText(e.target.value)}
              rows={3}
              style={{
                width: '100%', padding: '8px 12px', borderRadius: 8, fontSize: 13,
                background: 'var(--bg)', border: '1px solid var(--border)',
                color: 'var(--text)', resize: 'none', fontFamily: 'inherit'
              }}
            />
            <div style={{ display: 'flex', gap: 8, marginTop: 8 }}>
              <button onClick={handleEdit} disabled={loading}
                style={{ fontSize: 12, padding: '5px 14px', borderRadius: 7, background: 'var(--accent)', color: '#fff', border: 'none', cursor: 'pointer' }}>
                {loading ? 'Saving…' : 'Save'}
              </button>
              <button onClick={() => { setEditing(false); setEditText(comment.content); }}
                style={{ fontSize: 12, padding: '5px 14px', borderRadius: 7, background: 'var(--border)', color: 'var(--muted)', border: 'none', cursor: 'pointer' }}>
                Cancel
              </button>
            </div>
          </div>
        ) : (
          <p style={{ fontSize: 14, color: 'var(--text)', lineHeight: 1.6, whiteSpace: 'pre-wrap' }}>
            {comment.content}
          </p>
        )}

        {/* Actions */}
        {user && !editing && (
          <div style={{ display: 'flex', gap: 14, marginTop: 10 }}>
            <button onClick={() => setReplying(!replying)}
              style={{ fontSize: 12, color: 'var(--muted)', background: 'none', border: 'none', cursor: 'pointer', padding: 0 }}>
              ↩ Reply
            </button>
            {isOwn && (
              <>
                <button onClick={() => setEditing(true)}
                  style={{ fontSize: 12, color: 'var(--muted)', background: 'none', border: 'none', cursor: 'pointer', padding: 0 }}>
                  ✏ Edit
                </button>
                <button onClick={handleDelete}
                  style={{ fontSize: 12, color: 'var(--danger)', background: 'none', border: 'none', cursor: 'pointer', padding: 0 }}>
                  🗑 Delete
                </button>
              </>
            )}
          </div>
        )}

        {/* Reply box */}
        {replying && (
          <div style={{ marginTop: 12 }}>
            <textarea
              value={replyText}
              onChange={e => setReplyText(e.target.value)}
              placeholder={`Reply to @${comment.authorUsername}…`}
              rows={2}
              style={{
                width: '100%', padding: '8px 12px', borderRadius: 8, fontSize: 13,
                background: 'var(--bg)', border: '1px solid var(--border)',
                color: 'var(--text)', resize: 'none', fontFamily: 'inherit'
              }}
            />
            <div style={{ display: 'flex', gap: 8, marginTop: 8 }}>
              <button onClick={handleReply} disabled={loading}
                style={{ fontSize: 12, padding: '5px 14px', borderRadius: 7, background: 'var(--accent)', color: '#fff', border: 'none', cursor: 'pointer' }}>
                {loading ? 'Posting…' : 'Post Reply'}
              </button>
              <button onClick={() => { setReplying(false); setReplyText(''); }}
                style={{ fontSize: 12, padding: '5px 14px', borderRadius: 7, background: 'var(--border)', color: 'var(--muted)', border: 'none', cursor: 'pointer' }}>
                Cancel
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Nested replies */}
      {comment.replies?.map(reply => (
        <CommentNode key={reply.id} comment={reply} postId={postId} onRefresh={onRefresh} depth={depth + 1} />
      ))}
    </div>
  );
}

export default function CommentTree({ comments, postId, onRefresh }) {
  if (!comments?.length) {
    return <p style={{ color: 'var(--muted)', fontSize: 14, textAlign: 'center', padding: '24px 0' }}>No comments yet. Be the first!</p>;
  }
  return (
    <div>
      {comments.map(c => (
        <CommentNode key={c.id} comment={c} postId={postId} onRefresh={onRefresh} />
      ))}
    </div>
  );
}
