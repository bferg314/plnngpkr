<div align="center">

<img src="src/app/icon.svg" alt="plnngpkr logo" width="64" height="64" />

# plnngpkr

**Fast, real-time Agile Planning Poker for engineering teams.**  
No signups. No paywalls. Share a link and start estimating stories in seconds.

**Live at [plnngpkr.tinyibex.com](https://plnngpkr.tinyibex.com)**

[![Next.js](https://img.shields.io/badge/Next.js-16-black?logo=next.js)](https://nextjs.org/)
[![React](https://img.shields.io/badge/React-19-149eca?logo=react)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5-3178c6?logo=typescript)](https://www.typescriptlang.org/)
[![Socket.IO](https://img.shields.io/badge/Socket.IO-4.8-010101?logo=socket.io)](https://socket.io/)
[![PostgreSQL](https://img.shields.io/badge/PostgreSQL-16-336791?logo=postgresql)](https://www.postgresql.org/)
[![Docker](https://img.shields.io/badge/Docker-Ready-2496ed?logo=docker)](https://www.docker.com/)
[![License: AGPL v3](https://img.shields.io/badge/License-AGPL_v3-blue.svg)](./LICENSE)

[**Features**](#-features) • [**Quick Start**](#-quick-start) • [**Docker Deployment**](#-docker-deployment) • [**Configuration**](#%EF%B8%8F-configuration) • [**Architecture**](#-architecture)

</div>

---

## 📸 Preview

<div align="center">
  <img src="public/screenshot.png" alt="plnngpkr live estimation room" width="100%" />
</div>

---

## ✨ Features

| Category | Capabilities |
| :--- | :--- |
| **🃏 Real-Time Voting** | Instant bi-directional sync via **Socket.IO**. Unrevealed votes are redacted server-side until reveal so votes remain strictly private. Click a selected card again to unvote. |
| **📚 Flexible Card Decks** | Built-in **Fibonacci**, **Mini Fibonacci**, **T-Shirt Sizes**, **Powers of 2**, **Sequential**, plus an interactive **Custom Deck Builder**. |
| **📋 Story Management** | Add stories with descriptions, **bulk-import** multi-line backlogs, **edit**, **delete**, **reorder**, and **export** completed estimates as **CSV** or **JSON**. |
| **📊 Instant Analytics** | Automatically computes **Average**, **Median**, **Most Common (Mode)**, **Spread**, and **Consensus** indicators on reveal. |
| **🧠 Results Memory** | Switching back to a previously estimated story automatically recalls its historical votes and statistics. |
| **👑 Moderator Controls** | Reveal/reset votes, lock in final estimates across the full deck, run a **countdown timer** (start/pause/resume/reset), **promote moderators**, **remove participants**, and adjust room settings live. |
| **👀 Spectator Mode** | Product owners, scrum masters, and stakeholders can observe sessions in real time without affecting vote tallies. |
| **💬 Built-In Chat** | Real-time room chat with system activity logs (joins, reconnections, moderator changes) and unread message badges. |
| **🎨 Custom Themes** | Light, Dark, and System modes paired with **7 customizable accent color themes**. |
| **💾 Hybrid Persistence** | Works out-of-the-box with zero-config in-memory state (with a 1-hour empty-room TTL grace period) **or** persists rooms, stories, and vote history to **PostgreSQL** via **Drizzle ORM**. |

---

## 🚀 Quick Start

### Prerequisites

- **Node.js** 20.9+
- **npm** (or pnpm / yarn / bun)
- **PostgreSQL 16+** *(optional — falls back to in-memory storage automatically if `DATABASE_URL` is omitted)*

### Local Development

```bash
# 1. Clone the repository
git clone https://github.com/bferg314/plnngpkr.git
cd plnngpkr

# 2. Install dependencies
npm install

# 3. Configure environment variables (optional for in-memory mode)
cp .env.example .env

# 4. Start the Next.js + Socket.IO development server
npm run dev
```

Open **[http://localhost:3000](http://localhost:3000)** in your browser.

---

## 🐳 Docker Deployment

`plnngpkr` ships with three Docker Compose configurations tailored for different workflows:

### 1. Local Development with Hot-Reload (`docker-compose.dev.yml`)
Mounts your local source tree for live reloading and spins up a local PostgreSQL 16 container with default credentials:

```bash
docker compose -f docker-compose.dev.yml up --build
```

Database migrations run automatically when the server starts.

### 2. Local Production Build (`docker-compose.yml`)
Builds the hardened multi-stage production `Dockerfile` locally alongside PostgreSQL 16:

```bash
cp .env.example .env
# Edit .env with your POSTGRES_PASSWORD and NEXT_PUBLIC_APP_URL
docker compose up -d --build
```

### 3. Pre-Built Container Registry Deployment (`docker-compose.prod.yml`)
Pulls the official pre-built image (`ghcr.io/bferg314/plnngpkr:latest`) for fast server deployment:

```bash
cp .env.example .env
docker compose -f docker-compose.prod.yml up -d
```

---

## ⚙️ Configuration

Copy `.env.example` to `.env` to customize your environment:

| Variable | Required | Default | Description |
| :--- | :---: | :---: | :--- |
| `PORT` | No | `3000` | HTTP & WebSocket server port |
| `HOSTNAME` | No | `0.0.0.0` | Server bind address |
| `NODE_ENV` | No | `development` | Environment mode (`development` or `production`) |
| `NEXT_PUBLIC_APP_URL` | No | `http://localhost:3000` | Public URL used by clients |
| `DATABASE_URL` | No* | — | PostgreSQL connection URI (`postgresql://user:pass@host:5432/db`). *If omitted, runs in-memory.* |
| `ROOM_RETENTION_DAYS` | No | `30` | Days a room stays in PostgreSQL after its last activity before it is deleted with its stories and votes. `0` keeps rooms forever |
| `TRUST_PROXY` | No | `true` | Take the client IP for rate limits from the last `X-Forwarded-For` entry. Set to `false` when nothing in front of the app sets that header |
| `POSTGRES_USER` | Docker | `plnngpkr` | PostgreSQL username for Docker Compose |
| `POSTGRES_PASSWORD` | Docker | — | PostgreSQL password for Docker Compose |
| `POSTGRES_DB` | Docker | `plnngpkr` | PostgreSQL database name for Docker Compose |

---

## 🌐 Reverse Proxy Setup

When hosting behind a reverse proxy, ensure **WebSocket (`Upgrade`)** headers are forwarded for `/socket.io`.

<details>
<summary><strong>Nginx Configuration</strong></summary>

```nginx
location / {
    proxy_pass http://localhost:3000;
    proxy_http_version 1.1;
    proxy_set_header Upgrade $http_upgrade;
    proxy_set_header Connection "upgrade";
    proxy_set_header Host $host;
    proxy_set_header X-Real-IP $remote_addr;
    proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
    proxy_set_header X-Forwarded-Proto $scheme;
    proxy_read_timeout 86400;
}
```
</details>

<details>
<summary><strong>Caddy Configuration</strong></summary>

```caddyfile
poker.yourdomain.com {
    reverse_proxy localhost:3000
}
```
</details>

---

## 🏗️ Architecture

```text
plnngpkr/
├── server/
│   ├── index.ts                # Custom Node HTTP server + Next.js + Socket.IO bootstrap
│   ├── migrate.ts              # Applies drizzle/migrations on start
│   ├── socket.ts               # WebSocket event handlers & moderator authorization
│   ├── rooms.ts                # Room state engine, vote redaction, TTL, DB write-behind & cleanup
│   ├── rateLimit.ts            # Rate limits for socket events and room creation
│   └── __tests__/              # Server & room state unit tests
├── drizzle/migrations/         # Generated SQL migrations, applied on start
├── src/
│   ├── app/
│   │   ├── api/                # REST endpoints (/api/health, /api/rooms, /api/rooms/[id]/export)
│   │   ├── create/             # Session & custom deck configuration UI
│   │   ├── room/[roomId]/      # Main real-time voting room interface
│   │   └── terms/              # Terms of Service page
│   ├── components/
│   │   ├── room/voting/        # 3D flip EstimateCard, VoteCard, and CardDeck components
│   │   ├── ui/                 # Radix UI + Tailwind primitives (shadcn/ui)
│   │   └── settings-dialog.tsx # Theme & live Moderator room settings modal
│   ├── hooks/
│   │   └── useSocket.ts        # Typed Socket.IO client hook & reconnection manager
│   ├── lib/
│   │   ├── constants/decks.ts  # Preset decks & default room settings
│   │   ├── db/                 # Drizzle ORM schema (rooms, stories, vote_history)
│   │   └── utils/statistics.ts # Average, median, mode, consensus & spread calculators
│   └── stores/
│       ├── roomStore.ts        # Zustand store & selectors for room state
│       └── settingsStore.ts    # Persistent client theme preferences
└── Dockerfile                  # Hardened multi-stage Node 24 Alpine build
```

---

## 🛠️ Development Scripts

```bash
npm run dev          # Start development server (Next.js + Socket.IO; runs pending migrations)
npm run build        # Build Next.js application for production
npm run start        # Start production server (cross-platform; runs pending migrations)
npm run lint         # Run ESLint static analysis
npm test             # Run unit test suite (statistics & room state engine)
npm run db:generate  # Generate Drizzle SQL migrations in drizzle/migrations/ (normal schema workflow)
npm run db:push      # Dev-only: push schema directly to a throwaway DB without recording migrations
npm run db:studio    # Open Drizzle Studio database GUI
```

> **Note:** Normal schema changes should edit `src/lib/db/schema.ts`, run `npm run db:generate`, and let the server apply `drizzle/migrations/` automatically on start (`server/migrate.ts`). Do not run `npm run db:push` against a database that will start the server, because `db:push` creates tables without recording them in `drizzle.__drizzle_migrations`, causing `0000_init.sql` to fail with `relation "rooms" already exists` on the next start.

### Upgrading a database created with `db:push`

If an existing database (such as a `v1.1.0` install or dev container initialized with `npm run db:push`) already has the `rooms`, `stories`, and `vote_history` tables but no Drizzle migration journal, the server will exit on startup when `0000_init.sql` tries to create `rooms`.

To recover while **keeping existing data**, baseline the Drizzle migration journal so `0000_init` (`when: 1792976461926`, SHA-256 of `drizzle/migrations/0000_init.sql`) is marked applied:

```sql
CREATE SCHEMA IF NOT EXISTS "drizzle";

CREATE TABLE IF NOT EXISTS "drizzle"."__drizzle_migrations" (
  id SERIAL PRIMARY KEY,
  hash text NOT NULL,
  created_at bigint
);

INSERT INTO "drizzle"."__drizzle_migrations" ("hash", "created_at")
SELECT '69a76498c84f18bc68184522fc2bb164cd28bb9e01013a64a4613a3c236d7518', 1792976461926
WHERE NOT EXISTS (
  SELECT 1 FROM "drizzle"."__drizzle_migrations" WHERE "created_at" >= 1792976461926
);
```

With `psql` (or `docker exec -i plnngpkr-postgres-dev psql -U plnngpkr -d plnngpkr` for the dev Compose stack):

```bash
psql "$DATABASE_URL" <<'SQL'
CREATE SCHEMA IF NOT EXISTS "drizzle";
CREATE TABLE IF NOT EXISTS "drizzle"."__drizzle_migrations" (
  id SERIAL PRIMARY KEY,
  hash text NOT NULL,
  created_at bigint
);
INSERT INTO "drizzle"."__drizzle_migrations" ("hash", "created_at")
SELECT '69a76498c84f18bc68184522fc2bb164cd28bb9e01013a64a4613a3c236d7518', 1792976461926
WHERE NOT EXISTS (
  SELECT 1 FROM "drizzle"."__drizzle_migrations" WHERE "created_at" >= 1792976461926
);
SQL
```

Alternatively, for a **throwaway local database** where data is not needed, drop the existing tables (or recreate the database) and let the server apply `drizzle/migrations/` cleanly on next start:

```bash
psql "$DATABASE_URL" -c 'DROP TABLE IF EXISTS "vote_history", "stories", "rooms" CASCADE; DROP SCHEMA IF EXISTS "drizzle" CASCADE;'
```

---

## 📄 License

Distributed under the **[GNU Affero General Public License v3.0 or later (AGPL-3.0-or-later)](./LICENSE)**.
