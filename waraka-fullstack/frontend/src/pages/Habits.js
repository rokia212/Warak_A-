import React, { useState, useEffect, useCallback } from 'react';
import { habitsAPI } from '../api';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';
import './Habits.css';

const DAYS = ['M','T','W','T','F','S','S'];

export default function Habits() {
  const { refreshUser } = useAuth();
  const [habits, setHabits] = useState([]);
  const [stats, setStats]   = useState({});
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ name:'', icon:'✦', color:'#6c63ff', category:'Study', frequency:'daily', goal_minutes:30 });

  const load = useCallback(async () => {
    try {
      const [hRes, sRes] = await Promise.all([habitsAPI.list(), habitsAPI.stats()]);
      setHabits(hRes.data.results || hRes.data);
      setStats(sRes.data);
    } catch { toast.error('Failed to load habits'); }
    finally { setLoading(false); }
  }, []);

  useEffect(() => { load(); }, [load]);

  const toggleHabit = async (habit) => {
    try {
      if (habit.is_completed_today) {
        await habitsAPI.unmark(habit.id);
        setHabits(hs => hs.map(h => h.id === habit.id ? { ...h, is_completed_today: false } : h));
        toast('Unmarked ✓');
      } else {
        const { data } = await habitsAPI.complete(habit.id);
        setHabits(hs => hs.map(h => h.id === habit.id ? {
          ...h, is_completed_today: true,
          current_streak: data.streak,
        } : h));
        toast.success(`🔥 ${data.streak} day streak! +${habit.xp_reward} XP`);
        refreshUser();
      }
    } catch { toast.error('Could not update habit'); }
  };

  const handleCreate = async e => {
    e.preventDefault();
    try {
      const { data } = await habitsAPI.create(form);
      setHabits(hs => [...hs, data]);
      setShowForm(false);
      setForm({ name:'', icon:'✦', color:'#6c63ff', category:'Study', frequency:'daily', goal_minutes:30 });
      toast.success('Habit created! ◎');
    } catch { toast.error('Could not create habit'); }
  };

  const deleteHabit = async id => {
    if (!window.confirm('Delete this habit?')) return;
    try {
      await habitsAPI.delete(id);
      setHabits(hs => hs.filter(h => h.id !== id));
      toast.success('Habit deleted');
    } catch { toast.error('Could not delete habit'); }
  };

  if (loading) return <div className="page-wrapper"><div className="loading-overlay"><div className="spinner spinner--lg" /></div></div>;

  return (
    <div className="page-wrapper">
      <div className="page-header">
        <div className="page-header__top">
          <div>
            <h1 className="page-title">Habit Tracker</h1>
            <p className="page-subtitle">Build powerful daily habits that stick</p>
          </div>
          <button className="btn btn--primary" onClick={() => setShowForm(s => !s)}>
            {showForm ? '✕ Cancel' : '+ New Habit'}
          </button>
        </div>
      </div>

      {/* Stats row */}
      <div className="grid-4 stagger-children" style={{ marginBottom:20 }}>
        {[
          { icon:'✅', val:`${stats.today_done||0}/${stats.total||0}`, label:'Done Today' },
          { icon:'🔥', val:stats.best_streak||0, label:'Best Streak' },
          { icon:'⚡', val:stats.total_streak_days||0, label:'Total Streak Days' },
          { icon:'📊', val:`${stats.today_rate||0}%`, label:'Completion Rate' },
        ].map((s,i) => (
          <div key={i} className="card card--hover" style={{ textAlign:'center', gap:4, display:'flex', flexDirection:'column', alignItems:'center', padding:18 }}>
            <span style={{ fontSize:22 }}>{s.icon}</span>
            <span style={{ fontFamily:'var(--font-display)', fontSize:26, fontWeight:800, letterSpacing:'-0.03em' }}>{s.val}</span>
            <span style={{ fontSize:11, color:'var(--txt-muted)', textTransform:'uppercase', letterSpacing:'0.07em' }}>{s.label}</span>
          </div>
        ))}
      </div>

      {/* Add habit form */}
      {showForm && (
        <div className="card animate-fade-up" style={{ marginBottom:18, borderColor:'rgba(108,99,255,0.3)' }}>
          <h3 style={{ marginBottom:14, fontSize:14, fontWeight:700 }}>New Habit</h3>
          <form onSubmit={handleCreate}>
            <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:10 }}>
              <div className="input-group" style={{ gridColumn:'1/-1' }}>
                <label>Habit Name *</label>
                <input className="input" value={form.name} onChange={e=>setForm(f=>({...f,name:e.target.value}))} placeholder="e.g. Read 30 Pages" required />
              </div>
              <div className="input-group">
                <label>Icon (emoji)</label>
                <input className="input" value={form.icon} onChange={e=>setForm(f=>({...f,icon:e.target.value}))} placeholder="📚" maxLength={2} />
              </div>
              <div className="input-group">
                <label>Category</label>
                <input className="input" value={form.category} onChange={e=>setForm(f=>({...f,category:e.target.value}))} placeholder="Study, Health, etc." />
              </div>
              <div className="input-group">
                <label>Frequency</label>
                <select className="input" value={form.frequency} onChange={e=>setForm(f=>({...f,frequency:e.target.value}))}>
                  <option value="daily">Daily</option>
                  <option value="weekdays">Weekdays</option>
                  <option value="weekends">Weekends</option>
                </select>
              </div>
              <div className="input-group">
                <label>Goal (minutes)</label>
                <input className="input" type="number" min={1} value={form.goal_minutes} onChange={e=>setForm(f=>({...f,goal_minutes:parseInt(e.target.value)}))} />
              </div>
            </div>
            <div style={{ display:'flex', gap:8, marginTop:14 }}>
              <button type="submit" className="btn btn--primary">Create Habit →</button>
              <button type="button" className="btn btn--ghost" onClick={()=>setShowForm(false)}>Cancel</button>
            </div>
          </form>
        </div>
      )}

      {/* Habits grid */}
      <div className="grid-2 stagger-children">
        {habits.length === 0 ? (
          <div className="empty-state" style={{ gridColumn:'1/-1' }}>
            <div className="empty-state__icon">◎</div>
            <h3 className="empty-state__title">No habits yet</h3>
            <p className="empty-state__desc">Create your first habit to start building daily routines</p>
          </div>
        ) : habits.map(h => (
          <div key={h.id} className={`habit-card animate-fade-up${h.is_completed_today?' habit-card--done':''}`}>
            <div className="habit-card__top">
              <span className="habit-card__icon">{h.icon}</span>
              <div className="habit-card__info">
                <span className="habit-card__name">{h.name}</span>
                <div style={{ display:'flex', gap:4, flexWrap:'wrap' }}>
                  <span className="badge badge--default">{h.category}</span>
                  <span className="badge badge--warn">{h.frequency}</span>
                </div>
              </div>
              <div style={{ display:'flex', flexDirection:'column', gap:6, alignItems:'flex-end' }}>
                <button
                  className={`btn btn--sm${h.is_completed_today?' btn--success':' btn--secondary'}`}
                  onClick={() => toggleHabit(h)}
                >
                  {h.is_completed_today ? '✓ Done' : 'Mark Done'}
                </button>
                <button
                  style={{ background:'none', border:'none', color:'var(--txt-muted)', cursor:'pointer', fontSize:11 }}
                  onClick={() => deleteHabit(h.id)}
                >
                  delete
                </button>
              </div>
            </div>

            <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center' }}>
              <span style={{ fontSize:12, fontWeight:600, color:'var(--acc-warn)' }}>🔥 {h.current_streak} day streak</span>
              <span style={{ fontSize:11, color:'var(--txt-muted)', fontFamily:'var(--font-mono)' }}>Goal: {h.goal_minutes} min</span>
            </div>

            {/* Week grid */}
            <div className="habit-week">
              {(h.week_data || DAYS.map((_,i)=>({ day:DAYS[i], completed:false }))).map((d, i) => (
                <div key={i} className={`habit-week__day${d.completed?' filled':''}`}>
                  {d.day || DAYS[i]}
                </div>
              ))}
            </div>

            <div className="progress-wrap">
              <div className="progress-header">
                <span className="progress-label">This week</span>
                <span className="progress-pct">{h.completion_rate_7d || 0}%</span>
              </div>
              <div className="progress-bar">
                <div className={`progress-fill${h.is_completed_today?' progress-fill--success':''}`}
                  style={{ width: `${h.completion_rate_7d || 0}%` }}
                />
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
