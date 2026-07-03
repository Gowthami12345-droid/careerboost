# CareerBoost

An AI-powered career platform: resume builder, job application tracker, and mock
interview coach, in one full-stack app with animated UI.

- **Frontend:** React + Vite + Tailwind CSS v4 + Framer Motion + React Router
- **Backend:** Node.js + Express + lowdb (embedded JSON database, no separate DB server needed)
- **AI:** Real calls to the Anthropic API (Claude) for resume review, job-fit scoring,
  and interview question generation / answer feedback

## Project structure

```
careerboost/
  backend/     Express API + AI integration + database
  frontend/    React app (Vite)
```

## 1. Backend setup

```bash
cd backend
npm install
cp .env.example .env
```

Open `backend/.env` and set:

- `ANTHROPIC_API_KEY` — your Anthropic API key (get one at console.anthropic.com).
  **This is optional.** If you leave it unset (or leave it as the placeholder
  `your-key-here`), the app automatically runs in **mock AI mode** — every AI
  feature (resume review, ATS scoring, job-fit scoring, interview questions/
  feedback) still works, using realistic locally-generated responses instead
  of real Claude API calls. No billing, no API key required. The moment you
  add a real key, it automatically switches to live Claude responses — no
  code changes needed. Mock responses are labeled `[Mock AI]` so it's always
  clear which mode you're in.
- `JWT_SECRET` — replace with any long random string.

Then start the API:

```bash
npm run dev
```

The API runs on `http://localhost:4000`. Data is stored in `backend/careerboost.json`
(created automatically on first run — no external database to install).

## 2. Frontend setup

In a second terminal:

```bash
cd frontend
npm install
npm run dev
```

The app runs on `http://localhost:5173` and proxies `/api/*` requests to the backend
automatically (see `vite.config.js`).

Open `http://localhost:5173`, sign up for an account, and you're in.

## Features

**Resume Builder** — draft a resume (summary, experience, education, skills), save it,
then request AI feedback: a 0–100 score, strengths, and specific improvements.

**Job Tracker** — a kanban board (Saved → Applied → Interviewing → Offer / Rejected).
Add a job with its description and get an AI fit score against your latest saved resume.

**Interview Coach** — pick a role and focus (behavioral / technical / mixed), answer five
AI-generated questions one at a time, get scored feedback after each answer, and a final
overall summary.

## Building for production

```bash
# frontend
cd frontend && npm run build   # outputs to frontend/dist

# backend
cd backend && npm start
```

Serve `frontend/dist` with any static host (or behind the same Express server with a
static middleware + catch-all route) and point it at your deployed backend URL.

## Notes

- Auth uses JWT tokens stored in `localStorage`. This is a demo-grade auth setup — for
  production, consider httpOnly cookies and refresh tokens.
- The database is a single JSON file via `lowdb`, chosen so the project runs anywhere
  with zero native dependencies or external services. Swap in Postgres/MongoDB by
  replacing `backend/db.js` if you outgrow it.
