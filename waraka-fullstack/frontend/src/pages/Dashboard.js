import React, { useEffect, useState, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { tasksAPI, habitsAPI } from '../api';
import PomodoroTimer from '../components/gamification/PomodoroTimer';
import AIChat from '../components/ai/AIChat';
import toast from 'react-hot-toast';
import './Dashboard.css';

function StatCard({ icon, label, value, sub, trend, trendUp, variant }) {
  return (
    <div className={`stat-card${variant ? ` stat-card--${variant}` : ''}`}>
      <div className="stat-icon">{icon}</div>
      <div className="stat-body">
        <span className="stat-label">{label}</span>
        <span className="stat-value">{value}</span>
        {sub && <span className="stat-sub">{sub}</span>}
      </div>
      {trend && (
        <span className={`stat-trend stat-trend--${trendUp ? 'up' : 'down'}`}>
          {trendUp ? '▲' : '▼'} {trend}
        </span>
      )}
    </div>
  );
}

export default function Dashboard() {
  const { user, refreshUser } = useAuth();
  const [tasks, setTasks]   = useState([]);
  const [habits, setHabits] = useState([]);
  const [loading, setLoading] = useState(true);

  const greeting = () => {
    const h = new Date().getHours();
    if (h < 12) return 'Good morning';
    if (h < 18) return 'Good afternoon';
    return 'Good evening';
  };

  const loadData = useCallback(async () => {
    try {
      const [tRes, hRes] = await Promise.all([
        tasksAPI.list({ today: 1 }),
        habitsAPI.list(),
      ]);
      setTasks(tRes.data.results || tRes.data);
      setHabits((hRes.data.results || hRes.data).slice(0, 4));
    } catch {
      // fallback silently
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { loadData(); }, [loadData]);

  const toggleTask = async (task) => {
    if (task.status === 'completed') return;
    try {
      await tasksAPI.complete(task.id);
      setTasks(ts => ts.map(t => t.id === task.id ? { ...t, status: 'completed' } : t));
      toast.success(`+${task.xp_reward} XP earned! ⚡`);
      refreshUser();
    } catch (e) {
      toast.error('Could not complete task');
    }
  };

  const toggleHabit = async (habit) => {
    try {
      if (habit.is_completed_today) {
        await habitsAPI.unmark(habit.id);
        setHabits(hs => hs.map(h => h.id === habit.id ? { ...h, is_completed_today: false } : h));
      } else {
        const { data } = await habitsAPI.complete(habit.id);
        setHabits(hs => hs.map(h => h.id === habit.id ? { ...h, is_completed_today: true, current_streak: data.streak } : h));
        toast.success(`Habit done! 🔥 ${data.streak} day streak`);
        refreshUser();
      }
    } catch { toast.error('Could not update habit'); }
  };

  const doneTasks  = tasks.filter(t => t.status === 'completed').length;
  const doneHabits = habits.filter(h => h.is_completed_today).length;
  const pct = tasks.length ? Math.round(doneTasks / tasks.length * 100) : 0;

  const weekDays = ['Mon','Tue','Wed','Thu','Fri','Sat','Sun'];
  const weekH    = [2.5, 4, 3, 5.5, 3.5, 6, 1];

  if (loading) return (
    <div className="page-wrapper">
      <div className="loading-overlay"><div className="spinner spinner--lg" /></div>
    </div>
  );

  return (
    <div className="page-wrapper">
      <div className="page-header">
        <div className="page-header__top">
          <div>
            <p style={{ fontSize: 12, color: 'var(--txt-secondary)', marginBottom: 3 }}>
              {greeting()}, {user?.first_name || user?.username} 👋
            </p>
            <h1 className="page-title">Dashboard</h1>
          </div>
          <div style={{ display:'flex', alignItems:'center', gap:12 }}>
            <span style={{ fontSize:12, color:'var(--txt-muted)', fontFamily:'var(--font-mono)' }}>
              {new Date().toLocaleDateString('en-US', { weekday:'long', month:'long', day:'numeric' })}
            </span>
            <Link to="/tasks" className="btn btn--primary btn--sm">+ New Task</Link>
          </div>
        </div>
      </div>

      {/* Stats */}
      <div className="grid-4 stagger-children" style={{ marginBottom: 16 }}>
        <StatCard icon="⚡" label="XP Points"  value={(user?.xp || 0).toLocaleString()} sub={`Level ${user?.level} · ${user?.level_title}`} trend="12%" trendUp />
        <StatCard icon="🔥" label="Day Streak" value={user?.streak || 0} sub="Keep it going!" trend="5%" trendUp variant="amber" />
        <StatCard icon="◈" label="Tasks Done"  value={`${doneTasks}/${tasks.length}`} sub="Today's tasks" variant="teal" />
        <StatCard icon="🪙" label="Tokens"      value={(user?.tokens || 0).toLocaleString()} sub="Spend in shop" variant="pink" />
      </div>

      <div className="db-grid stagger-children">

        {/* Level card */}
        <div className="card db-level-card animate-fade-up">
          <div className="lvl-header">
            <span className="lvl-badge">Lv {user?.level}</span>
            <span className="lvl-title">{user?.level_title}</span>
            <span className="lvl-xp">{user?.xp?.toLocaleString()} / {user?.xp_for_next_level?.toLocaleString()} XP</span>
          </div>
          <div className="progress-wrap" style={{ marginBottom: 12 }}>
            <div className="progress-header">
              <span className="progress-label">Level Progress</span>
              <span className="progress-pct">{user?.xp_progress}%</span>
            </div>
            <div className="progress-bar">
              <div className="progress-fill" style={{ width: `${user?.xp_progress || 0}%` }} />
            </div>
          </div>
          <div className="lvl-stats">
            <div className="lvl-stat"><span className="lvl-stat-val">{user?.badges_earned || 0}</span><span className="lvl-stat-label">Badges</span></div>
            <div className="lvl-stat"><span className="lvl-stat-val">#12</span><span className="lvl-stat-label">Rank</span></div>
            <div className="lvl-stat"><span className="lvl-stat-val">{user?.tokens || 0}</span><span className="lvl-stat-label">Tokens</span></div>
          </div>
          <div className="progress-wrap">
            <div className="progress-header">
              <span className="progress-label">Energy</span>
              <span className="progress-pct" style={{ color:'var(--acc-warn)' }}>75%</span>
            </div>
            <div className="progress-bar">
              <div className="progress-fill progress-fill--warn" style={{ width: '75%' }} />
            </div>
          </div>
        </div>

        {/* Weekly chart */}
        <div className="card span-2 animate-fade-up">
          <div style={{ display:'flex', justifyContent:'space-between', alignItems:'flex-start', marginBottom:14 }}>
            <div>
              <div style={{ fontFamily:'var(--font-display)', fontSize:14, fontWeight:700 }}>Study Activity</div>
              <div style={{ fontSize:11.5, color:'var(--txt-secondary)' }}>Hours studied this week</div>
            </div>
            <span style={{ fontFamily:'var(--font-display)', fontSize:20, fontWeight:700, color:'var(--acc-primary)' }}>
              {weekH.reduce((a,b)=>a+b,0).toFixed(1)}h
            </span>
          </div>
          <div className="db-chart-bars">
            {weekH.map((h, i) => (
              <div key={i} className="db-chart-bar-wrap">
                <div className="db-chart-bar" style={{ height: `${(h / Math.max(...weekH)) * 100}%` }} />
              </div>
            ))}
          </div>
          <div className="db-chart-labels">
            {weekDays.map(d => <span key={d}>{d}</span>)}
          </div>
        </div>

        {/* Pomodoro */}
        <div className="card animate-fade-up">
          <PomodoroTimer onSessionComplete={refreshUser} />
        </div>

        {/* Tasks */}
        <div className="card span-2 animate-fade-up">
          <div style={{ display:'flex', justifyContent:'space-between', alignItems:'flex-start', marginBottom:10 }}>
            <div>
              <div style={{ fontFamily:'var(--font-display)', fontSize:14, fontWeight:700 }}>Today's Tasks</div>
              <div style={{ fontSize:11.5, color:'var(--txt-secondary)' }}>{doneTasks} of {tasks.length} completed</div>
            </div>
            <Link to="/tasks" className="btn btn--ghost btn--sm">View All →</Link>
          </div>
          <div className="progress-wrap" style={{ marginBottom: 10 }}>
            <div className="progress-bar">
              <div className="progress-fill" style={{ width: `${pct}%` }} />
            </div>
          </div>
          <div className="db-task-list">
            {tasks.length === 0 ? (
              <div className="empty-state" style={{ padding:'20px', minHeight:'auto' }}>
                <span className="empty-state__icon">✦</span>
                <span className="empty-state__title">No tasks today</span>
              </div>
            ) : tasks.slice(0, 5).map(t => (
              <div
                key={t.id}
                className={`db-task-item${t.status === 'completed' ? ' done' : ''}`}
                onClick={() => toggleTask(t)}
              >
                <div className={`db-task-check${t.status === 'completed' ? ' on' : ''}`}>
                  {t.status === 'completed' && '✓'}
                </div>
                <span className="db-task-title">{t.title}</span>
                <span className={`badge badge--${t.priority === 'high' || t.priority === 'urgent' ? 'danger' : t.priority === 'medium' ? 'warn' : 'success'}`}>
                  {t.priority}
                </span>
                {t.due_date && <span className="db-task-due">{t.due_date}</span>}
              </div>
            ))}
          </div>
        </div>

        {/* Habits */}
        <div className="card animate-fade-up">
          <div style={{ display:'flex', justifyContent:'space-between', alignItems:'flex-start', marginBottom:10 }}>
            <div>
              <div style={{ fontFamily:'var(--font-display)', fontSize:14, fontWeight:700 }}>Today's Habits</div>
              <div style={{ fontSize:11.5, color:'var(--txt-secondary)' }}>{doneHabits}/{habits.length} done</div>
            </div>
            <Link to="/habits" className="btn btn--ghost btn--sm">View All →</Link>
          </div>
          <div className="db-habit-list">
            {habits.map(h => (
              <div
                key={h.id}
                className={`db-habit-item${h.is_completed_today ? ' done' : ''}`}
                onClick={() => toggleHabit(h)}
              >
                <span className="db-habit-icon">{h.icon}</span>
                <span className="db-habit-name">{h.name}</span>
                <span className="db-habit-streak">🔥 {h.current_streak}d</span>
                <div className={`toggle${h.is_completed_today ? ' on' : ''}`}>
                  <div className="toggle-thumb" />
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* AI Chat */}
        <div className="card span-3 animate-fade-up">
          <AIChat />
        </div>
      </div>
    </div>
  );
}
