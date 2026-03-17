const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:5001/api';

function getHeaders(credentials) {
  return {
    'Content-Type': 'application/json',
    'X-Username': credentials.username,
    'X-Pin': credentials.pin
  };
}

export async function login(username, pin) {
  const res = await fetch(`${API_URL}/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ username, pin })
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || 'Login failed');
  return data;
}

export async function getMessages(credentials) {
  const res = await fetch(`${API_URL}/chat`, { headers: getHeaders(credentials) });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || 'Failed to load messages');
  return data;
}

export async function sendMessage(credentials, content) {
  const res = await fetch(`${API_URL}/chat`, {
    method: 'POST',
    headers: getHeaders(credentials),
    body: JSON.stringify({ content })
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || 'Failed to send');
  return data;
}

export async function getMoods(credentials) {
  const res = await fetch(`${API_URL}/moods`, { headers: getHeaders(credentials) });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || 'Failed to load moods');
  return data;
}

export async function addMood(credentials, mood) {
  const res = await fetch(`${API_URL}/moods`, {
    method: 'POST',
    headers: getHeaders(credentials),
    body: JSON.stringify({ mood })
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || 'Failed to save mood');
  return data;
}

export async function getHabits(credentials) {
  const res = await fetch(`${API_URL}/habits`, { headers: getHeaders(credentials) });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || 'Failed to load habits');
  return data;
}

export async function getHabitStats(credentials) {
  const res = await fetch(`${API_URL}/habits/stats`, { headers: getHeaders(credentials) });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || 'Failed to load stats');
  return data;
}

export async function addHabit(credentials, text) {
  const res = await fetch(`${API_URL}/habits`, {
    method: 'POST',
    headers: getHeaders(credentials),
    body: JSON.stringify({ text })
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || 'Failed to add habit');
  return data;
}

export async function toggleHabit(credentials, id, done) {
  const res = await fetch(`${API_URL}/habits/${id}`, {
    method: 'PATCH',
    headers: getHeaders(credentials),
    body: JSON.stringify({ done })
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || 'Failed to update');
  return data;
}

export async function removeHabit(credentials, id) {
  const res = await fetch(`${API_URL}/habits/${id}`, {
    method: 'DELETE',
    headers: getHeaders(credentials)
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || 'Failed to remove');
  return data;
}
