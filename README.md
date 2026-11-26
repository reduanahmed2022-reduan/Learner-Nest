# LearnNest

LearnNest is a modern course marketplace where learners discover and apply to courses, instructors publish and manage their teaching catalogue, and admins oversee users, courses and payments. The client is a Next.js 16 App Router application with a warm ivory canvas, indigo primary actions and coral accents.

**Live URL:** `https://learnnest.example.com` _(placeholder — replace after deployment)_

---

## Purpose

A small but complete education marketplace:

- Students browse courses and submit enrollment applications.
- Instructors create courses, track applicants and manage their catalogue.
- Admins moderate users, courses and transactions from one dashboard.

## Demo Accounts

| Role | Email | Password |
| --- | --- | --- |
| Admin | `admin@learnnest.com` | `Admin@12345` |
| Instructor | `instructor@learnnest.com` | `Instructor@12345` |
| Student | `student@learnnest.com` | `Student@12345` |

> These are demo-only credentials seeded for local development. Change or remove them before any public deployment.

## Key Features

- Role-based dashboards for students, instructors and admins.
- Course creation form with validation, category/level/mode fields and image upload.
- Free plan notice (up to 2 courses) with a Pro upgrade path.
- Enrollment application flow with duplicate pre-check and conflict handling.
- Collapsible desktop sidebar plus mobile drawer navigation.
- Status badges for application, course, plan, role and payment states.
- Toast feedback (success, error, info) via Sonner.
- Reusable stat cards for dashboard metrics.
- JWT-backed auth with protected routes and profile updates.

## Packages

| Package | Version | Purpose |
| --- | --- | --- |
| `next` | 16.4.6 | App Router framework, routing and server runtime |
| `react` / `react-dom` | 19.3.0 | UI runtime |
| `better-auth` | 1.7.27 | Auth utilities / social login support |
| `lucide-react` | ^0.468.0 | Icon set |
| `sonner` | ^2.0.7 | Toast notifications |
| `tailwindcss` | 4.3.3 | Utility-first styling |
| `@tailwindcss/postcss` | 4.3.3 | Tailwind v4 PostCSS plugin |
| `@tailwindcss/turbopack` | 4.3.3 | Turbopack CSS integration |
| `typescript` | ^5.7.3 | Static typing |
| `eslint` / `eslint-config-next` | ^9.18.0 / 16.4.6 | Linting |
| `@types/node`, `@types/react`, `@types/react-dom` | ^22 / ^19 / ^19 | Type definitions |

## Quick Start

```bash
# 1. Install dependencies
npm install

# 2. Create your local environment file
cp .env.local.example .env.local

# 3. Point the client at your running backend
#    (edit NEXT_PUBLIC_API_URL in .env.local if needed)

# 4. Start the dev server
npm run dev
```

Open `http://localhost:3000`. The backend should be running on `http://localhost:5000` with its own environment configured.

Other scripts:

```bash
npm run build   # production build
npm run start   # serve the production build
npm run lint    # run ESLint
```

## Environment Setup

Only public configuration lives in the client:

```env
NEXT_PUBLIC_API_URL=http://localhost:5000/api
```

- No trailing slash.
- In production, use an absolute HTTPS URL (e.g. `https://api.learnnest.example.com/api`).
- Never add `JWT_SECRET`, database URLs or API keys here. Anything with a `NEXT_PUBLIC_` prefix is shipped to the browser.

## Data Design (4 Collections)

1. **users** — `name`, `email`, `passwordHash`, `role` (`student` / `instructor` / `admin`), `plan` (`free` / `pro`), `phone`, `bio`, `image`, `createdAt`.
2. **courses** — `title`, `category`, `level`, `mode`, `duration`, `price`, `thumbnail`, `description`, `instructorId`, `status`, `createdAt`.
3. **enrollments** — `courseId`, `studentId`, `phone`, `preferredSchedule`, `note`, `status` (`pending` / `accepted` / `rejected`), `createdAt`.
4. **transactions** — `userId`, `enrollmentId`/`courseId`, `amount`, `status` (`pending` / `paid` / `closed`), `createdAt`.

## API Overview

All routes are relative to `NEXT_PUBLIC_API_URL`.

| Method | Endpoint | Auth | Description |
| --- | --- | --- | --- |
| POST | `/auth/register` | No | Create a student or instructor account |
| POST | `/auth/login` | No | Sign in and receive a JWT |
| GET | `/auth/me` | Yes | Read the current profile |
| PATCH | `/auth/me` | Yes | Update name, phone, bio or image |
| POST | `/upload/image` | Yes | Upload a course cover image |
| GET | `/courses` | No | List published courses |
| GET | `/courses/:id` | No | Course detail |
| POST | `/courses` | Yes (instructor) | Create a course (free plan: up to 2) |
| PATCH | `/courses/:id` | Yes (instructor) | Update a course |
| DELETE | `/courses/:id` | Yes (instructor) | Remove a course |
| POST | `/enrollments` | Yes (student) | Apply to a course |
| GET | `/enrollments/my-enrollments` | Yes (student) | List the student's applications |
| GET | `/enrollments/applicants` | Yes (instructor) | List applicants for owned courses |
| PATCH | `/enrollments/:id` | Yes (instructor/admin) | Accept or reject an application |
| GET | `/admin/users` | Yes (admin) | Manage users |
| GET | `/admin/courses` | Yes (admin) | Moderate courses |
| GET | `/admin/transactions` | Yes (admin) | Review transactions |

## Deployment Notes

- Run `npm run build` locally before deploying; fix any type or lint errors first.
- On Vercel (or similar), set `NEXT_PUBLIC_API_URL` as a build-time environment variable and redeploy when it changes.
- CORS on the backend must allow the deployed client origin.
- Use HTTPS for both client and API; browsers block mixed content.
- Seed demo accounts only in development; rotate all credentials for production.
- Static assets and uploads should be served from a CDN or the backend's object storage, not from the client build.
