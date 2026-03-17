# React Concepts Used - Professor Review

Quick reference for where each concept is implemented in the Empathetic AI project.

---

## 1. Stateful Class Component
**File:** `src/components/DashboardCard.js`

Uses `this.state` and `this.setState` to track hover state. Each dashboard card manages its own `isHovered` state.

---

## 2. Stateless Class Component
**File:** `src/components/StatCard.js`

Pure presentation component. No internal state - only receives `label` and `value` as props and renders them. Used in Mood Trends Dashboard.

---

## 3. React Hooks: useState & useEffect
**File:** `src/pages/Chatbot.js`

- **useState:** Manages `messages`, `input`, `loading`, `error`
- **useEffect:** Runs when `messages` changes to scroll the chat to the bottom

**Also in:** `src/pages/Login.js` (useState), `src/pages/MoodTracker.js` (useState)

---

## 4. React Hooks: useContext, useReducer, useRef

### useContext
**Files:**
- `src/context/UserContext.js` - provides user state
- `src/context/MoodContext.js` - provides mood data
- `src/components/Navbar.js` - uses `useUser()` (useContext)
- `src/pages/MoodTracker.js` - uses `useMoods()` (useContext)
- `src/pages/MoodTrends.js` - uses `useMoods()` (useContext)

### useReducer
**File:** `src/pages/HabitTracker.js`

Habit state managed with reducer and action types: `ADD`, `TOGGLE`, `REMOVE`.

### useRef
**File:** `src/pages/Chatbot.js`

`chatEndRef` holds a reference to the bottom of the chat. Used with `scrollIntoView()` for auto-scroll.

---

## Summary Table

| Concept | File(s) |
|---------|---------|
| Stateful class | DashboardCard.js |
| Stateless class | StatCard.js |
| useState, useEffect | Chatbot.js |
| useContext | Navbar.js, MoodTracker.js, MoodTrends.js, UserContext, MoodContext |
| useReducer | HabitTracker.js |
| useRef | Chatbot.js |
