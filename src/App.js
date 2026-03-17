import { Routes, Route, Navigate } from 'react-router-dom';
import { useUser } from './context/UserContext';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import Chatbot from './pages/Chatbot';
import MoodTracker from './pages/MoodTracker';
import HabitTracker from './pages/HabitTracker';
import MoodTrends from './pages/MoodTrends';

function App() {
  const { credentials } = useUser();

  return (
    <Routes>
      <Route path="/" element={credentials ? <Navigate to="/dashboard" replace /> : <Login />} />
      <Route path="/dashboard" element={credentials ? <Dashboard /> : <Navigate to="/" replace />} />
      <Route path="/chatbot" element={credentials ? <Chatbot /> : <Navigate to="/" replace />} />
      <Route path="/mood-tracker" element={credentials ? <MoodTracker /> : <Navigate to="/" replace />} />
      <Route path="/habit-tracker" element={credentials ? <HabitTracker /> : <Navigate to="/" replace />} />
      <Route path="/mood-trends" element={credentials ? <MoodTrends /> : <Navigate to="/" replace />} />
    </Routes>
  );
}

export default App;
