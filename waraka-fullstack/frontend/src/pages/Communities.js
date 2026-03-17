import React, { useEffect, useState, useCallback } from 'react';
import { communitiesAPI } from '../api';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';
import './Communities.css';

export default function Communities() {
  const { user } = useAuth();
  const [groups, setGroups] = useState([]);
  const [posts,  setPosts]  = useState([]);
  const [tab, setTab]       = useState('all');
  const [newPost, setNewPost] = useState('');
  const [selectedGroup, setSelectedGroup] = useState(null);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    try {
      const params = tab === 'mine' ? { show: 'mine' } : {};
      const [gRes, pRes] = await Promise.all([
        communitiesAPI.groups.list(params),
        communitiesAPI.posts.list(),
      ]);
      setGroups(gRes.data.results || gRes.data);
      setPosts(pRes.data.results || pRes.data);
    } catch { toast.error('Failed to load communities'); }
    finally { setLoading(false); }
  }, [tab]);

  useEffect(() => { load(); }, [load]);

  const toggleJoin = async (id) => {
    try {
      const { data } = await communitiesAPI.groups.join(id);
      setGroups(gs => gs.map(g => g.id === id ? { ...g, is_member: data.joined, member_count: data.member_count } : g));
      toast.success(data.joined ? 'Joined group! 👋' : 'Left group');
    } catch { toast.error('Could not update membership'); }
  };

  const likePost = async (id) => {
    try {
      const { data } = await communitiesAPI.posts.like(id);
      setPosts(ps => ps.map(p => p.id === id ? { ...p, like_count: data.like_count, is_liked: data.liked } : p));
    } catch {}
  };

  const submitPost = async e => {
    e.preventDefault();
    if (!newPost.trim() || !selectedGroup) { toast.error('Select a group and write something'); return; }
    try {
      const { data } = await communitiesAPI.posts.create({ content: newPost, group: selectedGroup });
      setPosts(ps => [data, ...ps]);
      setNewPost('');
      toast.success('Post shared! 🚀');
    } catch { toast.error('Could not post'); }
  };

  if (loading) return <div className="page-wrapper"><div className="loading-overlay"><div className="spinner spinner--lg" /></div></div>;

  return (
    <div className="page-wrapper">
      <div className="page-header">
        <h1 className="page-title">Study Communities</h1>
        <p className="page-subtitle">Connect with students who share your academic goals</p>
      </div>

      <div style={{ display:'grid', gridTemplateColumns:'1fr 360px', gap:20, alignItems:'start' }}>
        <div>
          {/* Tabs */}
          <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:14 }}>
            <div className="nav-tabs">
              {['all','mine'].map(t => (
                <div key={t} className={`nav-tab${tab===t?' active':''}`} onClick={() => setTab(t)}>
                  {t === 'all' ? 'All Groups' : 'My Groups'}
                </div>
              ))}
            </div>
          </div>

          <div style={{ display:'flex', flexDirection:'column', gap:8, marginBottom:20 }}>
            {groups.length === 0 ? (
              <div className="empty-state">
                <div className="empty-state__icon">⬡</div>
                <h3 className="empty-state__title">No groups found</h3>
              </div>
            ) : groups.map(g => (
              <div key={g.id} className={`group-card animate-fade-up${g.is_member?' group-card--joined':''}`}>
                <div style={{ display:'flex', alignItems:'center', gap:12 }}>
                  <span style={{ fontSize:24 }}>{g.icon}</span>
                  <div style={{ flex:1 }}>
                    <span style={{ fontSize:14, fontWeight:700, display:'block', marginBottom:3 }}>{g.name}</span>
                    <span style={{ fontSize:11, color:'var(--txt-muted)' }}>{g.description?.slice(0,80)}</span>
                  </div>
                  <button
                    className={`btn btn--sm${g.is_member?' btn--success':' btn--primary'}`}
                    onClick={() => toggleJoin(g.id)}
                  >
                    {g.is_member ? '✓ Joined' : '+ Join'}
                  </button>
                </div>
                <div style={{ display:'flex', gap:14, flexWrap:'wrap' }}>
                  <span style={{ fontSize:11, color:'var(--txt-secondary)' }}>👥 {g.member_count?.toLocaleString()} members</span>
                  <span style={{ fontSize:11, color:'var(--acc-secondary)' }}>🟢 {g.active_count} active now</span>
                  <span className="badge badge--default">{g.category}</span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Feed + post */}
        <div>
          <h3 style={{ fontSize:15, fontWeight:700, marginBottom:12 }}>Community Feed</h3>

          {/* New post */}
          <div className="card animate-fade-up" style={{ marginBottom:14 }}>
            <form onSubmit={submitPost}>
              <select
                className="input"
                style={{ marginBottom:8 }}
                value={selectedGroup||''}
                onChange={e => setSelectedGroup(Number(e.target.value)||null)}
              >
                <option value="">Select a group…</option>
                {groups.filter(g=>g.is_member).map(g => <option key={g.id} value={g.id}>{g.name}</option>)}
              </select>
              <textarea
                className="input"
                rows={3}
                placeholder="Share something with your community…"
                value={newPost}
                onChange={e => setNewPost(e.target.value)}
                style={{ resize:'vertical', marginBottom:8 }}
              />
              <button type="submit" className="btn btn--primary btn--sm">Share →</button>
            </form>
          </div>

          <div style={{ display:'flex', flexDirection:'column', gap:10 }}>
            {posts.map(p => (
              <div key={p.id} className="feed-post animate-fade-up">
                <div style={{ display:'flex', alignItems:'center', gap:8 }}>
                  <div className="feed-avatar">{p.author?.username?.[0]?.toUpperCase()}</div>
                  <div style={{ flex:1 }}>
                    <span style={{ fontSize:12, fontWeight:700, display:'block' }}>{p.author?.full_name || p.author?.username}</span>
                    <span style={{ fontSize:10, color:'var(--acc-primary)' }}>in {p.group_name}</span>
                  </div>
                  <span style={{ fontSize:10, color:'var(--txt-muted)', fontFamily:'var(--font-mono)' }}>
                    {new Date(p.created_at).toLocaleDateString()}
                  </span>
                </div>
                <p style={{ fontSize:12.5, color:'var(--txt-secondary)', lineHeight:1.6 }}>{p.content}</p>
                <div style={{ display:'flex', gap:6, borderTop:'1px solid var(--bdr)', paddingTop:8 }}>
                  <button
                    className={`feed-action-btn${p.is_liked?' liked':''}`}
                    onClick={() => likePost(p.id)}
                  >
                    {p.is_liked ? '❤️' : '🤍'} {p.like_count}
                  </button>
                  <button className="feed-action-btn">💬 {p.comment_count}</button>
                  <button className="feed-action-btn">↗ Share</button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
