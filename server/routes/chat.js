import { Router } from 'express';
import { getDB } from '../config/db.js';
import { requireAuth } from '../middleware/auth.js';

const router = Router();
const GROQ_URL = 'https://api.groq.com/openai/v1/chat/completions';
const SYSTEM_PROMPT = `You are an empathetic AI assistant. Be warm, supportive, and understanding. 
Keep responses concise (2-4 sentences). Listen to the user's feelings and offer gentle support or encouragement.`;

async function getAIResponse(messages) {
  const apiKey = process.env.GROQ_API_KEY;
  if (!apiKey) return null;

  const formattedMessages = [
    { role: 'system', content: SYSTEM_PROMPT },
    ...messages.map(m => ({
      role: m.sender === 'user' ? 'user' : 'assistant',
      content: m.text
    }))
  ];

  const res = await fetch(GROQ_URL, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${apiKey}`
    },
    body: JSON.stringify({
      model: 'llama-3.1-8b-instant',
      messages: formattedMessages,
      temperature: 0.7
    })
  });

  if (!res.ok) throw new Error('Groq API failed');
  const data = await res.json();
  return data.choices?.[0]?.message?.content?.trim() || '';
}

router.get('/', requireAuth, async (req, res) => {
  try {
    const db = getDB();
    const messages = await db.collection('messages')
      .find({ userId: req.userId })
      .sort({ createdAt: 1 })
      .toArray();

    const formatted = messages.map(m => ({
      text: m.content,
      sender: m.role === 'user' ? 'user' : 'ai',
      _id: m._id
    }));

    res.json(formatted);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to fetch messages' });
  }
});

router.post('/', requireAuth, async (req, res) => {
  try {
    const { content } = req.body;
    if (!content || !content.trim()) {
      return res.status(400).json({ error: 'Message required' });
    }

    const db = getDB();
    const messagesCol = db.collection('messages');

    await messagesCol.insertOne({
      userId: req.userId,
      role: 'user',
      content: content.trim(),
      createdAt: new Date()
    });

    const allMessages = await messagesCol
      .find({ userId: req.userId })
      .sort({ createdAt: 1 })
      .toArray();

    const forAI = allMessages.map(m => ({
      text: m.content,
      sender: m.role === 'user' ? 'user' : 'ai'
    }));

    let aiReply;
    try {
      aiReply = await getAIResponse(forAI);
    } catch {
      aiReply = "I'm here for you. How can I help you feel better right now?";
    }

    await messagesCol.insertOne({
      userId: req.userId,
      role: 'assistant',
      content: aiReply,
      createdAt: new Date()
    });

    res.json({ text: aiReply, sender: 'ai' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to send message' });
  }
});

export default router;
