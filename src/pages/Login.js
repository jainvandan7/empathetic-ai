import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useUser } from '../context/UserContext';
import { login as apiLogin } from '../api/client';
import '../styles/Login.css';

function Login() {
  const [username, setUsername] = useState('');
  const [pin, setPin] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { login } = useUser();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (username.trim().length < 2) {
      setError('Username must be at least 2 characters');
      return;
    }
    if (pin.length < 4) {
      setError('PIN must be at least 4 digits');
      return;
    }

    setError('');
    setLoading(true);

    try {
      await apiLogin(username.trim(), pin);
      login(username.trim(), pin);
      navigate('/dashboard');
    } catch (err) {
      setError(err.message || 'Login failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-page">
      <div className="login-card">
        <h1>Empathetic AI</h1>
        <p className="login-subtitle">Your personal mental wellness companion</p>
        <p className="login-tagline">
          Track your mood, build healthy habits, and chat with an AI that truly listens.
          Your data stays private and anonymous.
        </p>
        <form onSubmit={handleSubmit}>
          <input
            type="text"
            placeholder="Choose a username"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            className="login-input"
            autoComplete="username"
          />
          <input
            type="password"
            inputMode="numeric"
            pattern="[0-9]*"
            placeholder="4+ digit PIN"
            value={pin}
            onChange={(e) => setPin(e.target.value.replace(/\D/g, ''))}
            className="login-input"
            maxLength={8}
            autoComplete="off"
          />
          {error && <p className="login-error">{error}</p>}
          <button type="submit" className="login-btn" disabled={loading}>
            {loading ? 'Signing in...' : 'Get Started'}
          </button>
        </form>
      </div>
    </div>
  );
}

export default Login;
