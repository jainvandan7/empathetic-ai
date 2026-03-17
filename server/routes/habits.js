import { Router } from 'express';
import { ObjectId } from 'mongodb';
import { getDB } from '../config/db.js';
import { requireAuth } from '../middleware/auth.js';

const router = Router();

router.get('/', requireAuth, async (req, res) => {
  try {
    const db = getDB();
    const habits = await db.collection('habits')
      .find({ userId: req.userId })
      .sort({ createdAt: 1 })
      .toArray();

    const formatted = habits.map(h => ({
      id: h._id.toString(),
      text: h.text,
      done: h.done,
      _id: h._id
    }));

    res.json(formatted);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to fetch habits' });
  }
});

router.post('/', requireAuth, async (req, res) => {
  try {
    const { text } = req.body;
    if (!text || !text.trim()) {
      return res.status(400).json({ error: 'Habit text required' });
    }

    const db = getDB();
    const doc = {
      userId: req.userId,
      text: text.trim(),
      done: false,
      createdAt: new Date()
    };

    const result = await db.collection('habits').insertOne(doc);

    res.status(201).json({
      id: result.insertedId.toString(),
      text: doc.text,
      done: false
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to add habit' });
  }
});

router.patch('/:id', requireAuth, async (req, res) => {
  try {
    const { id } = req.params;
    const { done } = req.body;
    const habitId = new ObjectId(id);
    const today = new Date().toISOString().split('T')[0];

    const db = getDB();
    const result = await db.collection('habits').findOneAndUpdate(
      { _id: habitId, userId: req.userId },
      { $set: { done: !!done } },
      { returnDocument: 'after' }
    );

    if (!result) {
      return res.status(404).json({ error: 'Habit not found' });
    }

    const completionsCol = db.collection('habit_completions');
    if (done) {
      await completionsCol.updateOne(
        { userId: req.userId, habitId, date: today },
        { $setOnInsert: { userId: req.userId, habitId, date: today } },
        { upsert: true }
      );
    } else {
      await completionsCol.deleteOne({ userId: req.userId, habitId, date: today });
    }

    res.json({ id, done: result.done });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to update habit' });
  }
});

router.get('/stats', requireAuth, async (req, res) => {
  try {
    const db = getDB();
    const completions = await db.collection('habit_completions')
      .find({ userId: req.userId })
      .toArray();

    const byDate = {};
    completions.forEach(c => {
      const d = c.date;
      if (!byDate[d]) byDate[d] = [];
      byDate[d].push(c.habitId.toString());
    });

    const totalPoints = completions.length * 10;
    const dateSet = new Set(Object.keys(byDate));
    let streak = 0;
    const today = new Date();
    for (let i = 0; i < 365; i++) {
      const d = new Date(today);
      d.setDate(d.getDate() - i);
      const ds = d.toISOString().split('T')[0];
      if (dateSet.has(ds)) streak++;
      else break;
    }

    const awards = [];
    if (completions.length >= 1) awards.push({ id: 'first_step', name: 'First Step', desc: 'Completed your first habit' });
    if (completions.length >= 5) awards.push({ id: 'getting_started', name: 'Getting Started', desc: '5 habits completed' });
    if (streak >= 3) awards.push({ id: 'streak_3', name: '3-Day Streak', desc: '3 days in a row' });
    if (streak >= 7) awards.push({ id: 'week_warrior', name: 'Week Warrior', desc: '7-day streak' });

    res.json({ points: totalPoints, streak, byDate, awards });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to fetch stats' });
  }
});

router.delete('/:id', requireAuth, async (req, res) => {
  try {
    const { id } = req.params;

    const db = getDB();
    const result = await db.collection('habits').deleteOne({
      _id: new ObjectId(id),
      userId: req.userId
    });

    if (result.deletedCount === 0) {
      return res.status(404).json({ error: 'Habit not found' });
    }

    res.json({ success: true });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to remove habit' });
  }
});

export default router;
