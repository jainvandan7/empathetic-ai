import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import { connectDB } from './config/db.js';
import authRoutes from './routes/auth.js';
import chatRoutes from './routes/chat.js';
import moodRoutes from './routes/moods.js';
import habitRoutes from './routes/habits.js';
import motivationRoutes from './routes/motivation.js';
import goalsRoutes from './routes/goals.js';
import exportRoutes from './routes/export.js';

const app = express();
const PORT = process.env.PORT || 5001;

app.use(cors({ origin: 'http://localhost:3000' }));
app.use(express.json());

app.use('/api/auth', authRoutes);
app.use('/api/chat', chatRoutes);
app.use('/api/moods', moodRoutes);
app.use('/api/habits', habitRoutes);
app.use('/api/motivation', motivationRoutes);
app.use('/api/goals', goalsRoutes);
app.use('/api/export', exportRoutes);

connectDB()
  .then(() => {
    app.listen(PORT, () => console.log(`Server running on http://localhost:${PORT}`));
  })
  .catch((err) => {
    console.error('MongoDB connection failed:', err);
    process.exit(1);
  });
