import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { authAPI } from '../api';
import toast from 'react-hot-toast';
import './Settings.css';

const NOTIF_FIELDS = [
  { key:'notif_daily_reminder',  label:'Daily Reminder',    desc:'Morning nudge to start studying' },
  { key:'notif_task_reminder',   label:'Task Reminders',    desc:'Alerts 1 hour before deadlines' },
  { key:'notif_habit_reminder',  label:'Habit Reminders',   desc:'Daily reminders for habits' },
  { key:'notif_streak_alert',    label:'Streak Alerts',     desc:'Notified if your streak is at risk' },
  { key:'notif_weekly_report',   label:'Weekly Report',     desc:'Summary email every Sunday' },
  { key:'notif_community',       label:'Community Updates', desc:'New posts in your groups' },
];

export default function Settings() {
  const { user, setUser, logout } = useAuth();
  const [profile, setProfile] = useState({
    first_name: user?.first_name || '',
    last_name:  user?.last_name  || '',
    username:   user?.username   || '',
    email:      user?.email      || '',
    bio:        user?.bio        || '',
    timezone:   user?.timezone   || 'UTC',
    university: user?.university || '',
    major:      user?.major      || '',
  });
  const [notifs, setNotifs] = useState({
    notif_daily_reminder:  user?.notif_daily_reminder  ?? true,
    notif_task_reminder:   user?.notif_task_reminder   ?? true,
    notif_habit_reminder:  user?.notif_habit_reminder  ?? true,
    notif_streak_alert:    user?.notif_streak_alert    ?? true,
    notif_weekly_report:   user?.notif_weekly_report   ?? false,
    notif_community:       user?.notif_community       ?? true,
  });
  const [saving, setSaving]   = useState(false);
  const [theme, setTheme]     = useState('dark');

  const saveProfile = async e => {
    e.preventDefault();
    setSaving(true);
    try {
      const { data } = await authAPI.updateProfile({ ...profile, ...notifs });
      setUser(data);
      toast.success('Profile saved! ✓');
    } catch (err) {
      const errors = err.response?.data;
      if (errors) toast.error(Object.values(errors)[0]?.[0] || 'Save failed');
      else toast.error('Could not save profile');
    } finally {
      setSaving(false);
    }
  };

  const toggleNotif = key => {
    const val = !notifs[key];
    setNotifs(n => ({ ...n, [key]: val }));
    authAPI.updateProfile({ [key]: val }).catch(() => {});
  };

  const handleDelete = async () => {
    if (!window.confirm('Are you absolutely sure? This cannot be undone.')) return;
    toast.error('Account deletion requires contacting support.');
  };

  const initials = (user?.first_name?.[0] || user?.username?.[0] || 'W').toUpperCase();

  return (
    <div className="page-wrapper">
      <div className="page-header">
        <h1 className="page-title">Settings</h1>
        <p className="page-subtitle">Manage your account and preferences</p>
      </div>

      <div className="settings-layout">
        <div className="settings-panel">
          {/* Profile */}
          <div className="card">
            <h2 className="settings-title">Profile</h2>
            <div className="settings-avatar-row">
              <div className="settings-avatar">{initials}</div>
              <div>
                <p style={{ fontSize:13, color:'var(--txt-secondary)' }}>Profile Photo</p>
                <button className="btn btn--ghost btn--sm" style={{ marginTop:6 }}>Upload Photo</button>
              </div>
            </div>
            <form onSubmit={saveProfile}>
              <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:10, marginBottom:10 }}>
                <div className="input-group">
                  <label>First Name</label>
                  <input className="input" value={profile.first_name} onChange={e=>setProfile(p=>({...p,first_name:e.target.value}))} placeholder="Alex" />
                </div>
                <div className="input-group">
                  <label>Last Name</label>
                  <input className="input" value={profile.last_name} onChange={e=>setProfile(p=>({...p,last_name:e.target.value}))} placeholder="Chen" />
                </div>
                <div className="input-group">
                  <label>Username</label>
                  <input className="input" value={profile.username} onChange={e=>setProfile(p=>({...p,username:e.target.value}))} />
                </div>
                <div className="input-group">
                  <label>Email</label>
                  <input className="input" type="email" value={profile.email} onChange={e=>setProfile(p=>({...p,email:e.target.value}))} />
                </div>
                <div className="input-group">
                  <label>University</label>
                  <input className="input" value={profile.university} onChange={e=>setProfile(p=>({...p,university:e.target.value}))} placeholder="Cairo University" />
                </div>
                <div className="input-group">
                  <label>Major</label>
                  <input className="input" value={profile.major} onChange={e=>setProfile(p=>({...p,major:e.target.value}))} placeholder="Computer Science" />
                </div>
                <div className="input-group" style={{ gridColumn:'1/-1' }}>
                  <label>Bio</label>
                  <textarea className="input" rows={2} value={profile.bio} onChange={e=>setProfile(p=>({...p,bio:e.target.value}))} placeholder="Tell us about yourself…" style={{ resize:'vertical' }} />
                </div>
                <div className="input-group">
                  <label>Timezone</label>
                  <select className="input" value={profile.timezone} onChange={e=>setProfile(p=>({...p,timezone:e.target.value}))}>
                    {['UTC','UTC+1','UTC+2','UTC+3','UTC-5','UTC-8'].map(tz => <option key={tz} value={tz}>{tz}</option>)}
                  </select>
                </div>
              </div>
              <button type="submit" className="btn btn--primary" disabled={saving}>
                {saving ? <span className="spinner" /> : 'Save Changes'}
              </button>
            </form>
          </div>

          {/* Notifications */}
          <div className="card">
            <h2 className="settings-title">Email Notifications</h2>
            <p style={{ fontSize:12, color:'var(--txt-secondary)', marginBottom:14 }}>Control which emails Waraka sends you</p>
            {NOTIF_FIELDS.map(n => (
              <div key={n.key} className="notif-row">
                <div>
                  <span style={{ fontSize:13, fontWeight:600, display:'block', marginBottom:2 }}>{n.label}</span>
                  <span style={{ fontSize:11, color:'var(--txt-muted)' }}>{n.desc}</span>
                </div>
                <div className={`toggle${notifs[n.key]?' on':''}`} onClick={() => toggleNotif(n.key)}>
                  <div className="toggle-thumb" />
                </div>
              </div>
            ))}
          </div>

          {/* Appearance */}
          <div className="card">
            <h2 className="settings-title">Appearance</h2>
            <div style={{ display:'flex', gap:10, marginTop:10 }}>
              {[['🌙','dark','Dark'],['☀️','light','Light'],['💻','system','System']].map(([icon,val,label]) => (
                <button
                  key={val}
                  className={`theme-opt${theme===val?' theme-opt--active':''}`}
                  onClick={() => setTheme(val)}
                >
                  <span style={{ fontSize:18 }}>{icon}</span>
                  <span>{label}</span>
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Sidebar panel */}
        <div style={{ display:'flex', flexDirection:'column', gap:14 }}>
          {/* Account */}
          <div className="card">
            <h2 className="settings-title" style={{ marginBottom:12 }}>Account Status</h2>
            <span style={{ fontSize:12, fontWeight:700, color:'var(--acc-warn)', display:'block', marginBottom:6 }}>⚡ Free Plan</span>
            <p style={{ fontSize:12, color:'var(--txt-secondary)', marginBottom:12, lineHeight:1.6 }}>
              Upgrade to Pro for unlimited AI coaching, advanced analytics, and more.
            </p>
            <button className="btn btn--primary btn--full">Upgrade to Pro →</button>
          </div>

          {/* Stats summary */}
          <div className="card">
            <h2 className="settings-title" style={{ marginBottom:12 }}>Your Stats</h2>
            {[
              ['Total XP', (user?.xp||0).toLocaleString()],
              ['Level', user?.level || 1],
              ['Streak', `${user?.streak||0} days`],
              ['Tasks Done', user?.tasks_completed||0],
              ['Study Hours', `${Math.round((user?.total_study_minutes||0)/60)}h`],
            ].map(([label,val]) => (
              <div key={label} style={{ display:'flex', justifyContent:'space-between', padding:'7px 0', borderBottom:'1px solid var(--bdr)' }}>
                <span style={{ fontSize:12, color:'var(--txt-secondary)' }}>{label}</span>
                <span style={{ fontSize:12, fontWeight:700, fontFamily:'var(--font-mono)' }}>{val}</span>
              </div>
            ))}
          </div>

          {/* Danger zone */}
          <div className="card" style={{ borderColor:'rgba(239,68,68,0.15)' }}>
            <h2 className="settings-title" style={{ marginBottom:8, color:'var(--acc-danger)' }}>Danger Zone</h2>
            <p style={{ fontSize:12, color:'var(--txt-secondary)', marginBottom:12 }}>These actions are permanent and irreversible.</p>
            <button className="btn btn--danger btn--sm btn--full" style={{ marginBottom:8 }}>Reset All Progress</button>
            <button className="btn btn--danger btn--sm btn--full" onClick={handleDelete}>Delete Account</button>
          </div>
        </div>
      </div>
    </div>
  );
}
