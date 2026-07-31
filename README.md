# HireFlow AI Frontend

Hiring console for [HireFlow AI Backend](../hireflow-ai-backend): jobs, CV upload, auto-match, checked reviews, and admin settings — with light/dark theme and `data-testid` hooks for visible RPA.

**Stack:** Next.js 16 (App Router) · React 19 · TypeScript · Tailwind CSS v4 · JWT

---

## How it fits

```mermaid
flowchart LR
  Browser[Staff / Playwright RPA] --> UI[HireFlow UI :3000]
  UI -->|JWT REST| API[Backend :8000]
  API --> DB[(PostgreSQL)]
  API --> Groq[Groq LLM]
  n8n -->|opens headed browser| UI
```

```mermaid
flowchart TD
  L[Login] --> D[Dashboard]
  D --> J[Jobs]
  D --> R[Resumes]
  R -->|Match jobs| M[Match panel]
  D --> C[Checked CVs]
  D --> A[Admin — users / settings]
```

```mermaid
sequenceDiagram
  participant RPA as Playwright RPA
  participant UI as Frontend
  participant API as Backend

  RPA->>UI: /login → email/password
  RPA->>UI: /resumes → upload CV
  UI->>API: POST /resumes/upload
  RPA->>UI: click Match jobs on new row
  UI->>API: POST /match/{resume_id}
  API-->>UI: best_job + score + skills
  Note over UI: data-testid hooks for RPA scrape
```

---

## Features

| Area | Detail |
|------|--------|
| Auth | JWT in localStorage; role nav (`admin` / `hr`) |
| Jobs | Create, list, analyze skills |
| Resumes | Upload PDF/DOCX, list newest-first, **Match jobs** |
| Match UI | Best match card, score pill, matched/missing skills |
| Checked CVs | Who reviewed what; expand jobs + skill gaps |
| Admin | HR users + match score threshold |
| Theme | Light / dark with smooth transition |
| RPA-ready | Stable `data-testid`s for automation |

---

## Quick start

```bash
cd hireflow-ai-frontend
cp .env.local.example .env.local
npm install
npm run dev
```

Open http://localhost:3000  

Backend must be up at `http://127.0.0.1:8000` (CORS for `:3000`).  
First admin: register once via backend `POST /api/v1/auth/register-admin`.

```bash
npm run build   # production build
npm run start   # serve build
npm run lint
```

---

## Environment

[`.env.local.example`](.env.local.example):

```env
NEXT_PUBLIC_API_URL=http://127.0.0.1:8000/api/v1
```

| Key | Purpose |
|-----|---------|
| `NEXT_PUBLIC_API_URL` | Backend API base (browser-visible) |

Never commit `.env.local`. Backend RPA uses the same staff login + this origin as `HF_BASE_URL`.

---

## Screens

| Route | Who | Purpose |
|-------|-----|---------|
| `/login` | Public | Sign in + theme toggle |
| `/dashboard` | Staff | Pulse + shortcuts |
| `/jobs` | Staff | Create / list / analyze |
| `/resumes` | Staff | Upload + Match jobs |
| `/checked` | Staff | Checked CVs + skills expand |
| `/matches` | Staff | Checked-by overview |
| `/matches/[userId]` | Staff | Per-user match rows |
| `/admin/users` | Admin | HR user CRUD |
| `/admin/settings` | Admin | Match score threshold |

Admin links show only when `user.role === "admin"`.

---

## RPA hooks (`data-testid`)

Used by backend Playwright (`/rpa/automation/run`):

| Test id | Where |
|---------|--------|
| `resume-row` | Resume list row (`data-resume-filename`) |
| `resume-name` | Candidate / file label |
| `match-jobs-btn` | Match action |
| `match-result-panel` | Post-match panel |
| `match-candidate` | Candidate name in panel |
| `best-match-card` | Best job block |
| `best-match-title` / `best-match-company` | Job labels |
| `score-pill` | Score (`data-score`) |
| `page-error` | Hard error banner |

---

## Layout

```text
src/
  app/
    login/              # public
    (console)/          # auth shell: dashboard, jobs, resumes, checked, matches, admin
  components/           # AppShell, UI primitives, overlays
  lib/                  # api, auth, theme, types, utils
public/
```

---

## Troubleshooting

| Issue | Fix |
|-------|-----|
| API failed / CORS | Backend on `:8000`; URL matches `NEXT_PUBLIC_API_URL` |
| Blank after login | Token expired — log in again |
| Admin missing | User role must be `admin` |
| RPA can’t find Match | Keep `data-testid`s; newest resume first in list |
| Theme stuck | Clear `hireflow-theme` in localStorage |

Pair with backend README for Gmail → n8n → visible RPA → Slack.
