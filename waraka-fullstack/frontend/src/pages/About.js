import React from 'react';
import { Link } from 'react-router-dom';
import './About.css';

const HELPS = [
  { icon:'🎯', title:'Breaks the procrastination cycle', desc:'Identifies delay triggers and replaces them with productive routines backed by behavioural science.' },
  { icon:'⚡', title:'Makes progress visible', desc:'XP, streaks, and badges turn invisible effort into tangible rewards you can see and feel.' },
  { icon:'🤖', title:'AI-powered personalisation', desc:'Study Coach analyses your patterns and creates plans that fit your schedule, not a template.' },
  { icon:'👥', title:'Social accountability', desc:'Study groups and competitions create healthy peer accountability without the pressure.' },
  { icon:'📊', title:'Data-driven improvement', desc:'Analytics reveal your strongest study windows and subject weaknesses for smarter optimisation.' },
  { icon:'🔄', title:'Builds lasting habits', desc:'Behavioural science principles help build routines that become automatic over time.' },
];

const TECH = [
  { icon:'⚛️', name:'React.js',    desc:'Frontend framework' },
  { icon:'🐍', name:'Django',      desc:'REST API backend' },
  { icon:'🗄️', name:'PostgreSQL',  desc:'Relational database' },
  { icon:'📊', name:'Recharts',    desc:'Data visualisation' },
  { icon:'🤖', name:'AI / NLP',    desc:'Study coaching engine' },
  { icon:'🔑', name:'JWT Auth',    desc:'Secure authentication' },
];

export default function About() {
  return (
    <div className="about">
      {/* Hero */}
      <section className="about-hero">
        <div className="about-hero__orb" />
        <div className="container" style={{ position:'relative' }}>
          <span className="eyebrow">About Waraka</span>
          <h1 className="about-hero__title">
            Built to defeat procrastination,{' '}
            <span style={{ color:'var(--acc-secondary)' }}>once and for all.</span>
          </h1>
          <p className="about-hero__sub">
            Waraka started as a thesis project and grew into a full productivity platform helping thousands of students take control of their academic lives.
          </p>
        </div>
      </section>

      {/* Mission */}
      <section className="home-section">
        <div className="container">
          <div className="about-mission">
            <div className="about-mission__text">
              <span className="eyebrow">Our Mission</span>
              <h2 className="about-mission__title">Every student deserves to reach their potential.</h2>
              <p className="about-mission__para">
                Procrastination isn't a character flaw — it's a behavioural pattern that can be broken with the right systems. Waraka combines productivity science, behavioural psychology, and gamification to help students build habits that last.
              </p>
              <p className="about-mission__para">
                When learning feels like progress — when you see XP grow, watch streaks build, and compete with peers — studying stops being a chore and becomes something you look forward to.
              </p>
            </div>
            <div className="about-mission__stats">
              {[['12,000+','Students helped'],['94%','Less procrastination'],['3.2×','Productivity increase'],['180+','Universities']].map(([v,l]) => (
                <div key={l} className="about-stat">
                  <span className="about-stat__val text-gradient">{v}</span>
                  <span className="about-stat__label">{l}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* How it helps */}
      <section className="home-section home-section--alt">
        <div className="container">
          <div className="section-head">
            <span className="eyebrow">How Waraka Helps</span>
            <h2 className="section-title">Six ways we change how you study</h2>
          </div>
          <div className="helps-grid">
            {HELPS.map(h => (
              <div key={h.title} className="helps-card">
                <span className="helps-card__icon">{h.icon}</span>
                <h3 className="helps-card__title">{h.title}</h3>
                <p className="helps-card__desc">{h.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Tech stack */}
      <section className="home-section">
        <div className="container">
          <div className="section-head">
            <span className="eyebrow">Technology</span>
            <h2 className="section-title">Built with modern tools</h2>
          </div>
          <div className="tech-grid">
            {TECH.map(t => (
              <div key={t.name} className="tech-card">
                <span className="tech-card__icon">{t.icon}</span>
                <div>
                  <span className="tech-card__name">{t.name}</span>
                  <span className="tech-card__desc">{t.desc}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="home-section home-section--alt">
        <div className="container">
          <div className="cta-box">
            <div className="cta-box__orb" />
            <h2 className="cta-box__title">Ready to transform how you study?</h2>
            <p className="cta-box__sub">Join thousands of students who've already reclaimed their academic potential.</p>
            <div style={{ display:'flex', gap:12, justifyContent:'center', position:'relative' }}>
              <Link to="/register" className="btn btn--primary btn--lg">Start for Free →</Link>
              <Link to="/team" className="btn btn--ghost btn--lg">Meet the Team</Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
