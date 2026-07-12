# DERQ V2X Traffic Detection Dashboard

A web application that presents V2X (vehicle-to-everything) traffic detection data
through two interactive, creative graphs: **Country-wise Traffic** and **Vehicle
Type Distribution**. Built for the DERQ Full-stack Engineer assessment.

## Overview

- **Frontend**: React + Vite + TypeScript SPA, charts built with Recharts.
- **Backend**: Express + TypeScript REST API, deployed as Vercel Serverless
  Functions.
- **Database**: PostgreSQL, accessed via Drizzle ORM. Neon (serverless Postgres)
  in production, a local Postgres container in development.
- **CI/CD**: GitHub Actions runs lint/typecheck/tests/build on every push and PR.
  Vercel's own Git integration handles deployment.
- **Docker**: a fully containerized alternative stack (Postgres + API + web) is
  included for self-hosted / non-Vercel deployment.

## Architecture

```
Browser
  │
  ├──▶ Vercel (apps/web)      static SPA, served from Vercel's CDN
  │        │
  │        ▼ fetch()
  └──▶ Vercel (apps/api)      Express app running as serverless functions
           │
           ▼ Drizzle ORM
        Neon Postgres          production database
```

`apps/web` and `apps/api` are two independent projects, each with its own
`package.json` and its own Vercel deployment (Root Directory set to `apps/web`
and `apps/api` respectively). Keeping them independent means each has its own
build/test/deploy pipeline instead of sharing one via a monorepo tool — simpler
to reason about at this scope.

The backend's Express app is defined once in `apps/api/src/app.ts` (no
`.listen()` call) and reused two ways:
- `apps/api/src/server.ts` calls `app.listen()` for local dev and the Docker
  self-hosted path.
- `apps/api/api/index.ts` re-exports the same app as a Vercel serverless
  function entry point.

## Tech Stack

| Layer | Choice |
|---|---|
| Frontend | React 18, Vite, TypeScript, Recharts |
| Backend | Express, TypeScript, Zod (validation) |
| Database / ORM | PostgreSQL, Drizzle ORM, drizzle-kit (migrations) |
| Prod DB | Neon (serverless Postgres) |
| Local DB | PostgreSQL via Docker Compose |
| Testing | Jest + Supertest (backend), Vitest + React Testing Library (frontend) |
| CI/CD | GitHub Actions (quality gate) + Vercel (deploy) |
| Deployment | Vercel (2 projects) + Docker Compose (self-hosted alternative) |

## Getting Started (Local Development)

### Prerequisites

- Node.js 20 (see `.nvmrc`)
- Docker (for the local Postgres container)

### 1. Start Postgres

```bash
docker compose up -d postgres
```

This starts Postgres on `localhost:5433` (remapped from the default 5432 to
avoid clashing with any other local Postgres instance).

### 2. Backend

```bash
cd apps/api
cp .env.example .env
npm install
npx drizzle-kit generate   # only needed if you changed the schema
npx drizzle-kit migrate
npm run db:seed
npm run dev                # http://localhost:3001
```

To run the backend test suite, also create a **separate test database** (once)
and a matching `.env.test`:

```bash
docker compose exec postgres psql -U derq -d derq_traffic -c "CREATE DATABASE derq_traffic_test;"
cp .env.test.example .env.test
npx drizzle-kit migrate   # DATABASE_URL from .env.test, or pass it inline
npm test
```

### 3. Frontend

```bash
cd apps/web
cp .env.example .env
npm install
npm run dev                # http://localhost:5173
```

Open `http://localhost:5173` — the dashboard fetches from the API at
`http://localhost:3001` (configurable via `VITE_API_BASE_URL`).

## Alternative: Fully Dockerized Stack

Since Vercel does not run arbitrary containers in production, the Docker bonus
point is covered by a self-hosted alternative: Postgres + API + web, all built
and run from Docker images, wired together over a Compose network.

```bash
docker compose --profile full-stack up --build
```

This serves the frontend at `http://localhost:8080` (nginx) and the API at
`http://localhost:3001`, against its own Postgres container. This path is
independent of the Vercel deployment — use it to self-host on any Docker host,
or as a local demonstration of the containerized stack.

## API Reference

Base path: `/api`

| Method | Path | Description |
|---|---|---|
| GET | `/health` | Liveness check |
| GET | `/traffic` | Paginated list. Query: `page`, `pageSize`, `country`, `vehicleType` |
| GET | `/traffic/by-country` | Detection counts grouped by country |
| GET | `/traffic/by-vehicle-type` | Detection counts grouped by vehicle type |
| POST | `/traffic` | Create a detection record |
| PATCH | `/traffic/:id` | Update a detection record |

Example — create a detection:

```bash
curl -X POST http://localhost:3001/api/traffic \
  -H "Content-Type: application/json" \
  -d '{"country":"Brazil","countryCode":"BR","vehicleType":"CAR","confidence":0.92,"speedKph":55.5}'
```

Example — aggregated response:

```json
{
  "data": [
    { "country": "United Arab Emirates", "countryCode": "AE", "count": 142 },
    { "country": "Germany", "countryCode": "DE", "count": 77 }
  ]
}
```

## Database Schema

A single `detections` table (`apps/api/drizzle/schema.ts`) captures one V2X
detection event per row:

| Column | Type | Notes |
|---|---|---|
| `id` | uuid, PK | |
| `country` / `country_code` | text / char(2) | denormalized, no separate countries table at this scale |
| `city`, `intersection_id` | text, nullable | optional finer location |
| `vehicle_type` | enum (CAR, TRUCK, BUS, MOTORCYCLE, BICYCLE, PEDESTRIAN) | bounded set, keeps chart categories consistent |
| `speed_kph` | float, nullable | null for non-vehicle detections |
| `confidence` | float | detection model confidence, 0–1 |
| `detected_at` | timestamptz | business timestamp (when the sensor observed it) |
| `created_at` / `updated_at` | timestamptz | audit trail — `updated_at` demonstrates the "data updates" requirement |

Indexes on `country`, `vehicle_type`, and `detected_at` back the aggregation
and filtering queries.

## Testing

**Backend** (`apps/api`): Jest + Supertest against a real Postgres test
database (never mocked), so behavior matches production. Covers the
aggregation endpoints, pagination, filtering, create/update validation and
happy paths, and the 404/400 error paths.

```bash
cd apps/api && npm test
```

**Frontend** (`apps/web`): Vitest + React Testing Library. Covers chart
loading/error/empty states, chart rendering with mocked API responses, and the
add-detection form's submit/validation flow.

```bash
cd apps/web && npm test
```

## CI/CD

`.github/workflows/ci.yml` runs two parallel jobs on every push and pull
request:

- **api**: spins up a Postgres service container, runs migrations, lint,
  typecheck, tests, and build.
- **web**: lint, typecheck, tests, and build.

GitHub Actions is a **quality gate only** — it never deploys. Deployment is
handled separately by Vercel's own GitHub integration: `derq-web` and
`derq-api` are two Vercel projects connected to this repo, each with its Root
Directory set to `apps/web` / `apps/api`, deploying automatically on every push
to `main` (production) and every PR (preview). Branch protection on `main`
requires both CI jobs to pass before merge.

Schema changes are applied to the production (Neon) database with a manual
`npx drizzle-kit migrate` run against the Neon `DATABASE_URL` after merging —
kept manual and documented rather than wired into CI, so Actions' role stays
strictly "verify," not "deploy."

## Scalability: 5 → 50 → 500 RPS

**5 RPS** — the architecture as built handles this comfortably: Vercel
serverless functions + Neon Postgres. The only meaningful risk at this volume
is cold-start latency on infrequently-hit functions, not throughput.

**50 RPS**
- Switch `DATABASE_URL` to Neon's **pooled** (PgBouncer-based) connection
  string — serverless functions opening a fresh Postgres connection per
  invocation is the first thing that breaks as concurrency rises.
- Add short-TTL caching on the two aggregation endpoints
  (`Cache-Control: s-maxage=30, stale-while-revalidate`) — traffic aggregates
  don't need to be real-time-fresh, and this offloads repeat dashboard loads to
  Vercel's CDN.
- Add basic per-IP rate limiting (`express-rate-limit`) on the write endpoint
  to prevent a single client from monopolizing DB writes.
- The frontend's static assets are already served from Vercel's CDN by
  default, so this tier doesn't need to change.

**500 RPS**
- Replace live `GROUP BY` aggregation with **materialized summary tables**
  (`country_traffic_summary`, `vehicle_type_summary`), refreshed periodically —
  trades a little staleness for O(1) reads on the two hottest endpoints.
- Move read traffic to **Neon read replicas**, keeping writes on the primary.
- Add a real cache (Redis/Upstash) in front of the aggregation endpoints,
  invalidated on write.
- Compute already scales horizontally for free on Vercel — the bottleneck at
  this tier is entirely the database, which is why the levers above are all
  DB-side (pooling → replicas → materialized views → cache), not "add more
  servers."
- If sustained 500+ RPS with complex query needs becomes the norm, that's the
  point to reconsider moving the API off serverless functions onto a
  long-lived, connection-pooled process (ECS/Fly.io/Render) — a deliberate
  architectural pivot, not something implemented here.

## Deployment

### Vercel

Two separate Vercel projects, each connected to this GitHub repo:

| Project | Root Directory | Environment variables |
|---|---|---|
| `derq-web` | `apps/web` | `VITE_API_BASE_URL` = the deployed `derq-api` URL |
| `derq-api` | `apps/api` | `DATABASE_URL` (Neon **pooled** connection string), `WEB_ORIGIN` = the deployed `derq-web` URL |

### Neon

Create a Neon project, use the **pooled** connection string (not the direct
one) as `DATABASE_URL` in the `derq-api` Vercel project — this avoids
exhausting Neon's connection limit under concurrent serverless cold starts.
Run `npx drizzle-kit migrate` once against that same `DATABASE_URL` to apply
the schema before first use.

## Project Structure

```
derq/
├── apps/
│   ├── web/            React + Vite + TS frontend
│   │   ├── src/
│   │   │   ├── components/       Layout, ChartCard, charts/, AddDetectionForm
│   │   │   ├── hooks/            useTrafficData, usePrefersDarkMode
│   │   │   ├── api/               fetch client
│   │   │   ├── types/            shared frontend types
│   │   │   └── styles/           global CSS + validated color palette
│   │   └── tests/                Vitest + RTL
│   │
│   └── api/             Express + TS backend
│       ├── src/
│       │   ├── routes/ controllers/ services/  REST layer + Drizzle queries
│       │   ├── validation/       Zod schemas
│       │   ├── middleware/       error handling, request validation
│       │   └── db/               Drizzle client (Neon HTTP in prod, pg locally)
│       ├── drizzle/              schema, migrations, seed script
│       ├── api/index.ts          Vercel serverless entry point
│       └── tests/                Jest + Supertest
│
├── docker/               Dockerfiles for the self-hosted stack
├── docker-compose.yml    Postgres (dev) + optional full-stack profile
├── .github/workflows/    CI pipeline
└── README.md
```
