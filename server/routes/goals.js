import { Router } from 'express';
import { ObjectId } from 'mongodb';
import { getDB } from '../config/db.js';
import { requireAuth } from '../middleware/auth.js';

const router = Router();

function getWeekStart() {
  const d = new Date();
  d.setHours(0, 0, 0, 0);
  d.setDate(d.getDate() - d.getDay());
  return d.toISOString().split('T')[0];
}

router.get('/', requireAuth, async (req, res) => {
  try {
    const db = getDB();
    const weekStart = getWeekStart();
    const goals = await db.collection('goals')
      .find({ userId: req.userId, weekStart })
      .toArray();

    res.json(goals.map(g => ({
      id: g._id.toString(),
      text: g.text,
      target: g.target,
      progress: g.progress,
      weekStart: g.weekStart
    })));
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to fetch goals' });
  }
});

router.post('/', requireAuth, async (req, res) => {
  try {
    const { text, target } = req.body;
    if (!text?.trim()) return res.status(400).json({ error: 'Goal text required' });
    const t = Math.max(1, parseInt(target) || 1);

    const db = getDB();
    const doc = {
      userId: req.userId,
      text: text.trim(),
      target: t,
      progress: 0,
      weekStart: getWeekStart(),
      createdAt: new Date()
    };

    const result = await db.collection('goals').insertOne(doc);
    res.status(201).json({ id: result.insertedId.toString(), ...doc });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to create goal' });
  }
});

router.patch('/:id', requireAuth, async (req, res) => {
  try {
    const { id } = req.params;
    const db = getDB();
    const goal = await db.collection('goals').findOne({
      _id: new ObjectId(id),
      userId: req.userId
    });
    if (!goal) return res.status(404).json({ error: 'Goal not found' });

    const newProgress = Math.min(goal.progress + 1, goal.target);
    await db.collection('goals').updateOne(
      { _id: new ObjectId(id) },
      { $set: { progress: newProgress } }
    );

    res.json({ id, progress: newProgress });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to update goal' });
  }
});

export default router;
