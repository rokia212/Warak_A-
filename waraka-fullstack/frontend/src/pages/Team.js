import React from 'react';
import { Link } from 'react-router-dom';
import './Team.css';

const MEMBERS = [
  { name:'Ahmed Al-Rashid',  role:'Founder & CEO',            emoji:'🚀', bio:'Visionary behind Waraka. Passionate about using technology to solve real problems in education.',        skills:['Vision','Strategy','EdTech'] },
  { name:'Sara Mohamed',     role:'Lead Frontend Engineer',   emoji:'💻', bio:'Crafts every pixel of the Waraka experience. Obsessed with performance and beautiful interfaces.',     skills:['React','CSS','UX Design'] },
  { name:'Omar Farouk',      role:'Backend Engineer',         emoji:'🐍', bio:'Architects the Django API powering Waraka. Loves clean code, good abstractions, and strong coffee.',   skills:['Django','PostgreSQL','APIs'] },
  { name:'Nour Hassan',      role:'AI / ML Engineer',         emoji:'🤖', bio:'Builds the intelligence behind the Study Coach. Researches NLP and personalised learning systems.',    skills:['Python','NLP','ML'] },
  { name:'Lina Khalil',      role:'Product Designer',         emoji:'🎨', bio:'Creates the visual language of Waraka. Bridges user research with stunning design systems.',           skills:['Figma','Motion','Research'] },
  { name:'Karim Youssef',    role:'Data Analyst',             emoji:'📊', bio:'Turns student data into actionable insights. Builds the analytics dashboards and tracking systems.',   skills:['Analytics','SQL','Charts'] },
  { name:'Dina Ibrahim',     role:'Community Manager',        emoji:'🌍', bio:'Grows and nurtures the Waraka student community. Expert in building engaged, supportive networks.',    skills:['Community','Growth','Social'] },
  { name:'Yusuf Al-Amin',    role:'Full Stack Engineer',      emoji:'⚡', bio:'Works across the stack to ship features fast. Generalist who loves tackling any technical challenge.', skills:['Node','React','DevOps'] },
];

const VALUES = [
  { icon:'🎯', label:'Mission-driven' },
  { icon:'🌍', label:'Student-first' },
  { icon:'⚡', label:'Bias for action' },
  { icon:'💡', label:'Always learning' },
  { icon:'🤝', label:'Radical transparency' },
];

export default function Team() {
  return (
    <div className="team-page">
      {/* Hero */}
      <section className="team-hero">
        <div className="team-hero__orb" />
        <div className="container" style={{ position:'relative' }}>
          <span className="eyebrow">Our Team</span>
          <h1 className="team-hero__title">The people behind Waraka</h1>
          <p className="team-hero__sub">
            Engineers, designers, and educators united by one mission: helping every student reach their full potential.
          </p>
          <div className="team-values">
            {VALUES.map(v => (
              <div key={v.label} className="team-value">
                <span>{v.icon}</span>
                <span>{v.label}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Team grid */}
      <section className="home-section">
        <div className="container">
          <div className="team-grid stagger-children">
            {MEMBERS.map((m, i) => (
              <div
                key={m.name}
                className="team-card animate-fade-up"
                style={{ animationDelay: `${i * 60}ms` }}
              >
                <div className="team-card__emoji">{m.emoji}</div>
                <div className="team-card__name">{m.name}</div>
                <div className="team-card__role">{m.role}</div>
                <p className="team-card__bio">{m.bio}</p>
                <div className="team-card__skills">
                  {m.skills.map(s => (
                    <span key={s} className="badge badge--default" style={{ fontSize:9 }}>{s}</span>
                  ))}
                </div>
                <div className="team-card__links">
                  {['𝕏','in','gh'].map(l => (
                    <button key={l} className="team-card__link">{l}</button>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Join us */}
      <section className="home-section home-section--alt">
        <div className="container">
          <div className="cta-box">
            <div className="cta-box__orb" />
            <h2 className="cta-box__title">Join our team</h2>
            <p className="cta-box__sub">We're always looking for talented people passionate about education and technology. Remote-first, mission-driven, globally distributed.</p>
            <div style={{ display:'flex', gap:12, justifyContent:'center', position:'relative' }}>
              <button className="btn btn--primary btn--lg">View Open Roles →</button>
              <Link to="/register" className="btn btn--ghost btn--lg">Try Waraka</Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
