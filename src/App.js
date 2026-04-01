import { Routes, Route, Navigate } from 'react-router-dom';
import { useUser } from './context/UserContext';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import Chatbot from './pages/Chatbot';
import MoodTracker from './pages/MoodTracker';
import HabitTracker from './pages/HabitTracker';
import MoodTrends from './pages/MoodTrends';
import WeeklyGoals from './pages/WeeklyGoals';
import CrisisResources from './pages/CrisisResources';

function App() {
  const { credentials } = useUser();
  const auth = credentials;

  return (
    <Routes>
      <Route path="/" element={auth ? <Navigate to="/dashboard" replace /> : <Login />} />
      <Route path="/dashboard" element={auth ? <Dashboard /> : <Navigate to="/" replace />} />
      <Route path="/chatbot" element={auth ? <Chatbot /> : <Navigate to="/" replace />} />
      <Route path="/mood-tracker" element={auth ? <MoodTracker /> : <Navigate to="/" replace />} />
      <Route path="/habit-tracker" element={auth ? <HabitTracker /> : <Navigate to="/" replace />} />
      <Route path="/mood-trends" element={auth ? <MoodTrends /> : <Navigate to="/" replace />} />
      <Route path="/weekly-goals" element={auth ? <WeeklyGoals /> : <Navigate to="/" replace />} />
      <Route path="/crisis" element={auth ? <CrisisResources /> : <Navigate to="/" replace />} />
    </Routes>
  );
}

export default App;
