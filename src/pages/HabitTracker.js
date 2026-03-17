import { useReducer, useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import Navbar from '../components/Navbar';
import { useUser } from '../context/UserContext';
import { getHabits, getHabitStats, addHabit, toggleHabit, removeHabit } from '../api/client';
import '../styles/HabitTracker.css';

const habitReducer = (state, action) => {
  switch (action.type) {
    case 'SET':
      return action.payload;
    case 'ADD':
      return [...state, action.payload];
    case 'TOGGLE':
      return state.map(h => h.id === action.payload.id ? { ...h, done: action.payload.done } : h);
    case 'REMOVE':
      return state.filter(h => h.id !== action.payload);
    default:
      return state;
  }
};

function getCalendarDays() {
  const days = [];
  const today = new Date();
  for (let i = 27; i >= 0; i--) {
    const d = new Date(today);
    d.setDate(d.getDate() - i);
    days.push(d);
  }
  return days;
}

function HabitTracker() {
  const { credentials } = useUser();
  const [habits, dispatch] = useReducer(habitReducer, []);
  const [stats, setStats] = useState(null);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(true);

  const refreshStats = () => {
    if (credentials) {
      getHabitStats(credentials).then(setStats).catch(() => setStats(null));
    }
  };

  useEffect(() => {
    if (credentials) {
      setLoading(true);
      Promise.all([
        getHabits(credentials),
        getHabitStats(credentials)
      ])
        .then(([habitsData, statsData]) => {
          dispatch({ type: 'SET', payload: habitsData });
          setStats(statsData);
        })
        .catch(() => {
          dispatch({ type: 'SET', payload: [] });
          setStats(null);
        })
        .finally(() => setLoading(false));
    }
  }, [credentials]);

  const handleAdd = async () => {
    if (!input.trim()) return;
    const text = input.trim();
    setInput('');
    try {
      const saved = await addHabit(credentials, text);
      dispatch({ type: 'ADD', payload: saved });
      refreshStats();
    } catch (err) {
      setInput(text);
    }
  };

  const handleToggle = async (habit) => {
    const newDone = !habit.done;
    dispatch({ type: 'TOGGLE', payload: { id: habit.id, done: newDone } });
    try {
      await toggleHabit(credentials, habit.id, newDone);
      refreshStats();
    } catch {
      dispatch({ type: 'TOGGLE', payload: { id: habit.id, done: habit.done } });
    }
  };

  const handleRemove = async (id) => {
    dispatch({ type: 'REMOVE', payload: id });
    try {
      await removeHabit(credentials, id);
      refreshStats();
    } catch {
      getHabits(credentials).then(data => dispatch({ type: 'SET', payload: data }));
    }
  };

  const calendarDays = getCalendarDays();
  const todayStr = new Date().toISOString().split('T')[0];

  if (loading) {
    return (
      <div className="habit-tracker-page">
        <Navbar />
        <main className="habit-tracker-main">
          <p className="empty-state">Loading habits...</p>
        </main>
      </div>
    );
  }

  return (
    <div className="habit-tracker-page">
      <Navbar />
      <main className="habit-tracker-main">
        <div className="habit-tracker-header">
          <Link to="/dashboard" className="back-link">← Back</Link>
          <h2>Habit Tracker</h2>
        </div>

        <div className="habit-stats-row">
          <div className="habit-stat-card">
            <span className="habit-stat-value">{stats?.points ?? 0}</span>
            <span className="habit-stat-label">Points</span>
          </div>
          <div className="habit-stat-card">
            <span className="habit-stat-value">{stats?.streak ?? 0}</span>
            <span className="habit-stat-label">Day Streak</span>
          </div>
          {stats?.awards?.length > 0 && (
            <div className="habit-awards">
              {stats.awards.map(a => (
                <div key={a.id} className="award-badge" title={a.desc}>
                  🏆 {a.name}
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="habit-calendar-section">
          <h3>Activity Calendar</h3>
          <div className="habit-calendar">
            {calendarDays.map((d) => {
              const dateStr = d.toISOString().split('T')[0];
              const completions = stats?.byDate?.[dateStr] ?? [];
              const count = completions.length;
              const isToday = dateStr === todayStr;

              return (
                <div
                  key={dateStr}
                  className={`calendar-day ${count > 0 ? 'completed' : ''} ${isToday ? 'today' : ''}`}
                  title={`${d.toLocaleDateString()}: ${count} habit${count !== 1 ? 's' : ''} done`}
                >
                  <span className="day-num">{d.getDate()}</span>
                  {count > 0 && <span className="day-dot">●</span>}
                </div>
              );
            })}
          </div>
        </div>

        <div className="habit-tracker-content">
          <div className="habit-input-area">
            <input
              type="text"
              placeholder="Add a habit"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleAdd()}
              className="habit-input"
            />
            <button onClick={handleAdd} className="add-habit-btn">Add</button>
          </div>
          <ul className="habit-list">
            {habits.length === 0 ? (
              <p className="empty-state">No habits yet. Add one above.</p>
            ) : (
              habits.map((habit) => (
                <li key={habit.id} className={`habit-item ${habit.done ? 'done' : ''}`}>
                  <input
                    type="checkbox"
                    checked={habit.done}
                    onChange={() => handleToggle(habit)}
                  />
                  <span className="habit-text">{habit.text}</span>
                  <button onClick={() => handleRemove(habit.id)} className="remove-btn">Remove</button>
                </li>
              ))
            )}
          </ul>
        </div>
      </main>
    </div>
  );
}

export default HabitTracker;
