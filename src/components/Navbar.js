import { Link, useNavigate } from 'react-router-dom';
import { useUser } from '../context/UserContext';
import '../styles/Navbar.css';

/**
 * Uses useContext (via useUser hook) - consumes UserContext
 */
function Navbar() {
  const { credentials, logout } = useUser();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <nav className="navbar">
      <Link to="/dashboard" className="navbar-brand">Empathetic AI</Link>
      <div className="navbar-right">
        <div className="navbar-links">
          <Link to="/dashboard">Home</Link>
          <Link to="/chatbot">Chat</Link>
          <Link to="/mood-tracker">Mood</Link>
          <Link to="/habit-tracker">Habits</Link>
          <Link to="/weekly-goals">Goals</Link>
          <Link to="/mood-trends">Analytics</Link>
          <Link to="/crisis" className="crisis-link">Crisis Help</Link>
        </div>
        <span className="navbar-user">Hi, {credentials?.username}</span>
        <button onClick={handleLogout} className="logout-btn">Logout</button>
      </div>
    </nav>
  );
}

export default Navbar;
