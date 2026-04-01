import { Router } from 'express';

const router = Router();

const QUOTES = [
  "You don't have to control your thoughts. You just have to stop letting them control you.",
  "The greatest glory in living lies not in never falling, but in rising every time we fall.",
  "What lies behind us and what lies before us are tiny matters compared to what lies within us.",
  "You are not your feelings. You are the observer of your feelings.",
  "Every day may not be good, but there is something good in every day.",
  "Be gentle with yourself. You're doing the best you can.",
  "Small steps every day lead to big changes over time.",
  "Your mental health is a priority. Your happiness is essential. Your self-care is a necessity.",
  "It's okay to not be okay, as long as you don't give up.",
  "The only way out is through. Keep going.",
  "You are stronger than you think, braver than you believe, and loved more than you know.",
  "Healing is not linear. Be patient with yourself.",
  "Today is a new beginning. Take a deep breath and start again.",
  "The sun will rise, and we will try again.",
  "You don't have to see the whole staircase. Just take the first step.",
  "Progress, not perfection, is what matters.",
  "Breathe. You are exactly where you need to be.",
  "Difficult roads often lead to beautiful destinations.",
  "You have survived 100% of your worst days. You're doing great.",
  "Happiness is not something ready-made. It comes from your own actions.",
  "The only person you should try to be better than is the person you were yesterday.",
  "Take care of your body. It's the only place you have to live.",
  "You are worthy of the love and kindness you give to others.",
  "Rest if you must, but don't you quit.",
  "Your feelings are valid. Your struggles are real. And you deserve support.",
  "One small positive thought in the morning can change your whole day.",
  "Stars can't shine without darkness.",
  "Be the reason someone believes in the goodness of people.",
  "The best time to plant a tree was 20 years ago. The second best time is now.",
  "You are enough, just as you are."
];

router.get('/', (req, res) => {
  const now = new Date();
  const dayOfYear = Math.floor((now - new Date(now.getFullYear(), 0, 0)) / 86400000);
  const index = dayOfYear % QUOTES.length;
  res.json({ quote: QUOTES[index] });
});

export default router;
