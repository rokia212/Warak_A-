import React, { useState, useEffect, useCallback } from 'react';
import { tasksAPI } from '../api';
import toast from 'react-hot-toast';
import { useAuth } from '../context/AuthContext';
import './Tasks.css';

const PRIORITY_COLORS = { low:'success', medium:'warn', high:'danger', urgent:'danger' };
const FILTERS = ['all','pending','completed','high','urgent'];

export default function Tasks() {
  const { refreshUser } = useAuth();
  const [tasks, setTasks]       = useState([]);
  const [cats, setCats]         = useState([]);
  const [filter, setFilter]     = useState('all');
  const [loading, setLoading]   = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm]         = useState({ title:'', description:'', priority:'medium', due_date:'', category:'', tags:'' });
  const [submitting, setSubmitting] = useState(false);

  const load = useCallback(async () => {
    try {
      const params = filter === 'all' ? {} :
        ['pending','completed'].includes(filter) ? { status: filter } :
        { priority: filter };
      const [tRes, cRes] = await Promise.all([tasksAPI.list(params), tasksAPI.categories.list()]);
      setTasks(tRes.data.results || tRes.data);
      setCats(cRes.data.results || cRes.data);
    } catch { toast.error('Failed to load tasks'); }
    finally { setLoading(false); }
  }, [filter]);

  useEffect(() => { load(); }, [load]);

  const complete = async (task) => {
    if (task.status === 'completed') return;
    try {
      await tasksAPI.complete(task.id);
      setTasks(ts => ts.map(t => t.id === task.id ? { ...t, status:'completed' } : t));
      toast.success(`✅ +${task.xp_reward} XP`);
      refreshUser();
    } catch { toast.error('Could not complete task'); }
  };

  const deleteTask = async (id) => {
    if (!window.confirm('Delete this task?')) return;
    try {
      await tasksAPI.delete(id);
      setTasks(ts => ts.filter(t => t.id !== id));
      toast.success('Task deleted');
    } catch { toast.error('Could not delete task'); }
  };

  const handleSubmit = async e => {
    e.preventDefault();
    if (!form.title.trim()) return;
    setSubmitting(true);
    try {
      const payload = {
        ...form,
        tags: form.tags ? form.tags.split(',').map(t => t.trim()).filter(Boolean) : [],
        category: form.category || null,
      };
      if (!payload.due_date) delete payload.due_date;
      const { data } = await tasksAPI.create(payload);
      setTasks(ts => [data, ...ts]);
      setForm({ title:'', description:'', priority:'medium', due_date:'', category:'', tags:'' });
      setShowForm(false);
      toast.success('Task created! ✦');
    } catch { toast.error('Could not create task'); }
    finally { setSubmitting(false); }
  };

  const done  = tasks.filter(t => t.status === 'completed').length;
  const total = tasks.length;
  const pct   = total ? Math.round(done / total * 100) : 0;

  if (loading) return <div className="page-wrapper"><div className="loading-overlay"><div className="spinner spinner--lg" /></div></div>;

  return (
    <div className="page-wrapper">
      <div className="page-header">
        <div className="page-header__top">
          <div>
            <h1 className="page-title">Task Manager</h1>
            <p className="page-subtitle">{done} of {total} tasks completed</p>
          </div>
          <button className="btn btn--primary" onClick={() => setShowForm(s => !s)}>
            {showForm ? '✕ Cancel' : '+ New Task'}
          </button>
        </div>
      </div>

      {/* Progress bar */}
      <div className="progress-wrap" style={{ marginBottom: 18 }}>
        <div className="progress-header">
          <span className="progress-label">Overall Progress</span>
          <span className="progress-pct">{pct}%</span>
        </div>
        <div className="progress-bar" style={{ height: 6 }}>
          <div className="progress-fill progress-fill--dual" style={{ width:`${pct}%` }} />
        </div>
      </div>

      {/* Add form */}
      {showForm && (
        <div className="card tasks-form animate-fade-up" style={{ marginBottom: 18, borderColor:'rgba(108,99,255,0.3)' }}>
          <h3 style={{ marginBottom:14, fontSize:14, fontWeight:700 }}>New Task</h3>
          <form onSubmit={handleSubmit}>
            <div className="tasks-form__grid">
              <div className="input-group" style={{ gridColumn:'1/-1' }}>
                <label>Task Title *</label>
                <input className="input" value={form.title} onChange={e=>setForm(f=>({...f,title:e.target.value}))} placeholder="What needs to be done?" required />
              </div>
              <div className="input-group" style={{ gridColumn:'1/-1' }}>
                <label>Description</label>
                <textarea className="input" rows={2} value={form.description} onChange={e=>setForm(f=>({...f,description:e.target.value}))} placeholder="Optional details…" style={{ resize:'vertical' }} />
              </div>
              <div className="input-group">
                <label>Priority</label>
                <select className="input" value={form.priority} onChange={e=>setForm(f=>({...f,priority:e.target.value}))}>
                  <option value="low">Low</option>
                  <option value="medium">Medium</option>
                  <option value="high">High</option>
                  <option value="urgent">Urgent</option>
                </select>
              </div>
              <div className="input-group">
                <label>Due Date</label>
                <input className="input" type="date" value={form.due_date} onChange={e=>setForm(f=>({...f,due_date:e.target.value}))} />
              </div>
              <div className="input-group">
                <label>Category</label>
                <select className="input" value={form.category} onChange={e=>setForm(f=>({...f,category:e.target.value}))}>
                  <option value="">No category</option>
                  {cats.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                </select>
              </div>
              <div className="input-group">
                <label>Tags (comma-separated)</label>
                <input className="input" value={form.tags} onChange={e=>setForm(f=>({...f,tags:e.target.value}))} placeholder="math, hw, urgent" />
              </div>
            </div>
            <div style={{ display:'flex', gap:8, marginTop:14 }}>
              <button type="submit" className="btn btn--primary" disabled={submitting}>
                {submitting ? <span className="spinner" /> : 'Add Task →'}
              </button>
              <button type="button" className="btn btn--ghost" onClick={() => setShowForm(false)}>Cancel</button>
            </div>
          </form>
        </div>
      )}

      {/* Filters */}
      <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:14, flexWrap:'wrap', gap:8 }}>
        <div className="nav-tabs">
          {FILTERS.map(f => (
            <div key={f} className={`nav-tab${filter===f?' active':''}`} onClick={()=>setFilter(f)}>
              {f.charAt(0).toUpperCase()+f.slice(1)}
              <span style={{ fontSize:10, fontFamily:'var(--font-mono)', marginLeft:4, color:'var(--txt-muted)' }}>
                {f==='all'?total:f==='pending'?tasks.filter(t=>t.status==='pending').length:f==='completed'?done:tasks.filter(t=>t.priority===f).length}
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* Task list */}
      <div className="tasks-list stagger-children">
        {tasks.length === 0 ? (
          <div className="empty-state">
            <div className="empty-state__icon">✦</div>
            <h3 className="empty-state__title">No tasks here</h3>
            <p className="empty-state__desc">Add a task above to get started</p>
          </div>
        ) : tasks.map(task => (
          <div key={task.id} className={`task-card animate-fade-up${task.status==='completed'?' task-card--done':''}`}>
            <div
              className={`task-card__check${task.status==='completed'?' on':''}`}
              onClick={() => complete(task)}
            >{task.status==='completed'&&'✓'}</div>

            <div className="task-card__body">
              <div className="task-card__title">{task.title}</div>
              {task.description && <div className="task-card__desc">{task.description}</div>}
              <div className="task-card__meta">
                {task.category_detail && <span className="badge badge--default">{task.category_detail.name}</span>}
                <span className={`badge badge--${PRIORITY_COLORS[task.priority]}`}>{task.priority}</span>
                {task.due_date && (
                  <span style={{ fontSize:11, color: task.is_overdue?'var(--acc-danger)':'var(--txt-muted)', fontFamily:'var(--font-mono)' }}>
                    📅 {task.due_date}{task.is_overdue && ' · Overdue'}
                  </span>
                )}
                {task.tags?.map(tag => <span key={tag} className="badge badge--primary">{tag}</span>)}
              </div>
              {task.subtasks?.length > 0 && (
                <div style={{ marginTop:6, fontSize:11, color:'var(--txt-muted)' }}>
                  {task.subtasks.filter(s=>s.completed).length}/{task.subtasks.length} subtasks
                </div>
              )}
            </div>

            <div className="task-card__actions">
              <span className="task-card__xp">+{task.xp_reward} XP</span>
              <button
                className="task-card__delete"
                onClick={e => { e.stopPropagation(); deleteTask(task.id); }}
                title="Delete"
              >✕</button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
