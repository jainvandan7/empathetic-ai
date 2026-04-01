import { Router } from 'express';
import { getDB } from '../config/db.js';

const router = Router();

async function authFromQuery(req, res, next) {
  const username = req.query.username;
  const pin = req.query.pin;
  if (!username || !pin) return res.status(401).json({ error: 'Auth required' });

  const db = getDB();
  const user = await db.collection('users').findOne({ username, pin });
  if (!user) return res.status(401).json({ error: 'Invalid credentials' });
  req.userId = user._id.toString();
  next();
}

router.get('/moods', authFromQuery, async (req, res) => {
  try {
    const db = getDB();
    const moods = await db.collection('moods')
      .find({ userId: req.userId })
      .sort({ date: -1 })
      .toArray();

    let csv = 'Mood,Date,Source\n';
    moods.forEach(m => {
      const d = m.date instanceof Date ? m.date.toISOString() : m.date;
      csv += `${m.mood},${d},${m.source || 'manual'}\n`;
    });

    res.setHeader('Content-Type', 'text/csv');
    res.setHeader('Content-Disposition', 'attachment; filename=moods.csv');
    res.send(csv);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Export failed' });
  }
});

router.get('/habits', authFromQuery, async (req, res) => {
  try {
    const db = getDB();
    const habits = await db.collection('habits')
      .find({ userId: req.userId })
      .toArray();
    const completions = await db.collection('habit_completions')
      .find({ userId: req.userId })
      .toArray();

    let csv = 'Habit,Created,Completions\n';
    habits.forEach(h => {
      const count = completions.filter(c => c.habitId.toString() === h._id.toString()).length;
      const d = h.createdAt instanceof Date ? h.createdAt.toISOString() : h.createdAt;
      csv += `"${h.text}",${d},${count}\n`;
    });

    res.setHeader('Content-Type', 'text/csv');
    res.setHeader('Content-Disposition', 'attachment; filename=habits.csv');
    res.send(csv);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Export failed' });
  }
});

export default router;
