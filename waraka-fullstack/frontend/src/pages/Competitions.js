import React, { useEffect, useState } from 'react';
import { competitionsAPI, authAPI } from '../api';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';
import './Competitions.css';

export default function Competitions() {
  const { user } = useAuth();
  const [leaders, setLeaders]       = useState([]);
  const [challenges, setChallenges] = useState([]);
  const [myChallenges, setMyChallenges] = useState([]);
  const [loading, setLoading]       = useState(true);

  useEffect(() => {
    Promise.all([
      authAPI.leaderboard(),
      competitionsAPI.challenges(),
      competitionsAPI.myChallenges(),
    ]).then(([lRes, cRes, mRes]) => {
      setLeaders(lRes.data);
      setChallenges(cRes.data.results || cRes.data);
      setMyChallenges(mRes.data.results || mRes.data);
    }).catch(() => {}).finally(() => setLoading(false));
  }, []);

  const joinChallenge = async (id) => {
    try {
      await competitionsAPI.join(id);
      const { data } = await competitionsAPI.myChallenges();
      setMyChallenges(data.results || data);
      toast.success('Challenge joined! ⚔️');
    } catch { toast.error('Could not join challenge'); }
  };

  const top3 = leaders.slice(0, 3);
  const rest  = leaders.slice(3);
  const podiumOrder = top3.length >= 3 ? [top3[1], top3[0], top3[2]] : top3;
  const podiumClasses = ['pod-2nd','pod-1st','pod-3rd'];
  const podiumLabels  = ['🥈 2nd','🏆 1st','🥉 3rd'];

  if (loading) return <div className="page-wrapper"><div className="loading-overlay"><div className="spinner spinner--lg" /></div></div>;

  return (
    <div className="page-wrapper">
      <div className="page-header">
        <h1 className="page-title">Competitions</h1>
        <p className="page-subtitle">Compete with students worldwide and climb the ranks</p>
      </div>

      {/* Podium */}
      {top3.length >= 3 && (
        <div className="card podium animate-fade-up" style={{ marginBottom:18 }}>
          {podiumOrder.map((p, i) => (
            <div key={p.id} className={`pod-item ${podiumClasses[i]}`}>
              {i === 1 && <span className="animate-float" style={{ fontSize:20, textAlign:'center', display:'block' }}>👑</span>}
              <div className="pod-avatar">{p.username?.[0]?.toUpperCase()}</div>
              <span className="pod-name">{p.full_name || p.username}</span>
              <span className="pod-xp">{p.xp?.toLocaleString()} XP</span>
              <div className="pod-plinth">{podiumLabels[i]}</div>
            </div>
          ))}
        </div>
      )}

      <div style={{ display:'grid', gridTemplateColumns:'1fr 300px', gap:16, alignItems:'start' }}>
        {/* Leaderboard */}
        <div>
          <div className="card animate-fade-up">
            <div className="lb-header">
              <span>Rank</span><span>Student</span><span>Level</span><span>Streak</span><span>XP</span>
            </div>
            {leaders.map(p => (
              <div key={p.id} className={`lb-row${p.is_me ? ' lb-row--me' : ''}`}>
                <div style={{ display:'flex', alignItems:'center', gap:5 }}>
                  <span style={{ fontFamily:'var(--font-mono)', fontSize:13, fontWeight:700 }}>{p.rank}</span>
                </div>
                <div style={{ display:'flex', alignItems:'center', gap:8 }}>
                  <div className="lb-avatar">{p.username?.[0]?.toUpperCase()}</div>
                  <div>
                    <span style={{ fontSize:13, fontWeight:500, display:'block' }}>{p.full_name || p.username}</span>
                    {p.is_me && <span className="badge badge--primary" style={{ fontSize:9 }}>You</span>}
                  </div>
                </div>
                <span style={{ fontSize:12, color:'var(--txt-secondary)', fontFamily:'var(--font-mono)' }}>Lv {p.level}</span>
                <span style={{ fontSize:12, color:'var(--txt-secondary)', fontFamily:'var(--font-mono)' }}>🔥 {p.streak}d</span>
                <span style={{ fontSize:12, fontWeight:700, color:'var(--acc-primary)', fontFamily:'var(--font-mono)' }}>{p.xp?.toLocaleString()}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Challenges */}
        <div>
          <h3 style={{ fontSize:15, fontWeight:700, marginBottom:12 }}>Active Challenges</h3>
          <div style={{ display:'flex', flexDirection:'column', gap:10 }}>
            {challenges.map(c => {
              const mine = myChallenges.find(m => m.challenge.id === c.id);
              const pct  = mine ? mine.progress_pct : 0;
              return (
                <div key={c.id} className="chal-card animate-fade-up">
                  <div style={{ display:'flex', alignItems:'flex-start', gap:10 }}>
                    <span style={{ fontSize:20 }}>{c.icon}</span>
                    <div style={{ flex:1 }}>
                      <span style={{ fontSize:13, fontWeight:700, display:'block', marginBottom:2 }}>{c.name}</span>
                      <span style={{ fontSize:11, color:'var(--txt-secondary)' }}>{c.description}</span>
                    </div>
                    <span style={{ fontSize:11, fontWeight:700, color:'var(--acc-warn)', fontFamily:'var(--font-mono)', whiteSpace:'nowrap' }}>+{c.xp_reward} XP</span>
                  </div>
                  {mine ? (
                    <>
                      <div className="progress-bar" style={{ height:5 }}>
                        <div className="progress-fill" style={{ width:`${pct}%` }} />
                      </div>
                      <div style={{ display:'flex', justifyContent:'space-between', fontSize:10, color:'var(--txt-muted)', fontFamily:'var(--font-mono)' }}>
                        <span>{mine.progress}/{c.target}</span><span>{pct}%</span>
                      </div>
                    </>
                  ) : (
                    <button className="btn btn--primary btn--sm btn--full" onClick={() => joinChallenge(c.id)}>
                      Join Challenge →
                    </button>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
