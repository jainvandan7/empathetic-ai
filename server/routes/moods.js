import { Router } from 'express';
import { getDB } from '../config/db.js';
import { requireAuth } from '../middleware/auth.js';

const router = Router();

router.get('/', requireAuth, async (req, res) => {
  try {
    const db = getDB();
    const moods = await db.collection('moods')
      .find({ userId: req.userId })
      .sort({ date: -1 })
      .toArray();

    const formatted = moods.map(m => ({
      mood: m.mood,
      date: m.date.toISOString(),
      _id: m._id
    }));

    res.json(formatted);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to fetch moods' });
  }
});

router.post('/', requireAuth, async (req, res) => {
  try {
    const { mood } = req.body;
    if (!mood || !mood.trim()) {
      return res.status(400).json({ error: 'Mood required' });
    }

    const db = getDB();
    const doc = {
      userId: req.userId,
      mood: mood.trim(),
      date: new Date()
    };

    const result = await db.collection('moods').insertOne(doc);

    res.status(201).json({
      mood: doc.mood,
      date: doc.date.toISOString(),
      _id: result.insertedId
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to save mood' });
  }
});

export default router;
