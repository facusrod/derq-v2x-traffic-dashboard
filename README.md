# DERQ V2X Traffic Detection Dashboard

A web app that shows V2X traffic detection data through two interactive charts:
**Country-wise Traffic** and **Vehicle Type Distribution**. Built for the DERQ
Full-stack Engineer assessment.

- Live app: https://derq-web.vercel.app
- Live API: https://derq-api.vercel.app/api/health

## Stack

React + Vite + TypeScript (Recharts) on the frontend, Express + TypeScript on
the backend, PostgreSQL via Drizzle ORM. Deployed on Vercel (frontend as a
static SPA, backend as serverless functions) with Neon as the production
database. GitHub Actions runs lint/typecheck/tests/build as a CI gate; Vercel's
own Git integration handles the actual deploy. A Docker Compose stack (bonus)
covers a fully self-hosted alternative.

## Architecture

```
Browser → Vercel (apps/web, static SPA) → fetch() → Vercel (apps/api, Express as serverless functions) → Drizzle ORM → Neon Postgres
```

`apps/web` and `apps/api` are independent projects (own `package.json`, own
Vercel deployment with Root Directory set accordingly). The Express app lives
in `apps/api/src/app.ts` with no `.listen()` call, and is reused two ways:
`src/server.ts` calls `.listen()` for local dev / Docker, `api/index.ts`
re-exports the same app as the Vercel serverless entry point.

## Getting Started (Local Development)

Requires Node 20 (see `.nvmrc`) and Docker (for local Postgres).

```bash
docker compose up -d postgres        # Postgres on localhost:5433

cd apps/api
cp .env.example .env
npm install
npx drizzle-kit migrate
npm run db:seed
npm run dev                          # http://localhost:3001

cd apps/web
cp .env.example .env
npm install
npm run dev                          # http://localhost:5173
```

To run backend tests, create a separate test DB once and copy `.env.test.example`:

```bash
docker compose exec postgres psql -U derq -d derq_traffic -c "CREATE DATABASE derq_traffic_test;"
cp apps/api/.env.test.example apps/api/.env.test
cd apps/api && npx drizzle-kit migrate && npm test
```

Frontend tests: `cd apps/web && npm test`.

## Docker (bonus)

Vercel doesn't run arbitrary containers, so the Docker bonus is a self-hosted
alternative: Postgres + API + web, all containerized.

```bash
docker compose --profile full-stack up --build
```

Serves the frontend at `http://localhost:8080` (nginx) and the API at
`http://localhost:3001`, against its own Postgres container.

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

```bash
curl -X POST http://localhost:3001/api/traffic \
  -H "Content-Type: application/json" \
  -d '{"country":"Brazil","countryCode":"BR","vehicleType":"CAR","confidence":0.92,"speedKph":55.5}'
```

## Database

One `detections` table (`apps/api/drizzle/schema.ts`): country/city/intersection,
`vehicle_type` (enum), `speed_kph`, `confidence`, `detected_at`, plus
`created_at`/`updated_at` (the PATCH endpoint uses `updated_at` to satisfy the
"enable data updates" requirement). Indexed on `country`, `vehicle_type`, and
`detected_at` for the aggregation/filter queries.

## CI/CD

`.github/workflows/ci.yml` runs two jobs (api, web) on every push/PR: lint,
typecheck, test, build — the `api` job also spins up a Postgres service
container and runs migrations first. This is a quality gate only, it doesn't
deploy. Deployment is handled by Vercel's own GitHub integration on two
projects, `derq-web` and `derq-api`, each pointed at this repo with Root
Directory set to `apps/web` / `apps/api`.

## Scalability: 5 → 50 → 500 RPS

**5 RPS** — handled comfortably as-is (Vercel functions + Neon). Only real risk
is cold-start latency, not throughput.

**50 RPS** — switch to Neon's pooled connection string (serverless functions
opening a fresh connection per invocation is the first thing to break); add
short-TTL cache headers on the two aggregation endpoints since they don't need
to be real-time-fresh; add basic rate limiting on the write endpoint.

**500 RPS** — replace live `GROUP BY` aggregation with materialized summary
tables refreshed periodically; move reads to a Neon read replica, keep writes
on the primary; add a real cache (Redis/Upstash) in front of the aggregation
endpoints, invalidated on write. Compute already scales horizontally for free
on Vercel, so the bottleneck at this tier is entirely the database — which is
why every lever above is DB-side.

## Deployment

| Project | Root Directory | Env vars |
|---|---|---|
| `derq-web` | `apps/web` | `VITE_API_BASE_URL` = deployed `derq-api` URL |
| `derq-api` | `apps/api` | `DATABASE_URL` (Neon pooled), `WEB_ORIGIN` = deployed `derq-web` URL |

Neon's pooled connection string (not the direct one) avoids exhausting the
connection limit under concurrent serverless cold starts. Run
`npx drizzle-kit migrate` once against it to apply the schema.
