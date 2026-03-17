import React, { useState, useEffect, useRef, useCallback } from 'react';
import { performanceAPI } from '../../api';
import toast from 'react-hot-toast';
import './PomodoroTimer.css';

const MODES = {
  work:  { label: 'Focus',       secs: 25 * 60, color: '#6c63ff' },
  short: { label: 'Short Break', secs:  5 * 60, color: '#00d4aa' },
  long:  { label: 'Long Break',  secs: 15 * 60, color: '#f59e0b' },
};
const CIRCUMFERENCE = 2 * Math.PI * 48;

export default function PomodoroTimer({ onSessionComplete }) {
  const [mode, setMode]         = useState('work');
  const [seconds, setSeconds]   = useState(MODES.work.secs);
  const [running, setRunning]   = useState(false);
  const [sessions, setSessions] = useState(0);
  const intervalRef = useRef(null);
  const startTimeRef = useRef(null);
  const subjectRef = useRef('');

  const totalSecs = MODES[mode].secs;
  const progress  = (totalSecs - seconds) / totalSecs;
  const offset    = CIRCUMFERENCE - progress * CIRCUMFERENCE;
  const color     = MODES[mode].color;

  const mm = String(Math.floor(seconds / 60)).padStart(2, '0');
  const ss = String(seconds % 60).padStart(2, '0');

  const stop = useCallback(() => {
    clearInterval(intervalRef.current);
    setRunning(false);
  }, []);

  const handleComplete = useCallback(async () => {
    stop();
    if (mode === 'work') {
      const newCount = sessions + 1;
      setSessions(newCount);
      toast.success(`Focus session complete! 🎯 +${25 * 2} XP`, { duration: 3000 });
      try {
        const now = new Date();
        const started = startTimeRef.current || new Date(now - 25 * 60 * 1000);
        await performanceAPI.sessions.create({
          duration_minutes: 25,
          session_type: 'pomodoro',
          subject: subjectRef.current || '',
          started_at: started.toISOString(),
          ended_at: now.toISOString(),
          xp_earned: 50,
        });
        onSessionComplete?.();
      } catch {}
      // Auto-switch to break
      const nextMode = newCount % 4 === 0 ? 'long' : 'short';
      setMode(nextMode);
      setSeconds(MODES[nextMode].secs);
    } else {
      setMode('work');
      setSeconds(MODES.work.secs);
      toast('Break over — back to work! ⚡');
    }
  }, [mode, sessions, stop, onSessionComplete]);

  useEffect(() => {
    if (running) {
      startTimeRef.current = new Date();
      intervalRef.current = setInterval(() => {
        setSeconds(s => {
          if (s <= 1) { handleComplete(); return 0; }
          return s - 1;
        });
      }, 1000);
    }
    return () => clearInterval(intervalRef.current);
  }, [running, handleComplete]);

  const togglePlay = () => {
    if (!running) {
      if (seconds === 0) setSeconds(totalSecs);
      setRunning(true);
    } else {
      stop();
    }
  };

  const reset = () => { stop(); setSeconds(totalSecs); };

  const switchMode = (m) => {
    stop();
    setMode(m);
    setSeconds(MODES[m].secs);
  };

  const sessionDots = Array.from({ length: 4 }, (_, i) => i < (sessions % 4 || (sessions > 0 && sessions % 4 === 0 ? 4 : 0)));

  return (
    <div className="pomo">
      <div className="pomo__header">
        <span className="pomo__title">Pomodoro</span>
        <div className="pomo__dots">
          {Array.from({length:4}, (_,i) => (
            <span key={i} className={`pomo__dot${i < (sessions % 4 === 0 && sessions > 0 ? 4 : sessions % 4) ? ' filled' : ''}`} />
          ))}
        </div>
      </div>

      <div className="pomo__modes">
        {Object.entries(MODES).map(([key, val]) => (
          <button
            key={key}
            className={`pomo__mode${mode === key ? ' active' : ''}`}
            onClick={() => switchMode(key)}
            style={mode === key ? { color: val.color } : {}}
          >
            {val.label}
          </button>
        ))}
      </div>

      <div className="pomo__ring">
        <svg viewBox="0 0 110 110">
          <circle cx="55" cy="55" r="48" fill="none" stroke="var(--bg-elevated)" strokeWidth="5" />
          <circle
            cx="55" cy="55" r="48" fill="none"
            stroke={color} strokeWidth="5"
            strokeLinecap="round"
            strokeDasharray={CIRCUMFERENCE}
            strokeDashoffset={offset}
            transform="rotate(-90 55 55)"
            style={{ transition: 'stroke-dashoffset 1s linear, stroke 0.3s' }}
          />
        </svg>
        <div className="pomo__time" style={{ color }}>
          {mm}:{ss}
        </div>
      </div>

      <div className="pomo__subject-input">
        <input
          className="input"
          placeholder="What are you studying? (optional)"
          style={{ fontSize: '12px', padding: '6px 10px', textAlign: 'center' }}
          onChange={e => { subjectRef.current = e.target.value; }}
        />
      </div>

      <div className="pomo__controls">
        <button className="pomo__btn" onClick={reset} title="Reset">↺</button>
        <button
          className="pomo__btn pomo__btn--play"
          onClick={togglePlay}
          style={{ background: color }}
        >
          {running ? '⏸' : '▶'}
        </button>
        <button className="pomo__btn" onClick={() => handleComplete()} title="Skip">⏭</button>
      </div>

      <div className="pomo__stat">
        {sessions} session{sessions !== 1 ? 's' : ''} today
        {sessions >= 4 && <span style={{ color: 'var(--acc-warn)', marginLeft: 6 }}>🔥 On fire!</span>}
      </div>
    </div>
  );
}
