export async function requireAuth(req, res, next) {
  const username = req.headers['x-username'];
  const pin = req.headers['x-pin'];

  if (!username || !pin) {
    return res.status(401).json({ error: 'Username and PIN required' });
  }

  try {
    const { getDB } = await import('../config/db.js');
    const db = getDB();
    const user = await db.collection('users').findOne({
      username: String(username).trim().toLowerCase(),
      pin: String(pin)
    });

    if (!user) {
      return res.status(401).json({ error: 'Invalid username or PIN' });
    }

    req.userId = user._id;
    req.username = user.username;
    req.pin = user.pin;
    next();
  } catch (err) {
    res.status(500).json({ error: 'Auth failed' });
  }
}
