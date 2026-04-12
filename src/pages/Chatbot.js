import { useState, useRef, useEffect } from 'react';
import { Link } from 'react-router-dom';
import Navbar from '../components/Navbar';
import { useUser } from '../context/UserContext';
import { useMoods } from '../context/MoodContext';
import { getMessages, sendMessage, saveChatMoodPair } from '../api/client';
import '../styles/Chatbot.css';

const MOOD_OPTIONS = ['Happy', 'Sad', 'Calm', 'Anxious', 'Stressed', 'Excited', 'Tired', 'Neutral'];

const QUICK_REPLIES = [
  "I'm feeling down today",
  "I need some motivation",
  "Help me relax",
  "I'm stressed about work",
  "Tell me something positive"
];

/**
 * React Hooks: useState, useEffect, useRef
 */
function Chatbot() {
  const { credentials } = useUser();
  const { addMood } = useMoods();
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [initLoading, setInitLoading] = useState(true);
  const [error, setError] = useState(null);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(false);
  const [detectedMood, setDetectedMood] = useState(null);
  const [moodOverride, setMoodOverride] = useState('');
  const [beforeChatMood, setBeforeChatMood] = useState(null);
  const [afterChatMood, setAfterChatMood] = useState(null);
  const [skipBeforeAfter, setSkipBeforeAfter] = useState(false);
  const [pairSaving, setPairSaving] = useState(false);
  const [pairSavedMsg, setPairSavedMsg] = useState('');
  const chatEndRef = useRef(null);
  const chatTopRef = useRef(null);
  const lastUserMsgRef = useRef('');

  const scrollToBottom = () => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => { scrollToBottom(); }, [messages]);

  useEffect(() => {
    if (!credentials) { setInitLoading(false); return; }
    getMessages(credentials, 1)
      .then(data => {
        setMessages(data.messages || []);
        setHasMore(data.hasMore || false);
        setPage(1);
      })
      .catch(() => setMessages([]))
      .finally(() => setInitLoading(false));
  }, [credentials]);

  const loadMore = async () => {
    const nextPage = page + 1;
    try {
      const data = await getMessages(credentials, nextPage);
      setMessages(prev => [...(data.messages || []), ...prev]);
      setHasMore(data.hasMore || false);
      setPage(nextPage);
    } catch { /* ignore */ }
  };

  const handleSend = async (text) => {
    const content = (text || input).trim();
    if (!content) return;

    const userMsg = { text: content, sender: 'user', time: new Date().toISOString() };
    setMessages(prev => [...prev, userMsg]);
    setInput('');
    setError(null);
    setLoading(true);
    setDetectedMood(null);

    try {
      const reply = await sendMessage(credentials, content);
      setMessages(prev => [...prev, { text: reply.text, sender: 'ai', time: reply.time }]);
      if (reply.detectedMood) {
        setDetectedMood(reply.detectedMood);
        lastUserMsgRef.current = content;
      }
    } catch {
      setError('Could not send message. Try again.');
      setMessages(prev => prev.slice(0, -1));
    } finally {
      setLoading(false);
    }
  };

  const confirmMood = async (mood) => {
    try {
      await addMood(mood, 'chatbot', lastUserMsgRef.current);
    } catch { /* ignore */ }
    setDetectedMood(null);
    setMoodOverride('');
  };

  const saveMoodPair = async () => {
    if (!beforeChatMood || !afterChatMood || pairSaving) return;
    setPairSaving(true);
    setPairSavedMsg('');
    try {
      await saveChatMoodPair(credentials, beforeChatMood, afterChatMood);
      setPairSavedMsg('Saved to Analytics.');
      setBeforeChatMood(null);
      setAfterChatMood(null);
      setTimeout(() => setPairSavedMsg(''), 4000);
    } catch {
      setPairSavedMsg('Could not save — check connection and try again.');
    } finally {
      setPairSaving(false);
    }
  };

  const formatTime = (t) => {
    if (!t) return '';
    return new Date(t).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };

  if (initLoading) {
    return (
      <div className="chatbot-page">
        <Navbar />
        <main className="chatbot-main">
          <p className="chat-placeholder">Loading conversation...</p>
        </main>
      </div>
    );
  }

  return (
    <div className="chatbot-page">
      <Navbar />
      <main className="chatbot-main">
        <div className="chatbot-header">
          <Link to="/dashboard" className="back-link">← Back</Link>
          <h2>AI Chatbot</h2>
        </div>
        {error && <p className="chat-error">{error}</p>}
        <div className="chat-container">
          {skipBeforeAfter ? (
            <div className="chat-mood-strip chat-mood-strip-compact muted">
              <span>Before/after check-ins are hidden.</span>
              <button type="button" className="chat-mood-change" onClick={() => setSkipBeforeAfter(false)}>
                Show check-ins
              </button>
            </div>
          ) : (
            <div className="chat-mood-panel">
              <div className="chat-mood-panel-head">
                <p className="chat-mood-panel-title">Mood check-in (Analytics)</p>
                <button type="button" className="chat-mood-skip" onClick={() => { setSkipBeforeAfter(true); setPairSavedMsg(''); }}>
                  Hide
                </button>
              </div>
              <p className="chat-mood-strip-label">
                Tap a mood for <strong>before</strong> you chat, then one for <strong>after</strong>. Change either anytime, then save.
              </p>

              <div className="chat-mood-row">
                <span className="chat-mood-row-label">Before chat</span>
                <div className="chat-mood-chips">
                  {MOOD_OPTIONS.map(m => (
                    <button
                      key={m}
                      type="button"
                      className={`chat-mood-chip ${beforeChatMood === m ? 'chat-mood-chip-selected' : ''}`}
                      disabled={pairSaving}
                      onClick={() => setBeforeChatMood(m)}
                    >
                      {m}
                    </button>
                  ))}
                </div>
              </div>

              <div className={`chat-mood-row ${beforeChatMood ? '' : 'chat-mood-row-muted'}`}>
                <span className="chat-mood-row-label">After chat</span>
                {!beforeChatMood ? (
                  <p className="chat-mood-row-hint">Choose a &quot;before&quot; mood first — then pick how you feel after.</p>
                ) : (
                  <div className="chat-mood-chips">
                    {MOOD_OPTIONS.map(m => (
                      <button
                        key={m}
                        type="button"
                        className={`chat-mood-chip ${afterChatMood === m ? 'chat-mood-chip-selected' : ''}`}
                        disabled={pairSaving}
                        onClick={() => setAfterChatMood(m)}
                      >
                        {m}
                      </button>
                    ))}
                  </div>
                )}
              </div>

              <div className="chat-mood-panel-actions">
                <button
                  type="button"
                  className="chat-mood-save-btn"
                  disabled={!beforeChatMood || !afterChatMood || pairSaving}
                  onClick={saveMoodPair}
                >
                  {pairSaving ? 'Saving…' : 'Save check-in'}
                </button>
                {(beforeChatMood || afterChatMood) && (
                  <button
                    type="button"
                    className="chat-mood-clear-btn"
                    disabled={pairSaving}
                    onClick={() => { setBeforeChatMood(null); setAfterChatMood(null); setPairSavedMsg(''); }}
                  >
                    Clear both
                  </button>
                )}
              </div>
              {pairSavedMsg && <p className={`chat-mood-saved-msg ${pairSavedMsg.startsWith('Could') ? 'chat-mood-saved-msg-error' : ''}`}>{pairSavedMsg}</p>}
            </div>
          )}

          <div className="chat-messages" ref={chatTopRef}>
            {hasMore && (
              <div className="load-more-wrap">
                <button onClick={loadMore} className="load-more-btn">Load older messages</button>
              </div>
            )}
            {messages.length === 0 && !loading && (
              <p className="chat-placeholder">Send a message to start the conversation.</p>
            )}
            {messages.map((msg, i) => (
              <div key={i} className={`chat-bubble ${msg.sender}`}>
                {msg.text}
                <div className="msg-time">{formatTime(msg.time)}</div>
              </div>
            ))}
            {loading && (
              <div className="typing-indicator">
                <span className="typing-dot" />
                <span className="typing-dot" />
                <span className="typing-dot" />
              </div>
            )}
            <div ref={chatEndRef} />
          </div>

          {detectedMood && (
            <div className="mood-banner">
              <span>Detected mood: <strong>{detectedMood}</strong></span>
              {!moodOverride ? (
                <>
                  <button onClick={() => confirmMood(detectedMood)} className="mood-confirm-btn">Log it</button>
                  <button onClick={() => setMoodOverride('show')} className="mood-change-btn">Change</button>
                  <button onClick={() => setDetectedMood(null)} className="mood-change-btn">Dismiss</button>
                </>
              ) : (
                <>
                  <select
                    value={moodOverride === 'show' ? '' : moodOverride}
                    onChange={(e) => setMoodOverride(e.target.value)}
                    className="mood-change-select"
                  >
                    <option value="">Pick mood</option>
                    {MOOD_OPTIONS.map(m => (
                      <option key={m} value={m}>{m}</option>
                    ))}
                  </select>
                  {moodOverride && moodOverride !== 'show' && (
                    <button onClick={() => confirmMood(moodOverride)} className="mood-confirm-btn">Log it</button>
                  )}
                </>
              )}
            </div>
          )}

          {messages.length === 0 && !loading && (
            <div className="quick-replies">
              {QUICK_REPLIES.map(q => (
                <button key={q} onClick={() => handleSend(q)} className="quick-reply-chip">{q}</button>
              ))}
            </div>
          )}

          <div className="chat-input-area">
            <input
              type="text"
              placeholder="Type your message..."
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); handleSend(); } }}
              className="chat-input"
              disabled={loading}
            />
            <button onClick={() => handleSend()} className="send-btn" disabled={loading || !input.trim()}>
              Send
            </button>
          </div>
        </div>
      </main>
    </div>
  );
}

export default Chatbot;
