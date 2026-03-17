import React from 'react';
import { Link } from 'react-router-dom';
import './Home.css';

const FEATURES = [
  { icon:'✦', title:'Smart Task Manager',   desc:'Intelligent prioritization, deadlines, and progress tracking that adapts to you.', color:'#6c63ff' },
  { icon:'◎', title:'Habit Tracker',         desc:'Build streaks, track consistency, and form lasting study habits that stick.', color:'#00d4aa' },
  { icon:'◈', title:'AI Study Coach',        desc:'Personalised study plans and real-time coaching powered by AI that knows your progress.', color:'#f59e0b' },
  { icon:'⬟', title:'Gamification System',   desc:'Earn XP, unlock badges, level up and compete on leaderboards with real students.', color:'#ec4899' },
  { icon:'◰', title:'Performance Analytics', desc:'Deep charts and insights into your study patterns, subject scores and growth.', color:'#6c63ff' },
  { icon:'⬡', title:'Study Communities',     desc:'Join groups, share resources, and stay accountable with peers worldwide.', color:'#00d4aa' },
];

const STEPS = [
  { n:'01', title:'Create Your Tasks', desc:'Add assignments, deadlines, and break big projects into manageable chunks.' },
  { n:'02', title:'Track Daily Habits', desc:'Set up recurring habits like reading, flashcards, or practice sessions.' },
  { n:'03', title:'Earn XP & Level Up', desc:'Completed tasks and habit streaks earn you XP toward the next level.' },
  { n:'04', title:'Analyse & Improve', desc:'Review weekly charts and continuously sharpen your study system.' },
];

export default function Home() {
  return (
    <div className="home">
      {/* Hero */}
      <section className="hero">
        <div className="hero__orb hero__orb--1" />
        <div className="hero__orb hero__orb--2" />
        <div className="hero__grid" />
        <div className="hero__content">
          <div className="hero__badge">
            <span className="hero__badge-dot" />
            Launching v2.0 — Now with AI Study Coach
          </div>
          <h1 className="hero__h1">
            Stop Procrastinating.<br />
            <span className="text-gradient">Start Winning.</span>
          </h1>
          <p className="hero__sub">
            The all-in-one productivity platform built for students. Beat procrastination with tasks, habits, gamification, and AI coaching that actually works.
          </p>
          <div className="hero__btns">
            <Link to="/register" className="btn btn--primary btn--lg">Start Studying Free →</Link>
            <Link to="/about" className="btn btn--secondary btn--lg">See How It Works</Link>
          </div>
          <div className="hero__stats">
            {[['12K+','Active Students'],['94%','Less Procrastination'],['3.2×','Productivity Boost'],['180+','Universities']].map(([v,l]) => (
              <div key={l} className="hero__stat">
                <span className="hero__stat-val text-gradient">{v}</span>
                <span className="hero__stat-label">{l}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="home-section home-section--alt">
        <div className="container">
          <div className="section-head">
            <span className="eyebrow">Features</span>
            <h2 className="section-title">Everything you need to study smarter</h2>
            <p className="section-sub">A complete toolkit designed around how students actually work — and procrastinate.</p>
          </div>
          <div className="feat-grid stagger-children">
            {FEATURES.map(f => (
              <div key={f.title} className="feat-card animate-fade-up" style={{ '--fc': f.color }}>
                <div className="feat-card__icon" style={{ background:`${f.color}20`, color:f.color }}>{f.icon}</div>
                <h3 className="feat-card__title">{f.title}</h3>
                <p className="feat-card__desc">{f.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* How it works */}
      <section className="home-section">
        <div className="container">
          <div className="section-head">
            <span className="eyebrow">How It Works</span>
            <h2 className="section-title">Four steps to academic transformation</h2>
          </div>
          <div className="steps-grid stagger-children">
            {STEPS.map(s => (
              <div key={s.n} className="step animate-fade-up">
                <div className="step__num">{s.n}</div>
                <h3 className="step__title">{s.title}</h3>
                <p className="step__desc">{s.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Social proof */}
      <section className="home-section home-section--alt">
        <div className="container">
          <div className="section-head">
            <span className="eyebrow">Testimonials</span>
            <h2 className="section-title">Students love Waraka</h2>
          </div>
          <div className="testimonials-grid">
            {[
              { name:'Layla Hassan',  role:'Medicine, Year 3',   text:'"Waraka completely changed how I study. The streak system keeps me accountable every single day. I went from failing to top of my class in one semester."' },
              { name:'Omar Farouk',   role:'CS Engineering',     text:'"The AI coach is incredible. It actually knows my tasks and habits and gives me personalised advice. It\'s like having a study partner available 24/7."' },
              { name:'Sara Mostafa',  role:'Business Admin',     text:'"I was a chronic procrastinator. The gamification made studying feel like a game. I\'ve maintained a 28-day streak and I\'m actually enjoying it."' },
            ].map(t => (
              <div key={t.name} className="testimonial-card">
                <p className="testimonial-text">{t.text}</p>
                <div style={{ display:'flex', alignItems:'center', gap:10, marginTop:14 }}>
                  <div className="testimonial-avatar">{t.name[0]}</div>
                  <div>
                    <span style={{ fontSize:13, fontWeight:700, display:'block' }}>{t.name}</span>
                    <span style={{ fontSize:11, color:'var(--txt-muted)' }}>{t.role}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="home-section">
        <div className="container">
          <div className="cta-box">
            <div className="cta-box__orb" />
            <h2 className="cta-box__title">Ready to transform your study life?</h2>
            <p className="cta-box__sub">Join 12,000+ students who've already taken control of their academic journey.</p>
            <div style={{ display:'flex', gap:12, flexWrap:'wrap', justifyContent:'center', position:'relative' }}>
              <Link to="/register" className="btn btn--primary btn--lg">Get Started Free →</Link>
              <Link to="/about" className="btn btn--ghost btn--lg">Learn More</Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
