# Internship Management and Task Tracking System

A full-stack web application for managing internship students: administrators/supervisors create
projects and tasks, review submissions, and provide feedback; interns view assigned work, update
progress, and submit daily work logs.

This repository contains both halves of the system: the **backend** (`backend/`) and the
**frontend** (`frontend/`). See [`frontend/README.md`](frontend/README.md) for frontend-specific
setup, page overview, and design notes.

## Tech stack

| Layer | Technology |
|---|---|
| Backend language | Java 21 |
| Backend framework | Spring Boot 3.3 |
| Build | Maven |
| Database | MongoDB (via Spring Data MongoDB — **no JPA/Hibernate**) |
| Security | Spring Security + JWT (jjwt) |
| Validation | Jakarta Bean Validation |
| API docs | springdoc-openapi (Swagger UI) |
| Backend tests | JUnit 5 + Mockito + Spring Security Test |
| Frontend | React 19 (Vite) + Tailwind CSS, react-router-dom, react-hook-form, axios |

## Prerequisites

- Java 21 (JDK)
- Maven 3.9+ (or use the system's `mvn` if already installed)
- A MongoDB instance — either:
  - **MongoDB Atlas** (free tier) — recommended, or
  - a local `mongod` instance (`mongodb://localhost:27017`)

## Getting started

### 1. Clone the repository

```bash
git clone <this-repo-url>
cd Internship-Management-and-Task-Tracking-System/backend
```

### 2. Configure environment variables

Copy the example env file and fill in your own values:

```bash
cp .env.example .env
```

| Variable | Description |
|---|---|
| `MONGODB_URI` | Full MongoDB connection string, e.g. `mongodb+srv://user:pass@cluster.mongodb.net` or `mongodb://localhost:27017` |
| `MONGODB_DATABASE` | Database name (defaults to `internship_tracker` if unset) |
| `JWT_SECRET` | A long, random secret (32+ characters) used to sign JWTs |

Spring Boot does not read `.env` files natively — export the variables in your shell before
running the app, or configure them as run configuration environment variables in your IDE:

```bash
export MONGODB_URI="mongodb://localhost:27017/internship_tracker"
export JWT_SECRET="a-long-random-secret-at-least-32-characters"
```

(PowerShell: `$env:MONGODB_URI = "..."`, `$env:JWT_SECRET = "..."`)

### 3. Run the application

```bash
cd backend
mvn spring-boot:run
```

The API starts on **http://localhost:8080**, base path `/api`.

On first run, if the `users` collection is empty, `DataSeeder` automatically populates the
database with sample admins, interns, projects, tasks (across all five statuses) and work logs,
and logs the seeded credentials to the console.

### 4. Seeded login credentials

| Role | Email | Password | Notes |
|---|---|---|---|
| Admin | `admin@internship.com` | `Admin@123` | |
| Intern | `nimal@intern.com` | `Intern@123` | active |
| Intern | `kamala@intern.com` | `Intern@123` | active |
| Intern | `sunil@intern.com` | `Intern@123` | deactivated (demonstrates activate/deactivate) |

### 5. Run the frontend

In a separate terminal, with the backend still running:

```bash
cd frontend
npm install
cp .env.example .env
npm run dev
```

Opens on **http://localhost:5173** (the backend's CORS config only allows this exact origin — see
`frontend/vite.config.js`, which pins the dev server to port 5173 for this reason). Log in with any
of the seeded credentials above; the login page also displays them for convenience.

### 6. Run tests

```bash
mvn test
```

### 7. API documentation (Swagger)

Once the app is running, open **http://localhost:8080/swagger-ui.html**. Click **Authorize**,
paste a JWT obtained from `POST /api/auth/login`, and try any endpoint directly from the browser.

The raw OpenAPI spec is served at `http://localhost:8080/v3/api-docs`.

A Postman collection is also available at [`docs/postman_collection.json`](docs/postman_collection.json).

## API overview

All routes are prefixed with `/api`. All error responses use a consistent JSON shape (timestamp,
status, error, message, path, and — for validation errors — a `fieldErrors` map).

| Resource | Base path | Notes |
|---|---|---|
| Auth | `/api/auth` | `POST /login`, `GET /me`, `POST /logout` |
| Interns | `/api/interns` | CRUD, search/filter/pagination, activate/deactivate, own-profile endpoints |
| Projects | `/api/projects` | CRUD, intern assignment, `GET /my` for interns |
| Tasks | `/api/tasks` | CRUD, status state machine, `POST /{id}/submit`, `POST /{id}/review` |
| Work logs | `/api/worklogs` | Daily logs, one per intern per day, supervisor comments |
| Dashboard | `/api/dashboard` | `GET /admin`, `GET /intern` aggregated summaries |

Authentication is stateless JWT (`Authorization: Bearer <token>`). Roles are `ADMIN` and `INTERN`,
enforced with method-level `@PreAuthorize` as well as ownership checks in the service layer (e.g.
an intern can only see/update their own tasks and work logs).

### Task status state machine

```
TODO --(intern)--> IN_PROGRESS --(intern, submit)--> SUBMITTED --(admin, approve)--> COMPLETED
                        ^                                  |
                        |                          (admin, request revision)
                        |                                  v
                        +-------------------------  REVISION_REQUIRED
```

Any transition outside this diagram is rejected with `409 Conflict`.

## Documentation

- [`docs/data-model.md`](docs/data-model.md) — MongoDB schema and the embed-vs-reference design
  decisions for this project.
- [`docs/postman_collection.json`](docs/postman_collection.json) — importable Postman collection
  covering every endpoint.
- [`frontend/README.md`](frontend/README.md) — frontend setup, page overview, and design notes.

## Project structure

```
backend/
  src/main/java/com/internship/tracker/
    config/       Spring configuration (security, CORS, OpenAPI, Mongo auditing, data seeding)
    controller/   REST controllers (DTOs in, DTOs out — never expose @Document classes)
    service/      Business logic and validation
    repository/   Spring Data MongoDB repositories
    model/        @Document entities, embedded types, enums
    dto/          Request/response DTOs
    security/     JWT issuing/validation, filter, UserDetailsService
    exception/    Custom exceptions and the global exception handler
    util/         Small stateless helpers (security context access, pageable construction)
frontend/
  src/
    api/          One axios-based file per backend resource
    context/      AuthContext (token/user state, localStorage rehydration)
    components/   layout/ (Sidebar, Navbar), routing/ (ProtectedRoute), ui/ (shared primitives)
    pages/        admin/ and intern/ screens
    hooks/        useAuth, useApi
    utils/        constants (enums, status colours), formatters, errorHandler
docs/
  data-model.md
  postman_collection.json
```
