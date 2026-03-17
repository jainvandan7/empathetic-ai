import { Router } from 'express';
import { getDB } from '../config/db.js';

const router = Router();

router.post('/login', async (req, res) => {
  try {
    const { username, pin } = req.body;
    const usernameStr = String(username || '').trim().toLowerCase();
    const pinStr = String(pin || '').trim();

    if (!usernameStr || usernameStr.length < 2) {
      return res.status(400).json({ error: 'Username must be at least 2 characters' });
    }
    if (!pinStr || pinStr.length < 4) {
      return res.status(400).json({ error: 'PIN must be at least 4 digits' });
    }

    const db = getDB();
    const users = db.collection('users');

    let user = await users.findOne({ username: usernameStr, pin: pinStr });

    if (!user) {
      const existingUser = await users.findOne({ username: usernameStr });
      const existingPin = await users.findOne({ pin: pinStr });

      if (existingUser) {
        return res.status(401).json({ error: 'Invalid username or PIN' });
      }
      if (existingPin) {
        return res.status(400).json({ error: 'PIN already in use. Choose a different PIN.' });
      }

      const result = await users.insertOne({
        username: usernameStr,
        pin: pinStr,
        createdAt: new Date()
      });
      user = { _id: result.insertedId, username: usernameStr, pin: pinStr };
    }

    res.json({ success: true, username: user.username, pin: user.pin });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Login failed' });
  }
});

export default router;
