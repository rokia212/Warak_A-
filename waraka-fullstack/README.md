# ⬡ Waraka — Full-Stack Student Productivity Platform

> *Stop procrastinating. Start winning.*

Waraka is a complete full-stack SaaS platform for students that defeats procrastination through gamification, habit tracking, AI coaching, and competitive leaderboards.

---

## 🏗 Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React 18, React Router v6, Recharts, react-hot-toast |
| Backend | Django 4.2, Django REST Framework, SimpleJWT |
| Database | SQLite (dev) / PostgreSQL (prod) |
| Auth | JWT (access + refresh tokens, auto-rotation) |
| Styling | Custom CSS design system (dark futuristic SaaS) |
| Fonts | Syne (display) + DM Sans (body) + DM Mono (code) |
| Deployment | Docker + docker-compose + Nginx |

---

## 📁 Project Structure

```
waraka-fullstack/
├── backend/
│   ├── config/               # Django settings, URLs, WSGI
│   ├── apps/
│   │   ├── users/            # Custom User model, auth, JWT, leaderboard
│   │   ├── tasks/            # Tasks, subtasks, categories
│   │   ├── habits/           # Habits, streaks, daily logs
│   │   ├── performance/      # Study sessions, subject scores, analytics
│   │   ├── competitions/     # Challenges, user progress
│   │   ├── communities/      # Study groups, posts, likes, comments
│   │   └── ai_coach/         # Context-aware AI coaching engine
│   ├── seed.py               # Demo data seeder
│   ├── requirements.txt
│   ├── Dockerfile
│   └── .env
│
├── frontend/
│   ├── src/
│   │   ├── api/              # Axios instance + all API endpoints
│   │   ├── context/          # AuthContext (global user state)
│   │   ├── hooks/            # useApi, useToggle
│   │   ├── styles/           # Global CSS design system
│   │   ├── components/
│   │   │   ├── layout/       # AppLayout (sidebar), PublicLayout (navbar+footer)
│   │   │   ├── gamification/ # PomodoroTimer
│   │   │   └── ai/           # AIChat
│   │   └── pages/
│   │       ├── Home.js       # Landing page
│   │       ├── About.js      # About page
│   │       ├── Team.js       # Team page
│   │       ├── Login.js      # Auth
│   │       ├── Register.js   # Auth
│   │       ├── Dashboard.js  # Main app dashboard
│   │       ├── Tasks.js      # Task manager
│   │       ├── Habits.js     # Habit tracker
│   │       ├── Performance.js# Analytics + charts
│   │       ├── Competitions.js# Leaderboard + challenges
│   │       ├── Communities.js # Study groups + feed
│   │       └── Settings.js   # Profile + notifications
│   ├── Dockerfile
│   └── .env
│
├── docker-compose.yml
├── nginx.conf
└── README.md
```

---

## 🚀 Quick Start (Local Dev)

### Option A — Run Without Docker (Fastest)

**Backend:**
```bash
cd backend
python -m venv venv
source venv/bin/activate       # Windows: venv\Scripts\activate
pip install -r requirements.txt
python manage.py migrate
python seed.py                  # Seeds demo data
python manage.py runserver      # http://localhost:8000
```

**Frontend** (new terminal):
```bash
cd frontend
npm install
npm start                       # http://localhost:3000
```

### Option B — Docker (Everything at Once)

```bash
docker-compose up --build
```

- Frontend: http://localhost:3000
- Backend API: http://localhost:8000/api
- Django admin: http://localhost:8000/admin
- Via Nginx: http://localhost:80

---

## 🔑 Demo Credentials

After running `python seed.py`:

| Role | Email | Password |
|------|-------|----------|
| Admin | admin@waraka.io | admin123 |
| Demo Student | demo@waraka.io | demo123 |

---

## 🛠 API Reference

All endpoints require `Authorization: Bearer <access_token>` except auth endpoints.

### Auth
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/auth/register/` | Create account → returns tokens + user |
| POST | `/api/auth/login/` | Login → returns tokens + user |
| POST | `/api/auth/logout/` | Blacklist refresh token |
| POST | `/api/auth/token/refresh/` | Refresh access token |
| GET/PATCH | `/api/auth/profile/` | Get or update profile |
| GET | `/api/auth/leaderboard/` | XP leaderboard |
| GET | `/api/auth/badges/` | User badges |

### Tasks
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET/POST | `/api/tasks/` | List/create tasks |
| GET/PATCH/DELETE | `/api/tasks/<id>/` | Task detail |
| POST | `/api/tasks/<id>/complete/` | Complete task, award XP |
| GET | `/api/tasks/stats/` | Completion statistics |
| GET/POST | `/api/tasks/categories/` | Task categories |

### Habits
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET/POST | `/api/habits/` | List/create habits |
| POST | `/api/habits/<id>/complete/` | Mark done, update streak, award XP |
| POST | `/api/habits/<id>/unmark/` | Unmark today |
| GET | `/api/habits/stats/` | Streak and completion stats |

### Performance
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/performance/summary/` | Analytics dashboard data |
| GET/POST | `/api/performance/sessions/` | Study sessions |
| GET/POST | `/api/performance/scores/` | Subject scores |

### Communities
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET/POST | `/api/communities/groups/` | Study groups |
| POST | `/api/communities/groups/<id>/join/` | Join/leave group |
| GET/POST | `/api/communities/posts/` | Feed posts |
| POST | `/api/communities/posts/<id>/like/` | Like/unlike post |

### Competitions
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/competitions/challenges/` | Active challenges |
| POST | `/api/competitions/challenges/<id>/join/` | Join challenge |
| GET | `/api/competitions/my-challenges/` | My challenge progress |

### AI Coach
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/ai/ask/` | `{ "message": "..." }` → AI response |
| GET | `/api/ai/history/` | Conversation history |

---

## 🎮 Gamification System

| Action | XP Reward |
|--------|-----------|
| Complete low-priority task | +25 XP |
| Complete medium-priority task | +50 XP |
| Complete high-priority task | +100 XP |
| Complete urgent task | +150 XP |
| Complete daily habit | +30 XP |
| 1 minute of study session | +2 XP |
| Level up threshold | Level × 1,000 XP |
| Tokens earned | XP / 10 |

---

## 🌐 Environment Variables

**Backend `.env`:**
```
SECRET_KEY=your-secret-key
DEBUG=True
ALLOWED_HOSTS=localhost,127.0.0.1
DATABASE_URL=sqlite:///db.sqlite3
CORS_ALLOWED_ORIGINS=http://localhost:3000
```

**Frontend `.env`:**
```
REACT_APP_API_URL=http://localhost:8000/api
```

---

## 📦 Production Deployment

1. Set `DEBUG=False` in `.env`
2. Set a strong `SECRET_KEY`
3. Switch `DATABASE_URL` to PostgreSQL
4. Set `ALLOWED_HOSTS` to your domain
5. Set `CORS_ALLOWED_ORIGINS` to your frontend domain
6. Run `docker-compose up --build -d`

---

## 📄 License

MIT — built with ❤️ for students everywhere.
