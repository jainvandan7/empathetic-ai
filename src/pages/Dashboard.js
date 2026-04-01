import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import Navbar from '../components/Navbar';
import DashboardCard from '../components/DashboardCard';
import { useUser } from '../context/UserContext';
import { useMoods } from '../context/MoodContext';
import { getMotivation } from '../api/client';
import '../styles/Dashboard.css';

function Dashboard() {
  const { credentials } = useUser();
  const { moods } = useMoods();
  const [quote, setQuote] = useState('');

  useEffect(() => {
    getMotivation().then(d => setQuote(d.quote)).catch(() => {});
  }, []);

  const greeting = () => {
    const h = new Date().getHours();
    if (h < 12) return 'Good morning';
    if (h < 17) return 'Good afternoon';
    return 'Good evening';
  };

  const recentMood = moods.length > 0 ? moods[moods.length - 1]?.mood : null;
  const todayMoods = moods.filter(m => {
    const d = new Date(m.date);
    const today = new Date();
    return d.toDateString() === today.toDateString();
  }).length;

  const cards = [
    { title: 'AI Chatbot', path: '/chatbot', desc: 'Talk to an empathetic AI', icon: '💬' },
    { title: 'Mood Tracker', path: '/mood-tracker', desc: 'Log how you feel', icon: '🎭' },
    { title: 'Habit Tracker', path: '/habit-tracker', desc: 'Build healthy routines', icon: '✅' },
    { title: 'Mood Analytics', path: '/mood-trends', desc: 'Insights & trends', icon: '📊' },
    { title: 'Weekly Goals', path: '/weekly-goals', desc: 'Set and track goals', icon: '🎯' },
    { title: 'Crisis Help', path: '/crisis', desc: 'Resources & hotlines', icon: '🆘' }
  ];

  return (
    <div className="dashboard-page">
      <Navbar />
      <main className="dashboard-main">
        <div className="dashboard-greeting">
          <h1>{greeting()}, {credentials?.username}</h1>
          <p className="greeting-sub">Here's your wellness overview for today.</p>
        </div>

        {quote && (
          <div className="motivation-card">
            <p className="motivation-label">Daily Motivation</p>
            <p>"{quote}"</p>
          </div>
        )}

        <div className="dashboard-widgets">
          <div className="widget-card">
            <h3>Latest Mood</h3>
            <div className="widget-value">{recentMood || '--'}</div>
            {recentMood && <p className="widget-sub">Most recent entry</p>}
          </div>
          <div className="widget-card">
            <h3>Today's Check-ins</h3>
            <div className="widget-value">{todayMoods}</div>
            <p className="widget-sub">
              {todayMoods === 0 ? (
                <Link to="/mood-tracker">Log your first mood</Link>
              ) : 'moods logged today'}
            </p>
          </div>
          <div className="widget-card">
            <h3>Total Entries</h3>
            <div className="widget-value">{moods.length}</div>
            <p className="widget-sub">
              <Link to="/mood-trends">View analytics</Link>
            </p>
          </div>
          <div className="widget-card">
            <h3>Quick Action</h3>
            <div className="widget-value">💬</div>
            <p className="widget-sub">
              <Link to="/chatbot">Talk to AI</Link>
            </p>
          </div>
        </div>

        <section className="features-section">
          <h2>Features</h2>
          <div className="dashboard-cards">
            {cards.map(card => (
              <DashboardCard
                key={card.path}
                title={card.title}
                path={card.path}
                desc={card.desc}
                icon={card.icon}
              />
            ))}
          </div>
        </section>
      </main>
    </div>
  );
}

export default Dashboard;
