# NoteApp — VirtualWorks Lab Internship Task

A full-stack single-page note-taking application with authentication, account lockout, and persistent storage.

## Tech Stack

| Layer     | Technology                        |
|-----------|-----------------------------------|
| Frontend  | React 18 + Vite + Lucide Icons    |
| Backend   | FastAPI (Python)                  |
| Database  | SQLite (via SQLAlchemy ORM)       |
| Auth      | JWT Tokens + bcrypt               |

## Features

- **Auth** — Register & Login with email validation
- **Account Lockout** — Locks for 5 minutes after 3 failed login attempts, auto-unlocks
- **Notes CRUD** — Create, Read, Update, Delete notes
- **Pin Notes** — Pin important notes to the top
- **Search** — Real-time search across title and content
- **Sort** — Sort by last modified, date created, or title A–Z
- **Stats** — Live count of total notes, pinned notes, total words
- **Toasts** — Non-intrusive feedback notifications
- **Responsive** — Works on all screen sizes

## Quick Start (Windows)

### Option 1 — One-click
Double-click `start.bat`

### Option 2 — Manual

**Backend:**
```bash
cd backend
pip install -r requirements.txt
uvicorn main:app --reload --port 8000
```

**Frontend (new terminal):**
```bash
cd frontend
npm install
npm run dev
```

**Open:** http://localhost:5173

## API Endpoints

| Method | Endpoint          | Description              |
|--------|-------------------|--------------------------|
| POST   | /auth/register    | Create account           |
| POST   | /auth/login       | Login (with lockout)     |
| GET    | /auth/me          | Get current user         |
| GET    | /notes            | Get all user notes       |
| POST   | /notes            | Create a note            |
| PUT    | /notes/{id}       | Update a note            |
| DELETE | /notes/{id}       | Delete a note            |
| GET    | /health           | API health check         |

Interactive API docs available at: http://localhost:8000/docs

## Lockout Logic

- 3 failed password attempts → account locked for 5 minutes
- Remaining attempts shown after each failure
- Countdown displayed on frontend during lockout
- Auto-resets on successful login
