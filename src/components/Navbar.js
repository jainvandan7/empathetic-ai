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
        <span className="navbar-user">Hi, {credentials?.username}</span>
        <button onClick={handleLogout} className="logout-btn">Logout</button>
      </div>
    </nav>
  );
}

export default Navbar;
