import React, { useState, useRef, useEffect } from 'react';
import { aiAPI } from '../../api';
import './AIChat.css';

const SUGGESTIONS = [
  'How should I study today?',
  'Help me plan my week',
  'I feel unmotivated',
  'Best study techniques?',
  'How do I beat procrastination?',
  "What's my progress like?",
];

const INITIAL_MSG = {
  role: 'assistant',
  text: "Hi! I'm your Waraka AI Study Coach 🎯\n\nAsk me anything about studying, productivity, or beating procrastination. I can also see your tasks and habits to give you personalised advice.",
  id: 'init',
};

export default function AIChat() {
  const [messages, setMessages] = useState([INITIAL_MSG]);
  const [input, setInput]       = useState('');
  const [loading, setLoading]   = useState(false);
  const bottomRef = useRef(null);
  const inputRef  = useRef(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, loading]);

  const sendMessage = async (text) => {
    const msg = (text || input).trim();
    if (!msg || loading) return;
    setInput('');
    setMessages(m => [...m, { role: 'user', text: msg, id: Date.now() }]);
    setLoading(true);
    try {
      const { data } = await aiAPI.ask({ message: msg });
      setMessages(m => [...m, { role: 'assistant', text: data.message, id: data.message_id }]);
    } catch {
      setMessages(m => [...m, {
        role: 'assistant',
        text: "Sorry, I'm having trouble connecting right now. Keep going — you've got this! 💪",
        id: Date.now(),
      }]);
    } finally {
      setLoading(false);
    }
    inputRef.current?.focus();
  };

  const handleKey = e => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); sendMessage(); } };

  return (
    <div className="aichat">
      <div className="aichat__header">
        <div className="aichat__avatar">✦</div>
        <div>
          <span className="aichat__name">Waraka AI Coach</span>
          <span className="aichat__status">● Online</span>
        </div>
      </div>

      <div className="aichat__messages">
        {messages.map(m => (
          <div key={m.id} className={`aichat__msg aichat__msg--${m.role}`}>
            {m.role === 'assistant' && <div className="aichat__msg-avatar">✦</div>}
            <div className="aichat__bubble">
              {m.text.split('\n').map((line, i) => (
                <React.Fragment key={i}>{line}{i < m.text.split('\n').length - 1 && <br />}</React.Fragment>
              ))}
            </div>
          </div>
        ))}
        {loading && (
          <div className="aichat__msg aichat__msg--assistant">
            <div className="aichat__msg-avatar">✦</div>
            <div className="aichat__bubble aichat__bubble--typing">
              <span /><span /><span />
            </div>
          </div>
        )}
        <div ref={bottomRef} />
      </div>

      <div className="aichat__suggestions">
        {SUGGESTIONS.map(s => (
          <button key={s} className="aichat__chip" onClick={() => sendMessage(s)}>{s}</button>
        ))}
      </div>

      <div className="aichat__input-row">
        <input
          ref={inputRef}
          className="aichat__input"
          value={input}
          onChange={e => setInput(e.target.value)}
          onKeyDown={handleKey}
          placeholder="Ask your study coach…"
          disabled={loading}
        />
        <button
          className="aichat__send"
          onClick={() => sendMessage()}
          disabled={!input.trim() || loading}
        >
          ↑
        </button>
      </div>
    </div>
  );
}
