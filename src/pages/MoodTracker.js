import { useState } from 'react';
import { Link } from 'react-router-dom';
import Navbar from '../components/Navbar';
import { useMoods } from '../context/MoodContext';
import '../styles/MoodTracker.css';

const MOOD_OPTIONS = ['Happy', 'Sad', 'Calm', 'Anxious', 'Stressed', 'Excited', 'Tired', 'Neutral'];

function MoodTracker() {
  const [selectedMood, setSelectedMood] = useState('');
  const { moods, addMood } = useMoods();

  const handleSave = () => {
    if (selectedMood) {
      addMood(selectedMood);
      setSelectedMood('');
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
          <div className="mood-form">
            <label>How are you feeling?</label>
            <select
              value={selectedMood}
              onChange={(e) => setSelectedMood(e.target.value)}
              className="mood-select"
            >
              <option value="">Select mood</option>
              {MOOD_OPTIONS.map((mood) => (
                <option key={mood} value={mood}>{mood}</option>
              ))}
            </select>
            <button onClick={handleSave} className="save-mood-btn">Save Mood</button>
          </div>
          <div className="mood-history">
            <h3>Recent Moods</h3>
            {recentMoods.length === 0 ? (
              <p className="empty-state">No moods logged yet.</p>
            ) : (
              <ul className="mood-list">
                {recentMoods.map((entry, i) => (
                  <li key={i} className="mood-entry">
                    <span className="mood-name">{entry.mood}</span>
                    <span className="mood-date">{formatDate(entry.date)}</span>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}

export default MoodTracker;
