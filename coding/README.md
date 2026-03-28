# Moonshot — Nx monorepo (CLI + event-driven microservices)

Dockerized **Nx** workspace with a **Node version scanner CLI**, a **Next.js** frontend, an **Express** backend, and an **SQS consumer** that publishes to **Redis**. AWS **SNS/SQS** are provided by **LocalStack**. Everything is wired for `docker compose up`.

## Run the Node version scanner CLI

From this directory (`coding/`), after dependencies are installed:

```bash
npm install
npx nx build cli
node packages/cli/dist/index.js .
```

Shortcut:

```bash
npm run scan-versions
```

Or use the workspace bin:

```bash
npx node-version-scanner .
```

The CLI walks the tree from the path you pass, finds every `package.json` (skipping `node_modules`), and prints `engines.node`, `.nvmrc`, `.node-version`, and a **Status** (`OK`, `No version specified`, `CONFLICT`). For example, `packages/cli` deliberately mixes **`engines.node` (`>=18`)** with **`.nvmrc` (`20`)** so the report shows a **CONFLICT**. `services/event-service` has **no** `engines` or version files → **No version specified**.

## Run the cluster (Docker)

**Prerequisites:** Docker + Docker Compose v2.

From this directory (`coding/`):

```bash
chmod +x scripts/init-localstack.sh   # once, so LocalStack can run the init script
docker compose up --build
```

Then open **http://localhost:3000**.

## What could be improved

**CLI (`packages/cli`)**

- **Structured output formats** — Support `--format json` and `--format csv` flags so the scan report can be piped into other tools or CI checks.
- **Exit code on conflict** — Return a non-zero exit code when conflicts are found so CI pipelines can gate deployments.

**Services (backend, event-service, frontend)**

- **Structured logging** — Replace `console.log` / `console.error` with a proper logger like **pino** or **winston** that outputs JSON with timestamps, log levels, and correlation IDs. This is critical for production observability.
- **Health checks** — The backend exposes `/health`, but the event-service and frontend do not. All services should have health and readiness endpoints.
- **Graceful shutdown** — Handle `SIGTERM` / `SIGINT` to drain in-flight SQS messages, close Redis connections, and let Express finish open requests before exiting.
- **Error retry with backoff** — The SQS poller and SNS publisher should use exponential backoff on transient failures instead of immediately retrying or silently swallowing errors.
- **Environment validation** — Use a schema validator (e.g., **zod**) in each `config/env.ts` to fail fast on missing or malformed environment variables at startup.
- **Tests** — Add unit tests for the SNS envelope parser, welcome service, and CLI scanner logic; integration tests for the HTTP and SSE endpoints.
- **Rate limiting / CORS hardening** — The backend CORS is open to a single origin; add rate limiting middleware and tighten headers for production use.

And much more i could implement if this was a production going code...

### What to expect in the UI

1. **Welcome (HTTP)** — After load, the frontend calls `http://localhost:4000/api/welcome` and shows the welcome message and timestamp.
2. **Event pipeline (SSE)** — The page opens `EventSource` to `/api/events`. The Next.js route subscribes to Redis. When the backend’s SNS message reaches the event service, you’ll see a JSON block with `source`, `originalMessage`, `processedAt`, and `proof`.

### What to expect in the terminal

- **backend**: `Listening on http://0.0.0.0:4000`, then `Published SNS message after /api/welcome` when you hit the UI.
- **event-service**: `Polling SQS`, then `Published to Redis channel` and `Deleted SQS message`.
- **localstack**: Init script logs for SNS/SQS creation.

### Ports

| Port  | Service    |
|-------|------------|
| 3000  | Frontend   |
| 4000  | Backend    |
| 4566  | LocalStack |

## Architecture

```mermaid
sequenceDiagram
    participant Browser
    participant Frontend as Frontend_NextJS
    participant Backend as Backend_Express
    participant SNS_SQS as LocalStack_SNS_SQS
    participant EventSvc as Event_Service
    participant Redis

    Browser->>Frontend: Load page
    Frontend->>Backend: GET /api/welcome
    Backend-->>Frontend: JSON welcome message
    Backend->>SNS_SQS: Publish SNS message
    SNS_SQS->>EventSvc: SQS delivers message
    EventSvc->>Redis: PUBLISH notification channel
    Redis-->>Frontend: Subscriber receives message
    Frontend-->>Browser: SSE pushes update to UI
```

| Container       | Role |
|----------------|------|
| `localstack`   | SNS topic `welcome-topic`, SQS queue `front-to-back`, subscription |
| `redis`        | Pub/Sub channel `event-notifications` |
| `backend`      | `GET /api/welcome`, then publishes to SNS |
| `event-service`| Polls SQS, publishes JSON payload to Redis |
| `frontend`     | Next.js UI + `/api/events` SSE bridge to Redis |

## Local development (without Docker)

**Prerequisites:** **Node.js 20** (for local dev without Docker).

Install dependencies at the repo root of this workspace:

```bash
npm install
```

Nx targets:

```bash
npx nx graph
npx nx run-many -t build
npx nx serve backend        # after build; needs LocalStack + Redis + env vars
npx nx serve event-service  # after build; needs LocalStack + Redis + SQS_QUEUE_URL etc.
npx nx serve frontend       # Next dev server
```

Run **Redis** and **LocalStack** yourself (or use `docker compose up redis localstack` only), then point services at `localhost`.

## Project layout

| Project          | Path                    |
|------------------|-------------------------|
| `cli`            | `packages/cli`          |
| `backend`        | `services/backend`      |
| `event-service`  | `services/event-service`|
| `frontend`       | `services/frontend`     |

## Dev Container

Open this folder in VS Code and **“Reopen in Container”** (`.devcontainer/devcontainer.json`). The image includes Node 20, Docker-in-Docker, and extensions for Node, Docker, AWS, and Nx Console. `postCreateCommand` runs `npm install`.

## Troubleshooting

- **SQS queue URL**: `event-service` uses `SQS_QUEUE_URL` (default `http://localstack:4566/000000000000/front-to-back`). If LocalStack returns a different URL, set `SQS_QUEUE_URL` in `docker-compose.yml` to match `awslocal sqs list-queues`.
- **Frontend can’t reach backend**: Ensure `NEXT_PUBLIC_BACKEND_URL=http://localhost:4000` (browser must use a URL reachable from the host, not `http://backend:4000`).
- **No SSE updates**: Confirm `event-service` logs show SQS receives and Redis publish; confirm `REDIS_URL` matches the `redis` service on the Docker network.

## License

Private demo repository.
