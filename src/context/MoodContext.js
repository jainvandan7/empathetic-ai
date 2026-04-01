import { createContext, useContext, useState, useEffect } from 'react';
import { useUser } from './UserContext';
import { getMoods, addMood as apiAddMood } from '../api/client';

const MoodContext = createContext(null);

export function MoodProvider({ children }) {
  const { credentials } = useUser();
  const [moods, setMoods] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (credentials) {
      setLoading(true);
      getMoods(credentials)
        .then(data => setMoods(data))
        .catch(() => setMoods([]))
        .finally(() => setLoading(false));
    } else {
      setMoods([]);
    }
  }, [credentials]);

  const addMood = async (mood, source = 'manual', note = '') => {
    if (!credentials) return;
    const saved = await apiAddMood(credentials, mood, source, note);
    setMoods(prev => [...prev, saved]);
  };

  return (
    <MoodContext.Provider value={{ moods, addMood, loading }}>
      {children}
    </MoodContext.Provider>
  );
}

export function useMoods() {
  const context = useContext(MoodContext);
  if (!context) throw new Error('useMoods must be used within MoodProvider');
  return context;
}
