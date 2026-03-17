import { Link } from 'react-router-dom';
import Navbar from '../components/Navbar';
import DashboardCard from '../components/DashboardCard';
import { useMoods } from '../context/MoodContext';
import '../styles/Dashboard.css';

function Dashboard() {
  const { moods } = useMoods();

  const cards = [
    { title: 'AI Chatbot', path: '/chatbot', desc: 'Talk to an empathetic AI', icon: '💬' },
    { title: 'Mood Tracker', path: '/mood-tracker', desc: 'Log your daily mood', icon: '😊' },
    { title: 'Habit Tracker', path: '/habit-tracker', desc: 'Track your habits', icon: '✓' },
    { title: 'Mood Analytics', path: '/mood-trends', desc: 'View insights & trends', icon: '📊' }
  ];

  return (
    <div className="dashboard-page">
      <Navbar />
      <main className="dashboard-main">
        <div className="dashboard-hero">
          <h1>Welcome to Empathetic AI</h1>
          <p className="hero-subtitle">Your companion for mood tracking, habits, and emotional support</p>
          {moods.length > 0 && (
            <div className="quick-stats">
              <span className="stat-pill">
                <strong>{moods.length}</strong> moods logged
              </span>
              <Link to="/mood-trends" className="stat-link">View analytics →</Link>
            </div>
          )}
        </div>

        <section className="features-section">
          <h2>Features</h2>
          <div className="dashboard-cards">
            {cards.map((card) => (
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
