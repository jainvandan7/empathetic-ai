import { Router } from 'express';
import { getDB } from '../config/db.js';
import { requireAuth } from '../middleware/auth.js';

const router = Router();
const GROQ_URL = 'https://api.groq.com/openai/v1/chat/completions';

const SYSTEM_PROMPT = `You are an empathetic AI assistant. Be warm, supportive, and understanding. 
Keep responses concise (2-4 sentences). Listen to the user's feelings and offer gentle support or encouragement.`;

const MOOD_DETECT_PROMPT = `Analyze the user's last message and determine their mood. 
Reply with ONLY one word from this list: Happy, Sad, Calm, Anxious, Stressed, Excited, Tired, Neutral.
If unclear, reply "Neutral".`;

async function callGroq(messages, temperature = 0.7) {
  const apiKey = process.env.GROQ_API_KEY;
  if (!apiKey) return null;

  const res = await fetch(GROQ_URL, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${apiKey}`
    },
    body: JSON.stringify({
      model: 'llama-3.1-8b-instant',
      messages,
      temperature
    })
  });

  if (!res.ok) throw new Error('Groq API failed');
  const data = await res.json();
  return data.choices?.[0]?.message?.content?.trim() || '';
}

async function getAIResponse(messages) {
  const formattedMessages = [
    { role: 'system', content: SYSTEM_PROMPT },
    ...messages.map(m => ({
      role: m.sender === 'user' ? 'user' : 'assistant',
      content: m.text
    }))
  ];
  return callGroq(formattedMessages);
}

const VALID_MOODS = ['Happy', 'Sad', 'Calm', 'Anxious', 'Stressed', 'Excited', 'Tired', 'Neutral'];

async function detectMood(userMessage) {
  try {
    const result = await callGroq([
      { role: 'system', content: MOOD_DETECT_PROMPT },
      { role: 'user', content: userMessage }
    ], 0.1);
    const cleaned = result?.trim().replace(/[^a-zA-Z]/g, '');
    const matched = VALID_MOODS.find(m => m.toLowerCase() === cleaned?.toLowerCase());
    return matched || null;
  } catch {
    return null;
  }
}

router.get('/', requireAuth, async (req, res) => {
  try {
    const db = getDB();
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 50;

    const total = await db.collection('messages').countDocuments({ userId: req.userId });
    const skip = Math.max(0, total - page * limit);
    const take = skip < 0 ? limit + skip : limit;

    const messages = await db.collection('messages')
      .find({ userId: req.userId })
      .sort({ createdAt: 1 })
      .skip(Math.max(0, skip))
      .limit(take)
      .toArray();

    const formatted = messages.map(m => ({
      text: m.content,
      sender: m.role === 'user' ? 'user' : 'ai',
      time: m.createdAt,
      _id: m._id
    }));

    res.json({ messages: formatted, total, hasMore: total > page * limit });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to fetch messages' });
  }
});

router.post('/', requireAuth, async (req, res) => {
  try {
    const { content } = req.body;
    if (!content?.trim()) return res.status(400).json({ error: 'Message required' });

    const db = getDB();
    const messagesCol = db.collection('messages');
    const now = new Date();

    await messagesCol.insertOne({
      userId: req.userId,
      role: 'user',
      content: content.trim(),
      createdAt: now
    });

    const recentMessages = await messagesCol
      .find({ userId: req.userId })
      .sort({ createdAt: -1 })
      .limit(20)
      .toArray();

    const forAI = recentMessages.reverse().map(m => ({
      text: m.content,
      sender: m.role === 'user' ? 'user' : 'ai'
    }));

    let aiReply;
    try {
      aiReply = await getAIResponse(forAI);
    } catch {
      aiReply = "I'm here for you. How can I help you feel better right now?";
    }

    const replyTime = new Date();
    await messagesCol.insertOne({
      userId: req.userId,
      role: 'assistant',
      content: aiReply,
      createdAt: replyTime
    });

    let detectedMood = null;
    try {
      detectedMood = await detectMood(content.trim());
    } catch { /* ignore */ }

    res.json({ text: aiReply, sender: 'ai', time: replyTime, detectedMood });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to send message' });
  }
});

export default router;
