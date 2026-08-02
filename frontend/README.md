# Internship Tracker — Frontend

A React SPA for the Internship Management and Task Tracking System, consuming the Spring Boot
backend in `../backend`. Admins manage interns, projects and tasks and review submissions;
interns track their own tasks, projects and daily work logs.

## Tech stack

| Concern | Choice |
|---|---|
| Build tool | Vite |
| Framework | React 19 (function components + hooks) |
| Language | JavaScript (JSX) — no TypeScript |
| Routing | react-router-dom v7 |
| HTTP | axios |
| Styling | Tailwind CSS v3 (utility classes, no component library) |
| Forms | react-hook-form |
| Toasts | react-hot-toast |
| Icons | lucide-react |
| Dates | date-fns |
| State | React Context + `useState`/`useEffect` (no Redux/Zustand) |

## Prerequisites

- Node.js 18+ and npm
- The backend running locally (see `../backend/README.md`) — default `http://localhost:8080`

## Install

```bash
cd frontend
npm install
```

## Environment setup

```bash
cp .env.example .env
```

`.env` contains a single variable:

```
VITE_API_BASE_URL=http://localhost:8080/api
```

Change it if your backend runs on a different host/port. `.env` is gitignored;
`.env.example` is the committed template — never put real secrets in either (this
frontend has none, since auth is handled entirely by the backend's JWT).

## Run

```bash
npm run dev
```

Opens on **http://localhost:5173**. The backend's CORS config already allows this origin.

## Build

```bash
npm run build   # outputs to dist/
npm run preview # serve the production build locally
```

## Seeded logins

The backend seeds these accounts on first run (see backend README for details):

| Role | Email | Password | Notes |
|---|---|---|---|
| Admin | `admin@internship.com` | `Admin@123` | |
| Intern | `nimal@intern.com` | `Intern@123` | active |
| Intern | `kamala@intern.com` | `Intern@123` | active |
| Intern | `sunil@intern.com` | `Intern@123` | deactivated — demonstrates the login-blocked flow |

The login page also displays the admin/intern demo credentials directly, so a reviewer can log
in immediately without reading this file.

## Page overview

| Route | Role | Purpose |
|---|---|---|
| `/login` | public | Sign in; redirects to the right dashboard by role |
| `/admin` | ADMIN | Stat cards + recent activity feed |
| `/admin/interns` | ADMIN | Search/filter/paginate interns, create, activate/deactivate |
| `/admin/interns/:id` | ADMIN | Profile (inline edit) + that intern's recent tasks/work logs |
| `/admin/projects` | ADMIN | Search/filter/paginate projects, create/edit |
| `/admin/projects/:id` | ADMIN | Project info, intern assignment, project's tasks, delete |
| `/admin/tasks` | ADMIN | Filterable/paginated task table, overdue highlighted, create |
| `/admin/tasks/:id` | ADMIN | Full task detail, submission, feedback timeline, review panel |
| `/admin/worklogs` | ADMIN | Filter by intern/date/reviewed status, add supervisor comments |
| `/intern` | INTERN | Stat cards + recent feedback |
| `/intern/tasks` | INTERN | Own tasks, filterable/paginated |
| `/intern/tasks/:id` | INTERN | Status-driven action panel (start / update progress / submit / resubmit) |
| `/intern/projects` | INTERN | Projects the intern is assigned to |
| `/intern/worklogs` | INTERN | Daily log form + history with date-range filtering |
| `/intern/profile` | INTERN | View profile, edit phone/university |
| `/unauthorized` | any | Shown when a role tries to access a route it can't |
| `*` | any | 404 page |

## Project structure

```
src/
  api/          One file per backend resource; axios instance with auth + error interceptors
  context/      AuthContext — token/user state, localStorage rehydration on refresh
  components/
    layout/     AppLayout, Sidebar (role-based links), Navbar
    routing/    ProtectedRoute (auth + role guard)
    ui/         Shared primitives: DataTable, Modal, ConfirmDialog, FormField, StatusBadge,
                PriorityBadge, Loader, EmptyState, ErrorState, Pagination, PageHeader,
                StatCard, SearchFilterBar, Button
  pages/
    admin/      Dashboard, intern/project/task management, work log review
    intern/     Dashboard, my tasks/projects/worklogs, profile
  hooks/        useAuth, useApi (fetch/loading/error/refetch)
  utils/        constants (enums, status colours), formatters (dates), errorHandler
```

## Design notes

- **Loading/empty/error states** are handled uniformly via the `useApi` hook plus the
  `Loader` / `EmptyState` / `ErrorState` primitives — every data-driven screen uses the same
  pattern, so there's never a blank screen while data loads or fails.
- **Server validation errors** (`fieldErrors` in the backend's error response) are mapped onto
  the matching form field via react-hook-form's `setError`, not just toasted generically.
- **Destructive actions** (deactivate, delete) always go through `ConfirmDialog`.
- **Status colours** (`TODO` slate · `IN_PROGRESS` blue · `SUBMITTED` amber ·
  `REVISION_REQUIRED` orange/red · `COMPLETED` green; priority `LOW` slate · `MEDIUM` blue ·
  `HIGH` orange · `CRITICAL` red) are defined once in `utils/constants.js` and reused everywhere.
- The task status state machine is enforced by the backend (409 on violation); the UI only
  hides/disables actions that aren't currently valid, as a usability aid, not a security boundary.
