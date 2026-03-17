import { useState, useRef, useEffect } from 'react';
import { Link } from 'react-router-dom';
import Navbar from '../components/Navbar';
import { useUser } from '../context/UserContext';
import { getMessages, sendMessage } from '../api/client';
import '../styles/Chatbot.css';

/**
 * React Hooks: useState, useEffect, useRef
 */
function Chatbot() {
  const { credentials } = useUser();
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [initLoading, setInitLoading] = useState(true);
  const [error, setError] = useState(null);
  const chatEndRef = useRef(null);

  const scrollToBottom = () => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  useEffect(() => {
    if (credentials) {
      getMessages(credentials)
        .then(data => setMessages(data))
        .catch(() => setMessages([]))
        .finally(() => setInitLoading(false));
    } else {
      setInitLoading(false);
    }
  }, [credentials]);

  const handleSend = async () => {
    if (!input.trim()) return;

    const userMsg = { text: input.trim(), sender: 'user' };
    setMessages(prev => [...prev, userMsg]);
    setInput('');
    setError(null);
    setLoading(true);

    try {
      const reply = await sendMessage(credentials, userMsg.text);
      setMessages(prev => [...prev, { text: reply.text, sender: 'ai' }]);
    } catch (err) {
      setError('Could not send message. Try again.');
      setMessages(prev => prev.filter(m => m !== userMsg));
    } finally {
      setLoading(false);
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      handleSend();
    }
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
          <div className="chat-messages">
            {messages.length === 0 && !loading && (
              <p className="chat-placeholder">Send a message to start the conversation.</p>
            )}
            {messages.map((msg, i) => (
              <div key={i} className={`chat-bubble ${msg.sender}`}>
                {msg.text}
              </div>
            ))}
            {loading && (
              <div className="chat-bubble ai loading">Thinking...</div>
            )}
            <div ref={chatEndRef} />
          </div>
          <div className="chat-input-area">
            <input
              type="text"
              placeholder="Type your message..."
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={handleKeyDown}
              className="chat-input"
              disabled={loading}
            />
            <button onClick={handleSend} className="send-btn" disabled={loading}>
              Send
            </button>
          </div>
        </div>
      </main>
    </div>
  );
}

export default Chatbot;
