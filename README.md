# RecallForge — Full-Stack Active-Recall Flashcard App

> **CS4032 Web Programming — Semester Project: Full-Stack Next.js Application (Fall 2026)**

| | |
| --- | --- |
| **Group** | G24 |
| **Topic** | #24 — Flashcard Study App (Education) |
| **Stack** | Next.js 16 (App Router) · React 19 · TypeScript · Tailwind CSS · Prisma ORM · Auth.js v5 (`next-auth`) · `bcryptjs` · Zod |

---

## Group Members

| # | Name | Roll Number | Role |
| :-: | --- | --- | --- |
| 1 | Fatima Azhar | 24I-2088 | Group Leader |
| 2 | Saira Irfan | 24I-2125 | Member |
| 3 | Esha Aslam | 24I-2097 | Member |

---

## Setup Steps

```bash
npm install
npx prisma db push
npx prisma db seed
npm run dev
```

Open **http://localhost:3000**.

> **Database Note:** The app uses **MongoDB Atlas** (free M0 cluster) through Prisma. Put your Atlas connection string in `.env` as `DATABASE_URL`. Prisma does not support `migrate dev` for MongoDB, so the schema is synced with `npx prisma db push`, which creates the collections and unique indexes. Browse the data with `npx prisma studio` or MongoDB Compass.

---

## Test Logins

All passwords in the database are hashed with `bcryptjs` (never stored in plain text).

| Role | Email | Password | Permissions |
| --- | --- | --- | --- |
| **ADMIN** | `admin@test.com` | `admin123` | Full access: `/admin`, manage user roles, feature/moderate/delete any deck |
| **INSTRUCTOR** *(Bonus Role)* | `instructor@test.com` | `instructor123` | `/instructor` studio: publish official decks & manage own curriculum decks |
| **USER** | `user@test.com` | `user123` | `/dashboard`, `/progress`, `/create`, study & save decks, edit/delete own decks |
| **USER (2nd account)** | `saira@test.com` | `user123` | Owns private deck `saira-private-forensics-deck` (for cross-user ownership tests) |

---

## Architecture & Database

- **ERD:** See `docs/erd.png`.
- **6 Prisma Models (`prisma/schema.prisma`):** `User`, `Deck`, `Flashcard`, `Tag`, `SavedDeck`, `CardProgress`.
- **Relations:**
  - **One-to-many:** `User → Deck`, `Deck → Flashcard`, `User → CardProgress`, `Deck → CardProgress`
  - **Many-to-many:** `User ↔ Deck` (via `SavedDeck`) and `Deck ↔ Tag`
- **Shared Client:** `lib/prisma.ts` exports a single `prisma` instance.
- **Proxy (`proxy.ts`):** Protects `/dashboard/*`, `/admin/*`, `/instructor/*`, `/progress`, `/create` (redirects logged-out users to `/login?callbackUrl=...`), redirects logged-in users away from `/login` and `/register`, and routes non-admins away from `/admin/*` to `/forbidden`. Every Route Handler, Server Component, and Server Action re-verifies session, role, and ownership on the server.

---

## Routes & Access Control

| Route | Access Level | Description |
| --- | --- | --- |
| `/` | Public | Home page with live Prisma counts and featured decks |
| `/decks` | Public | Browse, search, filter, and sort public (and own private) decks |
| `/decks/[id]` | Public (for public decks) / Owner or Admin (for private decks) | 3D flashcard study viewer; returns `403` view if trying another user's private deck |
| `/about` | Public | Architecture & active recall overview |
| `/login` | Public (redirects if logged in) | Email/password login (Credentials provider) |
| `/register` | Public (redirects if logged in) | Account registration with `bcryptjs` password hashing |
| `/dashboard` | Logged-in (`USER`, `INSTRUCTOR`, `ADMIN`) | Personal workspace, study KPIs, and custom deck management |
| `/dashboard/decks/[id]` | Owner or `ADMIN` | Edit deck settings, add/remove flashcards (server ownership check) |
| `/progress` | Logged-in (`USER`, `INSTRUCTOR`, `ADMIN`) | Mastery dashboard, daily goal Server Action, saved decks |
| `/create` | Logged-in (`USER`, `INSTRUCTOR`, `ADMIN`) | Create deck + cards form persisted via `createDeckAction` |
| `/instructor` | `INSTRUCTOR` or `ADMIN` | Bonus 3rd-role curriculum studio for authored official decks |
| `/admin` | `ADMIN` only | User role management & platform-wide deck moderation |
| `/forbidden` | Public | Friendly 403 Access Denied page |

---

## API Endpoints (`app/api/`)

Exported Postman collection: `docs/recallforge.postman_collection.json`.

| Method | Path | Auth Required | Role / Ownership | Request Body / Query | Response |
| --- | --- | --- | --- | --- | --- |
| `POST` | `/api/auth/register` | No | Public | `{ name, email, password }` | `201` `{ user }` / `400` `{ error }` |
| `GET/POST` | `/api/auth/[...nextauth]` | No | Public | Auth.js Credentials flow | Session cookie / redirect |
| `GET` | `/api/decks` | Optional | Public decks (+ own private if logged in, all if Admin) | `?q=&category=&difficulty=&mine=true&page=1&limit=12` | `200` `{ decks, pagination }` |
| `POST` | `/api/decks` | Yes (`401`) | Any logged-in role | `{ title, description, category, difficulty, estimatedMinutes, isPublic, tags, cards[] }` | `201` `{ deck }` / `400` |
| `GET` | `/api/decks/[id]` | Conditional | Public if `isPublic`; Owner or `ADMIN` if private (`401`/`403`) | Path param `id` or `slug` | `200` `{ deck }` / `404` |
| `PATCH` | `/api/decks/[id]` | Yes (`401`) | Owner or `ADMIN` (`403`) | Partial deck fields | `200` `{ deck }` / `400` / `404` |
| `DELETE` | `/api/decks/[id]` | Yes (`401`) | Owner or `ADMIN` (`403`) | Path param `id` | `200` `{ message }` / `404` |
| `GET` | `/api/decks/[id]/cards` | Conditional | Public or Owner/`ADMIN` | Path param `id` | `200` `{ cards }` |
| `POST` | `/api/decks/[id]/cards` | Yes (`401`) | Owner or `ADMIN` (`403`) | `{ question, answer, hint?, tag? }` | `201` `{ card }` |
| `PATCH` | `/api/cards/[cardId]` | Yes (`401`) | Owner or `ADMIN` (`403`) | Partial card fields | `200` `{ card }` |
| `DELETE` | `/api/cards/[cardId]` | Yes (`401`) | Owner or `ADMIN` (`403`) | Path param `cardId` (min 2 cards enforced) | `200` `{ message }` |
| `GET` | `/api/progress` | Yes (`401`) | Logged-in user (own data) | — | `200` `{ dailyGoal, progressByDeck, favoriteDeckIds }` |
| `POST` | `/api/progress` | Yes (`401`) | Logged-in user | `{ deckId, cardId, status: "KNOWN" \| "REVIEW" }` | `200` `{ progress }` |
| `PATCH` | `/api/progress` | Yes (`401`) | Logged-in user | `{ dailyGoal }` (5–100) | `200` `{ id, dailyGoal }` |
| `DELETE` | `/api/progress` | Yes (`401`) | Logged-in user | `?deckId=...` | `200` `{ message }` |
| `GET` | `/api/saved-decks` | Yes (`401`) | Logged-in user | — | `200` `{ savedDecks }` |
| `POST` | `/api/saved-decks` | Yes (`401`) | Logged-in user | `{ deckId }` | `200`/`201` `{ saved, deckId }` |
| `GET` | `/api/admin/users` | Yes (`401`) | `ADMIN` only (`403`) | — | `200` `{ users }` (safe fields via Prisma `select`) |
| `PATCH` | `/api/admin/users/[id]` | Yes (`401`) | `ADMIN` only (`403`) | `{ role: "USER" \| "INSTRUCTOR" \| "ADMIN" }` | `200` `{ user }` |
| `POST` | `/api/upload` | Yes (`401`) | Logged-in user | multipart `file` (PNG/JPG/WEBP/GIF, ≤ 2 MB) | `201` `{ url }` (Cloudinary) |
| `POST` | `/api/ai/chat` | Yes (`401`) | Users who can view the deck (`403`) | `{ deckId, messages }` | `200` streamed AI reply |

---

## Bonus Features

| Bonus | How it works | Keys in `.env` |
|---|---|---|
| Google OAuth (+3) | "Continue with Google" on `/login` and `/register`. First login creates a `USER` account with no password. | `AUTH_GOOGLE_ID`, `AUTH_GOOGLE_SECRET` |
| Third role (+2) | `INSTRUCTOR` has its own `/instructor` workspace and publishes official decks. | — |
| Image upload (+2) | Deck cover upload on Create/Edit deck, signed server-side upload to Cloudinary via `/api/upload`. | `CLOUDINARY_*` |
| AI feature (+3) | "AI Tutor" chat on every deck page (Vercel AI SDK + Gemini Flash), answers using that deck's flashcards. | `GOOGLE_GENERATIVE_AI_API_KEY` |
| Vercel deploy (+3) | `postinstall`/`build` run `prisma generate`; add all `.env` variables in Vercel → Settings → Environment Variables, and add `https://<your-app>.vercel.app/api/auth/callback/google` as a Google redirect URI. | all of the above |

Each bonus switches off gracefully if its keys are missing.

## Team Contribution

| Member | Roll No | Contribution |
| --- | --- | --- |
| **Fatima Azhar** | 24I-2088 | Auth.js v5 config (`auth.ts`, `auth.config.ts`), `/login` & `/register` forms, Google OAuth, `proxy.ts`, `/admin` dashboard, admin API (`app/api/admin/*`), `/forbidden` page |
| **Saira Irfan** | 24I-2125 | Prisma schema for MongoDB Atlas (`prisma/schema.prisma`), shared client `lib/prisma.ts`, seed script `prisma/seed.ts`, `docs/erd.png`, deck & card Route Handlers (`app/api/decks/*`, `app/api/cards/*`), Zod input validations (`lib/validations.ts`), Postman collection |
| **Esha Aslam** | 24I-2097 | Server Actions (`app/actions/*`), `/decks` browse & search, `/decks/[id]` study viewer, `/create`, `/dashboard`, `/dashboard/decks/[id]` editor, `/instructor` studio, `/progress`, database-synced `StudyProvider`, `error.tsx` boundaries |

---

## Links

- **GitHub Repository:** _add repository link_
- **Video Demo (12–15 min, Anyone with link → Viewer):** _add video link_
- **Live Deployment (Vercel):** _add link if deployed_

---

## AI Tools Used

- **Antigravity (AI Coding Assistant):** Used to accelerate boilerplate setup for Prisma schema scaffolding, Zod validation schemas, Route Handlers, and TypeScript refactoring while converting Assignment 3 into a full-stack Next.js 16 application. All generated code was reviewed, tested locally against `tsc`, `next build`, and API authorization checks, and every team member can explain each layer in the viva.

