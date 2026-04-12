# Empathetic AI

A React app for mood tracking, habit tracking, and an empathetic AI chatbot.

## Features

- **Anonymous Login** – Username + PIN (both unique)
- **AI Chatbot** – Empathetic conversations powered by Groq
- **Mood Tracker** – Log moods, view history
- **Habit Tracker** – Add habits, track completions, calendar view, points & awards
- **Mood Analytics** – Dashboard with charts and trends

## Setup

### Prerequisites

- Node.js
- MongoDB (local or [Atlas](https://mongodb.com/cloud/atlas))
- [Groq API key](https://console.groq.com/) (free)

### 1. Clone & Install

```bash
git clone https://github.com/YOUR_USERNAME/empathetic-ai.git
cd empathetic-ai
npm install
cd server && npm install && cd ..
```

### 2. Environment

**Frontend** – copy `.env.example` to `.env`:
```
REACT_APP_API_URL=http://localhost:5001/api
```

**Backend** – copy `server/.env.example` to `server/.env` and set at least `GROQ_API_KEY`.  
Use `MONGODB_URI` pointing to local MongoDB or [Atlas](https://mongodb.com/cloud/atlas) so moods and habits survive a server restart. If you omit it, the app uses `mongodb://127.0.0.1:27017` (MongoDB must be running). Only use `MONGODB_URI=memory` for quick tests — that storage is wiped when the server exits.
```
MONGODB_URI=mongodb://127.0.0.1:27017
PORT=5001
GROQ_API_KEY=your_groq_api_key
```

### 3. Run

```bash
# Terminal 1 – backend
npm run server

# Terminal 2 – frontend
npm start
```

Open http://localhost:3000

## Tech Stack

- React, React Router
- Express, MongoDB
- Groq API (Llama)
