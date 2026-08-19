# Flow — AI-Powered Productivity Assistant

A full-stack productivity app with **task management, notes, a Pomodoro focus
timer, a dashboard, and an AI assistant** that can see your tasks/notes and
help you plan your day, prioritize, and break work into subtasks.

Built to run **entirely on free tiers**:

- **Frontend** (React + Vite + Tailwind): all your tasks/notes/stats are
  stored in the browser's `localStorage` — no database needed. Deploys free
  on Vercel, Netlify, or GitHub Pages.
- **Backend** (Node + Express): a small stateless proxy with exactly two
  endpoints, whose only job is to call the Gemini API on your behalf (so your
  API key never touches the browser). Deploys free on Render, Railway, or
  Fly.io.
- **AI**: Google's Gemini API (`gemini-2.0-flash` by default — fast, and
  free-tier friendly). Get a free key at https://aistudio.google.com/app/apikey.

```
productivity-assistant/
├── backend/           # Express AI-proxy server
│   ├── routes/ai.js
│   ├── server.js
│   ├── package.json
│   └── .env.example
├── frontend/          # React app (tasks, notes, pomodoro, chat)
│   └── src/
└── README.md
```

## 1. Run it locally

### Backend

```bash
cd backend
npm install
cp .env.example .env
# edit .env and paste your GEMINI_API_KEY
npm start
# → running on http://localhost:5000
```

### Frontend

```bash
cd frontend
npm install
npm run dev
# → running on http://localhost:5173
```

Open http://localhost:5173. Everything works out of the box — the frontend
is already configured to talk to `http://localhost:5000` (change this under
**Settings** in the app, or in `frontend/src/storage.js`).

## 2. Deploy for free

### Backend → Render (free web service)

1. Push this repo to GitHub.
2. On https://render.com → **New +** → **Web Service** → connect your repo.
3. Root directory: `backend`
4. Build command: `npm install`
5. Start command: `npm start`
6. Add environment variable `GEMINI_API_KEY` (and optionally
   `GEMINI_MODEL`, `ALLOWED_ORIGINS`).
7. Deploy. You'll get a URL like `https://flow-backend.onrender.com`.

> Free Render web services spin down after ~15 minutes of inactivity and
> take a few seconds to wake back up on the next request — totally fine for
> a personal productivity tool.

**Alternatives:** Railway (free trial credits) and Fly.io (free allowance)
work the same way — just point them at the `backend/` folder.

### Frontend → Vercel (free)

1. On https://vercel.com → **New Project** → import your repo.
2. Root directory: `frontend`
3. Framework preset: Vite (auto-detected).
4. Deploy.
5. Open the app → **Settings** tab → set **Backend URL** to your Render URL
   from above (e.g. `https://flow-backend.onrender.com`).

**Alternative:** Netlify works identically (build command `npm run build`,
publish directory `dist`).

Also add your deployed frontend URL to the backend's `ALLOWED_ORIGINS`
environment variable on Render, e.g.:

```
ALLOWED_ORIGINS=http://localhost:5173,https://your-app.vercel.app
```

## 3. Features

- **Dashboard** — snapshot of active tasks, notes, focus sessions, and
  high-priority items.
- **Tasks** — add/complete/delete tasks with priority and due date; click
  the ✨ icon on any task to have AI break it into subtasks.
- **Notes** — quick freeform notes with a detail view.
- **Focus Timer** — Pomodoro timer (25/5/15 min presets) with daily session
  stats and browser notifications.
- **AI Assistant** — chat that automatically includes your current tasks and
  notes as context, so answers like "what should I prioritize today" are
  grounded in your real data. Includes quick-start prompts.
- **Settings** — point the app at your backend, test the connection, and
  export all your data as JSON (your own local backup, since nothing lives
  on a server).

## 4. Staying within free-tier limits

- Google AI Studio's free tier gives generous daily request limits on
  `gemini-2.0-flash`; the backend defaults to this model and caps replies at
  800 tokens to stay well within them.
- The backend rate-limits each IP to 15 requests/minute so you don't burn
  through credits accidentally.
- No database = no storage costs or limits. localStorage typically holds
  5–10MB per browser, far more than a personal task/notes list needs.
- Render/Vercel/Netlify free tiers have no time limit for a low-traffic
  personal tool like this (Render's free web service just sleeps when idle).

## 5. Extending it

Ideas if you want to keep building:
- Add a "Daily Planner" view that asks the AI to auto-schedule tasks into
  time blocks.
- Sync data across devices by swapping `localStorage` for a free-tier
  database (e.g. Supabase's free Postgres tier) — the `storage.js` module is
  the only file you'd need to change.
- Add streaming responses in `AIChat.jsx` using the Gemini SDK's
  `sendMessageStream` for a snappier chat feel.

---

Built with React, Express, Tailwind CSS, and the Google Gemini API.
