import { useState } from 'react';
import { Link } from 'react-router-dom';
import Navbar from '../components/Navbar';
import { useMoods } from '../context/MoodContext';
import '../styles/MoodTracker.css';

const MOOD_OPTIONS = [
  { name: 'Happy', emoji: '😊' },
  { name: 'Sad', emoji: '😢' },
  { name: 'Calm', emoji: '😌' },
  { name: 'Anxious', emoji: '😰' },
  { name: 'Stressed', emoji: '😤' },
  { name: 'Excited', emoji: '🤩' },
  { name: 'Tired', emoji: '😴' },
  { name: 'Neutral', emoji: '😐' }
];

function MoodTracker() {
  const [selectedMood, setSelectedMood] = useState('');
  const [note, setNote] = useState('');
  const { moods, addMood } = useMoods();

  const handleSave = () => {
    if (selectedMood) {
      addMood(selectedMood, 'manual', note.trim());
      setSelectedMood('');
      setNote('');
    }
  };

  const formatDate = (dateStr) => {
    const d = new Date(dateStr);
    return d.toLocaleDateString() + ' ' + d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };

  const recentMoods = [...moods].reverse().slice(0, 10);

  return (
    <div className="mood-tracker-page">
      <Navbar />
      <main className="mood-tracker-main">
        <div className="mood-tracker-header">
          <Link to="/dashboard" className="back-link">← Back</Link>
          <h2>Mood Tracker</h2>
        </div>
        <div className="mood-tracker-content">
          <p className="mood-prompt">How are you feeling right now?</p>
          <div className="mood-cards-grid">
            {MOOD_OPTIONS.map(opt => (
              <button
                key={opt.name}
                className={`mood-card ${selectedMood === opt.name ? 'selected' : ''}`}
                onClick={() => setSelectedMood(opt.name)}
              >
                <span className="mood-emoji">{opt.emoji}</span>
                <span className="mood-label">{opt.name}</span>
              </button>
            ))}
          </div>
          {selectedMood && (
            <input
              type="text"
              className="mood-note-input"
              placeholder="Why do you feel this way? (optional)"
              value={note}
              onChange={(e) => setNote(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleSave()}
            />
          )}
          <button
            onClick={handleSave}
            className="save-mood-btn"
            disabled={!selectedMood}
          >
            {selectedMood ? `Save "${selectedMood}"` : 'Select a mood'}
          </button>

          <div className="mood-history">
            <h3>Recent Moods</h3>
            {recentMoods.length === 0 ? (
              <p className="empty-state">No moods logged yet.</p>
            ) : (
              <ul className="mood-list">
                {recentMoods.map((entry, i) => {
                  const opt = MOOD_OPTIONS.find(o => o.name === entry.mood);
                  return (
                    <li key={i} className="mood-entry-wrap">
                      <div className="mood-entry">
                        <span className="mood-name">
                          {opt?.emoji} {entry.mood}
                          {entry.source === 'chatbot' && (
                            <span className="mood-source-tag">from chat</span>
                          )}
                        </span>
                        <span className="mood-date">{formatDate(entry.date)}</span>
                      </div>
                      {entry.note && (
                        <p className="mood-note-display">"{entry.note}"</p>
                      )}
                    </li>
                  );
                })}
              </ul>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}

export default MoodTracker;
