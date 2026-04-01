import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import Navbar from '../components/Navbar';
import { useUser } from '../context/UserContext';
import { getGoals, addGoal, incrementGoal } from '../api/client';
import '../styles/WeeklyGoals.css';

function WeeklyGoals() {
  const { credentials } = useUser();
  const [goals, setGoals] = useState([]);
  const [text, setText] = useState('');
  const [target, setTarget] = useState(7);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (credentials) {
      setLoading(true);
      getGoals(credentials)
        .then(setGoals)
        .catch(() => setGoals([]))
        .finally(() => setLoading(false));
    }
  }, [credentials]);

  const handleAdd = async () => {
    if (!text.trim()) return;
    try {
      const goal = await addGoal(credentials, text.trim(), target);
      setGoals(prev => [...prev, goal]);
      setText('');
      setTarget(7);
    } catch { /* ignore */ }
  };

  const handleIncrement = async (id) => {
    try {
      const updated = await incrementGoal(credentials, id);
      setGoals(prev => prev.map(g => g.id === id ? { ...g, progress: updated.progress } : g));
    } catch { /* ignore */ }
  };

  if (loading) {
    return (
      <div className="goals-page">
        <Navbar />
        <main className="goals-main">
          <p className="empty-state">Loading goals...</p>
        </main>
      </div>
    );
  }

  return (
    <div className="goals-page">
      <Navbar />
      <main className="goals-main">
        <div className="goals-header">
          <Link to="/dashboard" className="back-link">← Back</Link>
          <h2>Weekly Goals</h2>
        </div>

        <div className="goals-content">
          <div className="goal-form">
            <input
              type="text"
              placeholder="e.g. Meditate 7 times"
              value={text}
              onChange={(e) => setText(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleAdd()}
              className="goal-input"
            />
            <input
              type="number"
              min="1"
              max="100"
              value={target}
              onChange={(e) => setTarget(parseInt(e.target.value) || 1)}
              className="goal-target-input"
              title="Target count"
            />
            <button onClick={handleAdd} className="add-goal-btn">Add</button>
          </div>

          <ul className="goals-list">
            {goals.length === 0 ? (
              <p className="empty-state">No goals this week. Set one above to get started.</p>
            ) : (
              goals.map(goal => {
                const pct = Math.round((goal.progress / goal.target) * 100);
                const isComplete = goal.progress >= goal.target;
                return (
                  <li key={goal.id} className="goal-item">
                    <div className="goal-top">
                      <span className="goal-text">{isComplete ? '✅ ' : ''}{goal.text}</span>
                      <span className="goal-progress-text">{goal.progress}/{goal.target}</span>
                    </div>
                    <div className="goal-bar-track">
                      <div className={`goal-bar-fill ${isComplete ? 'complete' : ''}`} style={{ width: `${Math.min(pct, 100)}%` }} />
                    </div>
                    <div className="goal-actions">
                      <button
                        onClick={() => handleIncrement(goal.id)}
                        className="goal-inc-btn"
                        disabled={isComplete}
                      >
                        +1 Progress
                      </button>
                    </div>
                  </li>
                );
              })
            )}
          </ul>
        </div>
      </main>
    </div>
  );
}

export default WeeklyGoals;
