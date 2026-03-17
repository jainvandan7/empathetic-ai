import { createContext, useContext, useState, useEffect } from 'react';

const UserContext = createContext(null);

export function UserProvider({ children }) {
  const [credentials, setCredentials] = useState(() => {
    try {
      const saved = sessionStorage.getItem('empathetic_user');
      const parsed = saved ? JSON.parse(saved) : null;
      return parsed?.username && parsed?.pin ? parsed : null;
    } catch {
      return null;
    }
  });

  useEffect(() => {
    if (credentials) {
      sessionStorage.setItem('empathetic_user', JSON.stringify(credentials));
    } else {
      sessionStorage.removeItem('empathetic_user');
    }
  }, [credentials]);

  const login = (username, pin) => {
    setCredentials({ username: username.trim().toLowerCase(), pin: String(pin) });
  };

  const logout = () => setCredentials(null);

  return (
    <UserContext.Provider value={{ credentials, login, logout }}>
      {children}
    </UserContext.Provider>
  );
}

export function useUser() {
  const context = useContext(UserContext);
  if (!context) {
    throw new Error('useUser must be used within UserProvider');
  }
  return context;
}
