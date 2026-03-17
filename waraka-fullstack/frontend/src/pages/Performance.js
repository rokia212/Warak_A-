import React, { useEffect, useState } from 'react';
import { performanceAPI } from '../api';
import {
  AreaChart, Area, BarChart, Bar, XAxis, YAxis,
  CartesianGrid, Tooltip, ResponsiveContainer, LineChart, Line,
} from 'recharts';
import './Performance.css';

const CHART_STYLE = {
  cartesian:  { stroke: 'rgba(255,255,255,0.05)', strokeDasharray: '0' },
  xAxis:      { stroke: 'transparent', tick: { fill: '#4a5568', fontSize: 10, fontFamily: "'DM Mono'" } },
  yAxis:      { stroke: 'transparent', tick: { fill: '#4a5568', fontSize: 10, fontFamily: "'DM Mono'" } },
  tooltip:    { contentStyle: { background: '#171a26', border: '1px solid rgba(255,255,255,0.08)', borderRadius: 8, color: '#f0f2ff', fontSize: 12 }, cursor: { fill: 'rgba(108,99,255,0.07)' } },
};

export default function Performance() {
  const [data, setData]   = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    performanceAPI.summary()
      .then(r => setData(r.data))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const daily = data?.daily_study || Array.from({length:7}, (_,i) => ({ day:['Mon','Tue','Wed','Thu','Fri','Sat','Sun'][i], hours: [2.5,4,3,5.5,3.5,6,1][i] }));
  const subjects = data?.subject_scores || [
    {subject:'Mathematics',average:88},{subject:'Physics',average:74},
    {subject:'Chemistry',average:82},{subject:'Literature',average:91},
    {subject:'Programming',average:95},{subject:'History',average:67},
  ];
  const xpTrend = data?.xp_trend || Array.from({length:7}, (_,i) => ({ day:['Mon','Tue','Wed','Thu','Fri','Sat','Sun'][i], xp:[120,300,80,450,200,580,50][i] }));

  if (loading) return <div className="page-wrapper"><div className="loading-overlay"><div className="spinner spinner--lg" /></div></div>;

  return (
    <div className="page-wrapper">
      <div className="page-header">
        <h1 className="page-title">Performance Analytics</h1>
        <p className="page-subtitle">Deep insights into your study patterns</p>
      </div>

      <div className="grid-4 stagger-children" style={{ marginBottom:20 }}>
        {[
          { icon:'⏱', label:'Study Time (week)', val:`${data?.week_study_hours||25.5}h`, sub:'+4h vs last week', variant:'', trend:'18%', up:true },
          { icon:'✅', label:'Tasks Done', val:data?.tasks_completed_week||30, sub:'This week', variant:'teal', trend:'8%', up:true },
          { icon:'◎', label:'Habit Rate', val:'82%', sub:'5/6 habits daily', variant:'amber', trend:'5%', up:true },
          { icon:'⚡', label:'XP Earned', val:'1,810', sub:'This week', variant:'', trend:'22%', up:true },
        ].map((s,i) => (
          <div key={i} className={`stat-card${s.variant?' stat-card--'+s.variant:''}`}>
            <div className="stat-icon">{s.icon}</div>
            <div className="stat-body">
              <span className="stat-label">{s.label}</span>
              <span className="stat-value">{s.val}</span>
              <span className="stat-sub">{s.sub}</span>
            </div>
            <span className={`stat-trend stat-trend--${s.up?'up':'down'}`}>{s.up?'▲':'▼'} {s.trend}</span>
          </div>
        ))}
      </div>

      {/* Study hours chart */}
      <div className="card animate-fade-up" style={{ marginBottom:14 }}>
        <div style={{ fontFamily:'var(--font-display)', fontSize:14, fontWeight:700, marginBottom:4 }}>Weekly Study Activity</div>
        <div style={{ fontSize:11.5, color:'var(--txt-secondary)', marginBottom:16 }}>Hours studied per day</div>
        <ResponsiveContainer width="100%" height={180}>
          <AreaChart data={daily}>
            <defs>
              <linearGradient id="studyGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#6c63ff" stopOpacity={0.25}/>
                <stop offset="95%" stopColor="#6c63ff" stopOpacity={0}/>
              </linearGradient>
            </defs>
            <CartesianGrid {...CHART_STYLE.cartesian} />
            <XAxis dataKey="day" {...CHART_STYLE.xAxis} />
            <YAxis {...CHART_STYLE.yAxis} />
            <Tooltip {...CHART_STYLE.tooltip} />
            <Area type="monotone" dataKey="hours" stroke="#6c63ff" strokeWidth={2} fill="url(#studyGrad)" dot={{ fill:'#6c63ff', r:3 }} />
          </AreaChart>
        </ResponsiveContainer>
      </div>

      <div className="grid-2 animate-fade-up">
        {/* XP trend */}
        <div className="card">
          <div style={{ fontFamily:'var(--font-display)', fontSize:14, fontWeight:700, marginBottom:4 }}>XP Earned Daily</div>
          <div style={{ fontSize:11.5, color:'var(--txt-secondary)', marginBottom:14 }}>Experience points per day</div>
          <ResponsiveContainer width="100%" height={160}>
            <BarChart data={xpTrend}>
              <CartesianGrid {...CHART_STYLE.cartesian} />
              <XAxis dataKey="day" {...CHART_STYLE.xAxis} />
              <YAxis {...CHART_STYLE.yAxis} />
              <Tooltip {...CHART_STYLE.tooltip} />
              <Bar dataKey="xp" fill="rgba(0,212,170,0.7)" radius={[3,3,0,0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Subject breakdown */}
        <div className="card">
          <div style={{ fontFamily:'var(--font-display)', fontSize:14, fontWeight:700, marginBottom:4 }}>Subject Performance</div>
          <div style={{ fontSize:11.5, color:'var(--txt-secondary)', marginBottom:16 }}>Average scores by subject</div>
          {subjects.map(s => (
            <div key={s.subject} className="perf-subj-row">
              <span className="perf-subj-name">{s.subject}</span>
              <div className="perf-subj-bar-wrap">
                <div
                  className="perf-subj-bar"
                  style={{
                    width: `${s.average}%`,
                    background: s.average >= 90 ? 'var(--acc-secondary)' : s.average >= 75 ? 'var(--acc-primary)' : 'var(--acc-warn)',
                  }}
                />
              </div>
              <span
                className="perf-subj-score"
                style={{ color: s.average >= 90 ? 'var(--acc-secondary)' : s.average >= 75 ? 'var(--acc-primary)' : 'var(--acc-warn)' }}
              >
                {s.average}%
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
