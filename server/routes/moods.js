import { Router } from 'express';
import { getDB } from '../config/db.js';
import { requireAuth } from '../middleware/auth.js';

const router = Router();

const VALID_MOODS = ['Happy', 'Sad', 'Calm', 'Anxious', 'Stressed', 'Excited', 'Tired', 'Neutral'];

router.get('/chat-pairs', requireAuth, async (req, res) => {
  try {
    const db = getDB();
    const pairs = await db.collection('chat_mood_pairs')
      .find({ userId: req.userId })
      .sort({ createdAt: -1 })
      .limit(500)
      .toArray();

    res.json(pairs.map(p => ({
      beforeMood: p.beforeMood,
      afterMood: p.afterMood,
      date: p.createdAt instanceof Date ? p.createdAt.toISOString() : p.createdAt
    })));
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to fetch chat mood pairs' });
  }
});

router.post('/chat-pair', requireAuth, async (req, res) => {
  try {
    const { beforeMood, afterMood } = req.body;
    if (!VALID_MOODS.includes(beforeMood) || !VALID_MOODS.includes(afterMood)) {
      return res.status(400).json({ error: 'Invalid mood value' });
    }

    const db = getDB();
    const createdAt = new Date();
    const doc = {
      userId: req.userId,
      beforeMood,
      afterMood,
      createdAt
    };
    await db.collection('chat_mood_pairs').insertOne(doc);

    res.status(201).json({
      beforeMood,
      afterMood,
      date: createdAt.toISOString()
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to save chat mood pair' });
  }
});

router.get('/', requireAuth, async (req, res) => {
  try {
    const db = getDB();
    const moods = await db.collection('moods')
      .find({ userId: req.userId })
      .sort({ date: -1 })
      .toArray();

    const formatted = moods.map(m => ({
      mood: m.mood,
      date: m.date instanceof Date ? m.date.toISOString() : m.date,
      source: m.source || 'manual',
      note: typeof m.note === 'string' ? m.note : (m.note != null ? String(m.note) : ''),
      id: m._id?.toString?.() ?? ''
    }));

    res.json(formatted);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to fetch moods' });
  }
});

router.post('/', requireAuth, async (req, res) => {
  try {
    const { mood, source, note } = req.body;
    if (!mood?.trim()) return res.status(400).json({ error: 'Mood required' });

    const db = getDB();
    const doc = {
      userId: req.userId,
      mood: mood.trim(),
      source: source || 'manual',
      note: note?.trim() || '',
      date: new Date()
    };

    const result = await db.collection('moods').insertOne(doc);

    res.status(201).json({
      mood: doc.mood,
      date: doc.date.toISOString(),
      source: doc.source,
      note: doc.note,
      id: result.insertedId.toString()
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to save mood' });
  }
});

export default router;
