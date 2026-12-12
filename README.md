<div align="center">

# NEXUS

### The engineering control plane that keeps context in one place

**Build. Ship. Observe. Improve.**

NEXUS brings your service catalog, deployments, observability, incidents, feature flags and an evidence-grounded AI assistant onto a single service identity — so your team stops stitching tools together during the moments that matter most.

[![Next.js](https://img.shields.io/badge/Next.js-16-000000?logo=nextdotjs&logoColor=white)](https://nextjs.org/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5-3178c6?logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Prisma](https://img.shields.io/badge/Prisma-6-2D3748?logo=prisma&logoColor=white)](https://www.prisma.io/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-4-06B6D4?logo=tailwindcss&logoColor=white)](https://tailwindcss.com/)
[![License](https://img.shields.io/badge/License-MIT-22c55e)](LICENSE)
[![GitHub](https://img.shields.io/badge/GitHub-MTavakolikia%2Fnexus--app-181717?logo=github&logoColor=white)](https://github.com/MTavakolikia/nexus-app)

[Quick start](#quick-start) · [What's inside](#whats-inside) · [Architecture](#architecture) · [API](#api-reference) · [Troubleshooting](#troubleshooting)

</div>

---

## Table of contents

- [Why NEXUS](#why-nexus)
- [Quick start](#quick-start)
- [What's inside](#whats-inside)
- [The golden demo](#the-golden-demo)
- [Architecture](#architecture)
- [Tech stack](#tech-stack)
- [Configuration](#configuration)
- [Accounts, roles and security](#accounts-roles-and-security)
- [Database and seed data](#database-and-seed-data)
- [Routes](#routes)
- [API reference](#api-reference)
- [State management](#state-management)
- [Project structure](#project-structure)
- [Scripts](#scripts)
- [Testing and quality](#testing-and-quality)
- [Deployment](#deployment)
- [Troubleshooting](#troubleshooting)
- [Contributing](#contributing)
- [License](#license)

---

## Why NEXUS

Most engineering organisations already have the data they need. What they lack is **correlation**. A deploy lives in CI, a latency spike lives in APM, an incident lives in a pager tool, and the explanation lives in a document that nobody can find at 2 a.m.

NEXUS treats the **service** as the unit of context. Delivery, runtime, reliability, security and knowledge all attach to the same identity. Humans get one coherent workspace; the AI assistant gets grounded evidence; leadership gets numbers that reflect reality instead of dashboard theatre.

| If you are… | NEXUS gives you… |
|---|---|
| **An on-call engineer** | One click from a latency spike to the deploy, trace, log line and incident timeline behind it |
| **A platform engineer** | A live service catalog, deployment gates and a dependency graph you can actually navigate |
| **A product or engineering manager** | DORA metrics, rollout control and release health without chasing five dashboards |
| **A security engineer** | Server-enforced RBAC, an audit trail and a clear view of vulnerabilities and security events |
| **A new teammate** | A seeded, realistic workspace that explains how the whole system fits together |

> [!TIP]
> The fastest way to understand NEXUS is to run it locally and open the seeded demo. It ships with a complete incident story — deploy, regression, rollback, postmortem — so every screen has something meaningful to show.

---

## Quick start

### Prerequisites

- **Node.js 22+** (built and tested with 22)
- **npm 10+** (or pnpm 9+)
- **SQLite** for the default development setup — no server required
- **PostgreSQL 16+** only if you want the production-shaped database
- **An OpenAI-compatible API key** only if you want live AI replies; without one the assistant falls back to a deterministic provider

### 1. Clone and install

```bash
git clone https://github.com/MTavakolikia/nexus-app.git
cd nexus-app
npm install
```

### 2. Create your environment file

Create `.env` in the project root. This is enough to get going:

```bash
# Local SQLite database
DATABASE_URL="file:./dev.db"

# Canonical origin used by metadata, sitemap and robots
NEXT_PUBLIC_SITE_URL="http://localhost:3100"

# Optional — live AI assistant (any OpenAI-compatible endpoint)
# AI_API_KEY="your-api-key-here"
# AI_BASE_URL="https://api.openai.com/v1"
# AI_MODEL="gpt-4o-mini"
```

> [!NOTE]
> On Windows you can use an absolute path if you prefer, for example
> `DATABASE_URL="file:D:/Projects/nexus-app/db/custom.db"`.

### 3. Prepare the database

```bash
npm run db:push        # create the schema
npm run db:generate    # generate the Prisma client
npm run db:seed        # load the golden demo dataset
npm run db:seed-roles  # add the USER and SUPER_ADMIN demo accounts
```

`db:seed-roles` is safe to re-run. It only adds the two accounts that make every access level easy to test.

### 4. Start the app

```bash
npm run dev
```

Open **[http://localhost:3100](http://localhost:3100)**. Development output is written to `dev.log` as well as your terminal.

### 5. Sign in

The seeded accounts share the password **`nexus-demo`**. Start with:

```text
mohammad@acme.dev    /    nexus-demo
```

That is the Team Lead account — enough permissions to explore everything without tripping over read-only guards. In development the login screen also lists **one-click accounts for every role**, so you can compare access levels in seconds.

> [!IMPORTANT]
> Change `DEMO_PASSWORD` before exposing a deployment to anyone else. After changing it, run `npm run db:backfill-auth` so the seeded users pick up the new hash.

---

## What's inside

Nine product modules, one shared identity. Here is the short version:

| Module | What it does | Where |
|---|---|---|
| **Overview** | Engineering health, KPIs, trends and the next thing worth looking at | `/dashboard` |
| **Service catalog** | Ownership, tier, repo health and the current state of every service | `/dashboard/services` |
| **Deployments** | Nine-stage pipelines, live SSE progress, bundle diffs and one-click rollback | `/dashboard/deployments` |
| **Observability** | Metrics, structured logs and distributed traces in one view | `/dashboard/observability` |
| **Performance** | Core Web Vitals, regressions and release-level attribution | `/dashboard/performance` |
| **Incidents** | Severity routing, a shared timeline and AI-drafted postmortems | `/dashboard/incidents` |
| **Feature flags** | Percentage rollouts, targeting rules and a full audit trail | `/dashboard/flags` |
| **Architecture** | An interactive dependency graph you can drill into | `/dashboard/architecture` |
| **AI assistant** | A copilot that cites the services, deploys and incidents it inspected | `/dashboard/assistant` |

There are also two supporting surfaces: **Security** (`/dashboard/security`) for vulnerabilities and events, and **Productivity** (`/dashboard/productivity`) for DORA-style delivery metrics. The **Design System** route (`/dashboard/design-system`) is a living reference for the UI primitives.

```mermaid
flowchart LR
    subgraph Identity["Shared identity"]
        S["Service<br/>checkout-web"]
    end

    subgraph Ship["Ship"]
        D["Deployments<br/>pipelines + rollback"]
        F["Feature flags<br/>rollouts + audit"]
    end

    subgraph Run["Run"]
        O["Observability<br/>metrics · logs · traces"]
        P["Performance<br/>Web Vitals"]
        I["Incidents<br/>timeline + postmortem"]
    end

    subgraph Know["Know"]
        A["Architecture<br/>dependency graph"]
        K["Knowledge<br/>ADRs · runbooks"]
        AI["AI assistant<br/>grounded answers"]
    end

    D --> S
    F --> S
    O --> S
    P --> S
    I --> S
    A --> S
    K --> S
    AI --> S
    AI -. cites .-> D
    AI -. cites .-> I
    AI -. cites .-> O

    classDef hub fill:#3b82f6,color:#fff
    classDef ship fill:#10b981,color:#fff
    classDef run fill:#f59e0b,color:#000
    classDef know fill:#8b5cf6,color:#fff
    class S hub
    class D,F ship
    class O,P,I run
    class A,K,AI know
```

### Delivery and reliability

- **Nine-stage pipelines** — Install → Lint → Typecheck → Unit Tests → Integration Tests → E2E Tests → Security Scan → Build → Deploy.
- **Live progress** — the pipeline streams stage transitions over Server-Sent Events, so you watch the deploy instead of refreshing it.
- **Safe rollbacks** — roll back to a known-good release with the previous version, bundle size and linked incident already in context.
- **Release attribution** — every performance regression points back to the release that introduced it.

### Observability and performance

- **Metrics** — requests, error rate, p95 latency and availability over seven-day windows.
- **Logs** — structured search with level and service filters.
- **Traces** — span-level detail with bottleneck detection.
- **Web Vitals** — LCP, INP and CLS budgets with regression history, not just a single snapshot.

### Governance and security

- **Server-enforced RBAC** — eight roles mapped to granular permissions; the UI only mirrors what the server already decided.
- **Audit trail** — auth, deployment, flag, incident and role changes are recorded with actor, target and timestamp.
- **Account security** — scrypt password hashing, hashed session tokens, single-use verification and reset links, and per-device session revocation.
- **Vulnerability view** — severity, affected service and remediation context in one place.

### The AI assistant

The assistant is deliberately boring about trust: it can only use the tools it is given, every tool input is validated with Zod, and the answer carries the evidence it used.

| Tool | What it can read |
|---|---|
| `getService` | Service details by slug |
| `listDeployments` | Deployments with filters |
| `getMetrics` | Metrics for a service |
| `getIncidents` | Incidents by severity and status |
| `getPerformanceData` | Web Vitals and regression data |
| `searchKnowledge` | ADRs, runbooks and postmortems (RAG) |
| `getArchitecture` | The service dependency graph |

The assistant supports any OpenAI-compatible chat endpoint through `AI_API_KEY`, `AI_BASE_URL` and `AI_MODEL`. Without a key it uses a deterministic local provider, so the UI stays fully explorable and the demo never depends on an external service.

---

## The golden demo

The seed is not random noise. It tells one coherent story, deterministically, so every demo and screenshot matches.

> **The story:** `checkout-web` ships `v3.18.2` with `analytics-client@4.1.0` (+183 KB). LCP regresses, checkout latency climbs, and **INC-1042** is declared. The team rolls back to `v3.18.1`, metrics recover, and an AI-drafted postmortem is published with follow-up actions.

```mermaid
flowchart TD
    A["SLO alert fires<br/>p95 latency exceeded"] --> B["INC-1042 declared<br/>SEV-2"]
    B --> C["Deployment linked<br/>DPL-1042 checkout-web v3.18.2"]
    C --> D["Regressions found<br/>LCP +241ms · bundle +183KB"]
    D --> E["Logs and traces inspected<br/>analytics-client sync flush"]
    E --> F["Root cause identified<br/>analytics-client@4.1.0"]
    F --> G["Rollback to v3.18.1<br/>DPL-1043"]
    G --> H["Metrics recover<br/>p95 148ms · errors 0.14%"]
    H --> I["Postmortem drafted and published"]
    I --> J["Audit trail updated"]

    style A fill:#fbbf24,color:#000
    style B fill:#f97316,color:#fff
    style F fill:#ef4444,color:#fff
    style H fill:#22c55e,color:#000
    style I fill:#3b82f6,color:#fff
    style J fill:#8b5cf6,color:#fff
```

What the seed includes:

- **Acme Engineering** with **8 users** across **7 teams**
- **13 services** with repositories, environments and health status
- **30 days** of deployment history with pipeline stages
- **Hourly metrics** for requests, error rate, p95 latency and availability
- **Incident-correlated** logs and traces
- **4 incidents**, led by the flagship **INC-1042** with a full timeline and postmortem
- **5 feature flags** with audit trails and regional/team rollout rules
- **19 architecture nodes** and **25 edges**
- A **knowledge base** of ADRs, runbooks, postmortems and guidelines

Everything is generated with a deterministic PRNG, so re-seeding produces the same world.

---

## Architecture

### System flow

```mermaid
flowchart LR
    subgraph Browser["Browser"]
        UI["React UI<br/>App Router + client islands"]
        Query["TanStack Query<br/>server-state cache"]
        Store["Zustand<br/>UI state"]
    end

    subgraph Server["Next.js 16 server"]
        Proxy["proxy.ts<br/>fast cookie guard"]
        Gate["(dashboard) layout<br/>authoritative session gate"]
        RSC["Server Components"]
        API["Route handlers<br/>/api/*"]
        Auth["Auth<br/>sessions + RBAC"]
        AI["AI provider<br/>OpenAI-compatible + fallback"]
        Queries["src/server<br/>queries + deploy engine"]
    end

    subgraph Data["Data"]
        Prisma["Prisma 6"]
        SQLite["SQLite<br/>development"]
        Postgres["PostgreSQL + pgvector<br/>production"]
    end

    LLM["AI endpoint<br/>(optional)"]

    UI --> Query
    UI --> Store
    UI --> Proxy
    Proxy --> Gate --> RSC
    Query --> API
    RSC --> API
    API --> Auth
    API --> AI
    AI --> LLM
    API --> Queries
    Queries --> Prisma
    Prisma --> SQLite
    Prisma --> Postgres

    classDef client fill:#3b82f6,color:#fff
    classDef server fill:#10b981,color:#fff
    classDef data fill:#f59e0b,color:#000
    classDef external fill:#ef4444,color:#fff

    class UI,Query,Store client
    class Proxy,Gate,RSC,API,Auth,AI,Queries server
    class Prisma,SQLite,Postgres data
    class LLM external
```

### Anatomy of a request

```mermaid
sequenceDiagram
    participant U as User
    participant Q as TanStack Query
    participant A as API route
    participant S as Server logic
    participant D as Database

    U->>Q: Open the service catalog
    Q->>A: GET /api/services
    A->>A: requireSession() + assertCan()
    A->>S: listServices(filters)
    S->>D: Prisma query
    D-->>S: rows
    S-->>A: typed DTOs
    A-->>Q: JSON
    Q-->>U: Cached, renderable data
```

Two rules make this predictable:

1. **The proxy is fast, not authoritative.** `src/proxy.ts` redirects obvious unauthenticated requests and rejects unauthenticated `/api/*` calls. The `(dashboard)` layout then validates the session against the database on every request.
2. **Authorization happens before data access.** `requireSession()` establishes who is asking; `assertCan()` and `hasPermission()` decide what they may do. The client never gets to be the source of truth.

### Design principles

- **Server Components by default** — data fetching happens on the server; JavaScript is shipped only where interaction demands it.
- **Client islands for interactivity** — charts, sortable tables, the command palette and dialogs are the exceptions, not the rule.
- **TanStack Query owns server state** — every API response flows through a predictable cache with explicit invalidation.
- **Zustand owns UI state only** — sidebar, density, command palette and the navigation mirror.
- **Zod is the boundary** — the same schemas validate route handlers and AI tool inputs.
- **SSE for live pipelines** — one HTTP stream is enough for deployment progress; no WebSocket infrastructure required.
- **Motion with manners** — the UI uses local Magic UI primitives, and every animation respects `prefers-reduced-motion`.

---

## Tech stack

### Core

| Layer | Choice |
|---|---|
| Framework | Next.js 16 — App Router, Turbopack, `proxy.ts` request guard |
| Runtime | Node.js 22 |
| Language | TypeScript 5 |
| Styling | Tailwind CSS 4 with semantic design tokens |
| Motion | framer-motion + local Magic UI primitives in `src/components/ui/magicui` |
| Fonts | Geist and Geist Mono |

### Data and state

| Concern | Tool |
|---|---|
| ORM | Prisma 6 |
| Database | SQLite for development, PostgreSQL + pgvector for production |
| Server state | TanStack Query 5 |
| UI state | Zustand 5 |
| Validation | Zod 4 |

### UI and UX

| Concern | Tool |
|---|---|
| Components | shadcn/ui (Radix UI) |
| Icons | lucide-react |
| Charts | recharts |
| Dependency graph | @xyflow/react |
| Forms | react-hook-form + @hookform/resolvers |
| Notifications | sonner |
| Drag and drop | @dnd-kit |
| Markdown | react-markdown + react-syntax-highlighter |

### AI and tooling

| Concern | Tool |
|---|---|
| AI provider | Any OpenAI-compatible chat API, with a deterministic local fallback |
| Markdown editor | @mdxeditor/editor |
| Utilities | uuid, date-fns |

---

## Configuration

NEXUS reads configuration from `.env` in the project root.

| Variable | Required | Default | What it does |
|---|---|---|---|
| `DATABASE_URL` | **Yes** | — | Database connection string |
| `NEXT_PUBLIC_SITE_URL` | No | `http://localhost:3100` | Canonical origin used by metadata, sitemap and robots |
| `AI_API_KEY` | No | — | Enables live AI replies through an OpenAI-compatible endpoint |
| `AI_BASE_URL` | No | `https://api.openai.com/v1` | Base URL of the chat completions endpoint |
| `AI_MODEL` | No | `gpt-4o-mini` | Model name sent to the endpoint |
| `NEXUS_AI_PROVIDER` | No | auto | Set to `mock` to always use the deterministic provider |
| `AUTH_EXPOSE_LINKS` | No | — | Set to `true` to return verification/reset links outside development |
| `DEMO_LOGIN_ENABLED` | No | on in development | Shows the one-click role accounts on the login screen |
| `DEMO_LOGIN_ACCOUNTS` | No | seeded roles | Comma-separated emails to show, in order |
| `DEMO_PASSWORD` | No | `nexus-demo` | Shared password for seeded demo accounts |
| `NODE_ENV` | No | `development` | Standard Node environment |

> [!WARNING]
> `AUTH_EXPOSE_LINKS=true` returns one-time verification and password-reset links in API responses. It is a development convenience. Do not enable it on a public deployment.

### Controlling the demo login panel

```bash
# Show the panel (default outside production)
DEMO_LOGIN_ENABLED="true"

# Pick exactly which accounts appear, and in what order
DEMO_LOGIN_ACCOUNTS="viewer@acme.dev,mohammad@acme.dev,root@acme.dev"

# Shared password for every seeded account
DEMO_PASSWORD="nexus-demo"
```

If you change `DEMO_PASSWORD`, run `npm run db:backfill-auth` afterwards so existing demo users get the new hash.

---

## Accounts, roles and security

### How authentication actually works

- **Passwords** are hashed with async `scrypt` and a per-user salt (`src/lib/password.ts`). Plaintext never touches the database, and the cost is raised with transparent re-hashing.
- **Sessions** are opaque random tokens stored in `AuthSession`. Only the SHA-256 hash is persisted, so a database leak does not hand over usable cookies. Absolute and idle expiry are enforced server-side.
- **Cookies** are `HttpOnly`, `SameSite=Lax`, `Secure` in production and use the `__Host-` prefix in production.
- **Authorization** is enforced server-side. `authGate(permission)` guards product APIs; every request re-checks the session, permission and resource ownership. The UI only reflects those decisions.
- **Rate limiting** is centralized and Redis-backed in production, with per-IP, per-account and per-user policies plus `429`/`Retry-After` metadata. See [docs/security/RATE_LIMITING.md](docs/security/RATE_LIMITING.md).
- **Browser hardening** is applied by `src/proxy.ts`: nonce-based CSP, HSTS, `nosniff`, frame denial, restrictive permissions policy and correlation IDs.
- **Account lifecycle** covers signup, email verification, login, logout, forgot/reset password, password change, profile updates and per-device session revocation on `/dashboard/settings`.

The full control set, threat model and residual risk are documented in [SECURITY.md](SECURITY.md) and [SECURITY_AUDIT.md](SECURITY_AUDIT.md).

```mermaid
flowchart TD
    R["Incoming request"] --> P{"proxy.ts<br/>session cookie present?"}
    P -- "no" --> L["Redirect to /login"]
    P -- "yes" --> G["(dashboard) layout<br/>getSession() against DB"]
    G -- "invalid or expired" --> L
    G -- "valid" --> S["requireSession()"]
    S --> C{"assertCan(permission)?"}
    C -- "no" --> F["403 Forbidden"]
    C -- "yes" --> Q["Query data and render"]
    Q --> A["Audit log when the action mutates state"]
```

### The eight roles

| Role | Account | Typical access |
|---|---|---|
| `USER` | `viewer@acme.dev` | Read-only across the product |
| `DEVELOPER` | `priya@acme.dev` | Read, plus create deployments and flags |
| `ENGINEER` | `jonas@acme.dev` | Resolve incidents and edit flags |
| `TEAM_LEAD` | `mohammad@acme.dev` | Service writes and audit access |
| `ADMIN` | `alex@acme.dev` | User management |
| `PLATFORM_ADMIN` | `sarah@acme.dev` | Full platform and security |
| `SECURITY_ADMIN` | `emma@acme.dev` | Security management |
| `SUPER_ADMIN` | `root@acme.dev` | Everything |

All seeded accounts use the same `DEMO_PASSWORD` (default `nexus-demo`). `viewer@acme.dev` and `root@acme.dev` are created by `npm run db:seed-roles`; the rest come from the main seed.

> [!TIP]
> Open two browser profiles — one as `viewer@acme.dev` and one as `root@acme.dev` — to see the same screens with different affordances. The server, not the UI, is doing the enforcement.

### Where the pieces live

| Concern | File |
|---|---|
| Sessions | `src/lib/session.ts` |
| Password hashing | `src/lib/password.ts` |
| API auth helpers | `src/lib/api-auth.ts` |
| Role → permission matrix | `src/lib/rbac.ts` |
| Auth request validation | `src/lib/auth-schemas.ts` |
| Rate limiting | `src/lib/security/rate-limit.ts` |
| Client IP resolution | `src/lib/security/ip.ts` |
| Security logging | `src/lib/security/log.ts` |
| CSP and headers | `src/lib/security/headers.ts` |
| Body limits and errors | `src/lib/security/http.ts` |
| Email delivery | `src/lib/mailer.ts` |
| Demo account parsing | `src/lib/demo-accounts.ts` |
| Fast request guard | `src/proxy.ts` |
| Authoritative dashboard gate | `src/app/(dashboard)/layout.tsx` |

---

## Database and seed data

The Prisma schema (`prisma/schema.prisma`) defines **32 models** across these domains:

| Domain | Models |
|---|---|
| Identity | Organization, Team, User, Membership |
| Authentication | AuthSession, AuthToken |
| Catalog | Repository, Service, Environment |
| Delivery | Deployment, PipelineStage |
| Observability | Metric, LogEntry, TraceSpan, PerformanceSnapshot |
| Incidents | Incident, IncidentTimeline, Postmortem |
| Feature flags | FeatureFlag, FeatureFlagAudit |
| Architecture | ArchitectureNode, ArchitectureEdge |
| Knowledge | Document, KnowledgeChunk |
| Governance | AuditLog, Notification, SecurityEvent, Vulnerability |
| Inbound | ContactMessage |
| AI | AIConversation, AIMessage |
| Analytics | DailyStat |

### Useful database commands

```bash
npm run db:push        # sync the schema without a migration
npm run db:generate    # regenerate the Prisma client
npm run db:migrate     # create and apply a development migration
npm run db:reset       # reset the database and re-run migrations
npm run db:seed        # reload the golden demo dataset
npm run db:seed-roles  # add the USER and SUPER_ADMIN demo accounts
npm run db:backfill-auth # add password hashes for users created before auth existed
```

> [!CAUTION]
> `db:push` runs with `--accept-data-loss`. It is perfect for a local demo database and a bad idea against anything you care about. Use migrations for shared or production environments.

---

## Routes

NEXUS is URL-first. The public site owns the root, authentication lives beside it, and the product lives under `/dashboard`.

### Public marketing site

| Route | Purpose |
|---|---|
| `/` | Home — product story, modules, outcomes and FAQ |
| `/features` | The full feature tour |
| `/pricing` | Plans and a capability comparison |
| `/about` | Mission, values and team |
| `/contact` | Contact form and response channels |
| `/security` | Trust center and implemented controls |
| `/changelog` | Release notes |
| `/legal/privacy` | Privacy policy |
| `/legal/terms` | Terms of service |

### Authentication

| Route | Purpose |
|---|---|
| `/login` | Sign in, including one-click demo roles |
| `/signup` | Create an account |
| `/forgot-password` | Request a reset link |
| `/reset-password` | Consume a reset token |
| `/verify-email` | Consume a verification token |

### Product

| Route | Purpose |
|---|---|
| `/dashboard` | Overview and engineering health |
| `/dashboard/services` | Service catalog |
| `/dashboard/services/[slug]` | Service detail |
| `/dashboard/deployments` | Deployment center |
| `/dashboard/deployments/[ref]` | Pipeline and rollback |
| `/dashboard/observability` | Metrics, logs and traces |
| `/dashboard/performance` | Web Vitals and regressions |
| `/dashboard/incidents` | Incident list |
| `/dashboard/incidents/[ref]` | Timeline and postmortem |
| `/dashboard/flags` | Feature flags and rollouts |
| `/dashboard/architecture` | Dependency graph |
| `/dashboard/assistant` | AI copilot |
| `/dashboard/security` | Vulnerabilities and events |
| `/dashboard/productivity` | DORA metrics |
| `/dashboard/design-system` | UI primitives reference |
| `/dashboard/settings` | Profile, password and sessions |
| `/dashboard/about/recruiter` | Guided project tour |
| `/dashboard/about/case-study` | Technical case study |
| `/dashboard/about/technical` | Architecture Q&A |
| `/dashboard/about/adr` | Architectural decision records |

---

## API reference

All API routes return JSON. Errors use `{ "error": "message" }` with an appropriate status code. Product endpoints require a valid session cookie and return `401` otherwise; authorization failures return `403`.

### Health and bootstrap

| Method | Endpoint | Purpose |
|---|---|---|
| `GET` | `/api` | Public liveness probe |
| `GET` | `/api/bootstrap` | Dashboard bootstrap payload (KPIs, trends, recent data) |

### Authentication

| Method | Endpoint | Purpose |
|---|---|---|
| `POST` | `/api/auth/signup` | Create an account, sign in and send verification |
| `POST` | `/api/auth/login` | Sign in and set the session cookie |
| `POST` | `/api/auth/logout` | Revoke the current session |
| `GET` | `/api/auth/session` | Current user, role, permissions and verification state |
| `POST` | `/api/auth/forgot-password` | Request a single-use reset link |
| `POST` | `/api/auth/reset-password` | Set a new password and revoke all sessions |
| `POST` | `/api/auth/verify-email` | Consume an email verification token |
| `POST` | `/api/auth/resend-verification` | Resend the verification email |
| `GET` | `/api/auth/sessions` | List active sessions |
| `DELETE` | `/api/auth/sessions` | Revoke a session by id |
| `POST` | `/api/auth/change-password` | Change password with the current password |
| `PATCH` | `/api/auth/profile` | Update name, title and profile fields |
| `POST` | `/api/contact` | Public contact form |

### Service catalog

| Method | Endpoint | Purpose |
|---|---|---|
| `GET` | `/api/services` | List services; filter by team, status or tier |
| `GET` | `/api/services/[slug]` | Service detail with health metrics |

### Deployments

| Method | Endpoint | Purpose |
|---|---|---|
| `GET` | `/api/deployments` | List deployments; filter and paginate |
| `GET` | `/api/deployments/[ref]` | Deployment detail with pipeline stages |
| `POST` | `/api/deployments` | Create a deployment |
| `POST` | `/api/deployments/[ref]/rollback` | Roll back to the previous good release |
| `GET` | `/api/deployments/[ref]/stream` | SSE stream of live pipeline progress |

### Incidents

| Method | Endpoint | Purpose |
|---|---|---|
| `GET` | `/api/incidents` | List incidents; filter by severity or status |
| `GET` | `/api/incidents/[ref]` | Incident detail with timeline |
| `POST` | `/api/incidents` | Create an incident |
| `PATCH` | `/api/incidents/[ref]` | Update status or resolution |
| `POST` | `/api/incidents/[ref]/postmortem` | Generate an AI postmortem |

### Observability and performance

| Method | Endpoint | Purpose |
|---|---|---|
| `GET` | `/api/observability` | Combined observability dashboard |
| `GET` | `/api/logs` | Structured log search |
| `GET` | `/api/traces` | Traces with span detail |
| `GET` | `/api/performance` | Web Vitals and regressions |

### Security and governance

| Method | Endpoint | Purpose |
|---|---|---|
| `GET` | `/api/security` | Vulnerabilities and security events |
| `GET` | `/api/audit` | Organisation audit trail |
| `GET` | `/api/productivity` | DORA metrics and trends |

### Platform and AI

| Method | Endpoint | Purpose |
|---|---|---|
| `GET` | `/api/flags` | Feature flags with targeting rules |
| `PATCH` | `/api/flags` | Update a flag with a reason |
| `GET` | `/api/architecture` | Service dependency graph |
| `GET` | `/api/knowledge` | RAG search over the knowledge base |
| `GET` | `/api/docs` | Documentation retrieval |
| `POST` | `/api/ai/chat` | Chat with the AI engineering copilot |

---

## State management

There are two kinds of state, and they live in two different places on purpose.

### Server state — TanStack Query

Every API response goes through React Query:

- **Query keys** follow the resource shape: `['service', slug]`, `['deployments', { status }]`, `['incidents', { severity }]`.
- **Stale time** is 30 seconds for live operational data and 5 minutes for reference data.
- **Cache time** is 5 minutes after the last component unmounts.
- **Refetch on focus** is enabled for production-shaped data.

### UI state — Zustand

`src/stores/app-store.ts` holds only what the server does not care about:

```ts
sidebar: { collapsed, mobileOpen }      // persisted to localStorage
theme: 'light' | 'dark' | 'system'
density: 'compact' | 'normal' | 'comfortable'
view: ViewKey                           // mirrors the URL
params: Record<string, string>          // e.g. { slug: 'checkout-web' }
commandPalette: { open, query }
```

**Route-first navigation:** every view has a real URL (`/dashboard/services`, `/dashboard/incidents/INC-1042`, …). `RouteBridge` keeps the Zustand navigation slice in sync with `usePathname()` and `useSearchParams()`, so deep links, refresh and browser back/forward all behave the way users expect.

---

## Project structure

```text
nexus-app/
├── prisma/
│   ├── schema.prisma          # 32-model data model
│   └── seed.ts                # deterministic golden-demo dataset
├── scripts/
│   ├── smoke-auth.ps1         # end-to-end auth, routing and API smoke test
│   ├── seed-demo-roles.ts     # USER + SUPER_ADMIN demo accounts
│   ├── backfill-auth.ts       # add credentials to pre-auth users
│   ├── copy-standalone.mjs    # copy static assets for standalone builds
│   └── log.mjs                # dev/prod logging wrapper
├── src/
│   ├── app/
│   │   ├── (marketing)/       # Public site: /, /features, /pricing, /about, …
│   │   ├── (auth)/            # /login, /signup, /forgot-password, …
│   │   ├── (dashboard)/       # Authenticated shell; product under /dashboard/*
│   │   ├── api/               # Route handlers
│   │   ├── layout.tsx         # Root layout and global SEO defaults
│   │   ├── sitemap.ts         # Public-route sitemap
│   │   ├── robots.ts          # Crawler rules
│   │   └── not-found.tsx      # Branded 404
│   ├── proxy.ts               # Fast request guard (Next.js 16 proxy convention)
│   ├── components/
│   │   ├── ui/                # shadcn/ui + magicui primitives
│   │   ├── shell/             # Sidebar, topbar, command palette, banners
│   │   ├── auth/              # Login, signup, password and brand panels
│   │   ├── marketing/         # Public header, footer and contact form
│   │   ├── settings/          # Profile, password and session UI
│   │   └── shared/            # Shared presentation kit
│   ├── features/              # 12 product domains
│   │   ├── overview/          # Engineering health
│   │   ├── services/          # Catalog
│   │   ├── deployments/       # Pipelines
│   │   ├── incidents/         # Incident response
│   │   ├── observability/     # Metrics, logs, traces
│   │   ├── performance/       # Web Vitals
│   │   ├── security/          # Vulnerabilities and events
│   │   ├── flags/             # Rollouts
│   │   ├── architecture/      # Dependency graph
│   │   ├── assistant/         # AI copilot
│   │   ├── design-system/     # Component showcase
│   │   └── company/           # Recruiter mode, case study, ADRs
│   ├── lib/
│   │   ├── session.ts         # Server-side sessions
│   │   ├── password.ts        # scrypt hashing
│   │   ├── api-auth.ts        # API session and permission helpers
│   │   ├── rbac.ts            # Role → permission matrix
│   │   ├── rate-limit.ts      # Fixed-window throttling
│   │   ├── mailer.ts          # Verification and reset delivery
│   │   ├── demo-accounts.ts   # Env-driven demo login
│   │   ├── routes.ts          # URL vocabulary
│   │   ├── marketing-content.ts # Public site copy
│   │   └── types.ts           # Shared DTOs and Zod schemas
│   ├── server/
│   │   ├── ai.ts              # AI provider and tools
│   │   ├── queries.ts         # Data access
│   │   └── deploy-engine.ts   # Pipeline simulation
│   ├── providers/             # React providers
│   └── stores/                # Zustand stores
├── public/                    # Static assets
├── tests/                     # Database and runtime build scripts
├── examples/                  # WebSocket integration example
├── Caddyfile                  # Reverse proxy configuration
├── next.config.ts
├── tailwind.config.ts
└── tsconfig.json
```

---

## Scripts

| Command | What it does |
|---|---|
| `npm run dev` | Start the development server on port 3100 |
| `npm run build` | Production build, then copy standalone assets |
| `npm start` | Run the standalone production server |
| `npm run typecheck` | TypeScript check with `tsc --noEmit` |
| `npm run lint` | ESLint across the repository |
| `npm run db:push` | Push the Prisma schema to the database |
| `npm run db:generate` | Generate the Prisma client |
| `npm run db:migrate` | Create and apply a development migration |
| `npm run db:reset` | Reset the database and re-run migrations |
| `npm run db:seed` | Load the golden demo dataset |
| `npm run db:seed-roles` | Add the USER and SUPER_ADMIN demo accounts |
| `npm run db:backfill-auth` | Add password hashes for users created before auth existed |

---

## Testing and quality

### End-to-end smoke test

With the dev server running on port 3100:

```bash
powershell -ExecutionPolicy Bypass -File scripts/smoke-auth.ps1
```

The script walks the public site, checks auth pages, proves stale cookies cannot trap you in a redirect loop, signs in, verifies route protection and API authorization, exercises signup + email verification and the contact form, and cleans up after itself. It currently runs **52 checks**.

### Security unit tests

```bash
npm run test:security
```

Covers trusted-proxy IP parsing, origin/CSRF checks, bounded body parsing, rate-limit accounting, password hashing and CSP construction.

### Database and runtime build tests

```bash
bash tests/database-runtime-build.sh
bash tests/python-runtime-build.sh
bash tests/python-runtime-container.sh
```

These verify database initialisation, preview-database handling and build artefact copying.

### Before you open a pull request

```bash
npm run typecheck
npm run lint
npm run test:security
npm run build
```

If you touched auth, routing or the API surface, run the smoke test too.

---

## Deployment

### Build and run standalone

```bash
npm run build
npm start
```

`npm run build` runs `next build` and then `scripts/copy-standalone.mjs` to copy the static assets and `public/` into `.next/standalone`. `npm start` runs that standalone server with output in `server.log`.

### Docker and Caddy

The included `Caddyfile` reverse-proxies port **81** to the Next.js server on port **3000**, forwards `X-Forwarded-*` headers and supports the WebSocket port transformation used by the example integration.

A production-shaped setup usually looks like this:

1. Set `DATABASE_URL` to PostgreSQL with pgvector enabled.
2. Set `REDIS_URL` — required for shared rate limiting in production.
3. Set `NEXT_PUBLIC_SITE_URL` to the real public origin.
4. Set `AI_API_KEY` (and optionally `AI_BASE_URL` / `AI_MODEL`) if you want live AI replies.
5. Set `DEMO_LOGIN_ENABLED="false"` and `AUTH_EXPOSE_LINKS="false"`.
6. Run migrations with `npm run db:migrate` rather than `db:push`.
7. Serve the standalone build behind Caddy or your platform's proxy, and keep `TRUST_PROXY` aligned with that proxy.

The full topology, proxy examples, Redis/DB hardening and pre-flight checklist are in [SECURITY_DEPLOYMENT.md](SECURITY_DEPLOYMENT.md). Incident runbooks live in [docs/security/INCIDENT_RESPONSE.md](docs/security/INCIDENT_RESPONSE.md).

> [!IMPORTANT]
> Authentication cookies are `Secure` in production, so the site must be served over HTTPS. Terminate TLS at the proxy, not in the Node process.

---

## Troubleshooting

<details>
<summary><strong>The sign-in page keeps redirecting to the dashboard</strong></summary>

The auth pages validate the session server-side and redirect only when it is genuinely valid. If you have an old or corrupt `nexus_session` cookie from a previous database, clear it for the site once. The next sign-in will replace it.
</details>

<details>
<summary><strong>"Invalid email or password" for every demo account</strong></summary>

The seeded hashes no longer match `DEMO_PASSWORD`. Run `npm run db:backfill-auth`, or re-run `npm run db:seed` followed by `npm run db:seed-roles`.
</details>

<details>
<summary><strong>Prisma complains that the client is out of date</strong></summary>

Run `npm run db:generate` after any schema change, then restart the dev server.
</details>

<details>
<summary><strong>Port 3100 is already in use</strong></summary>

Stop the previous dev server, or start on another port with `npx next dev -p 3101` and update `NEXT_PUBLIC_SITE_URL` to match.
</details>

<details>
<summary><strong>The AI assistant answers with canned text</strong></summary>

That is the deterministic fallback. Add `AI_API_KEY` (and optionally `AI_BASE_URL` / `AI_MODEL`) to `.env` and restart to use the live provider.
</details>

<details>
<summary><strong>I changed the schema and the demo data disappeared</strong></summary>

`db:push` can accept data loss, and `db:reset` is destructive by design. Re-run `npm run db:seed` and `npm run db:seed-roles` to restore the demo world.
</details>

<details>
<summary><strong>Where are the verification and reset links?</strong></summary>

In development they are printed to the server log (`dev.log`) and returned by the API. Outside development, set `AUTH_EXPOSE_LINKS=true` only if you understand the risk.
</details>

---

## Contributing

Contributions are welcome. Keep the bar high and the diff honest:

1. **Fork and branch** from `main` with a descriptive name.
2. **Follow Conventional Commits** — `feat(auth): add session revocation`, `fix(ui): stop stale redirects`, `docs: rewrite README`.
3. **Run the checks** before pushing: `npm run typecheck`, `npm run lint`, `npm run build`.
4. **Update the docs** when behaviour, routes or environment variables change.
5. **Open a pull request** with the problem, the approach and the verification you ran.

### Commit format

```text
<type>(<scope>): <subject>

<body>
```

Useful types: `feat`, `fix`, `chore`, `docs`, `refactor`, `perf`, `test`, `build`, `ci`, `style`, `revert`.

### Where to start

- Pick an issue labelled `good first issue`.
- Improve the seeded demo story or add a missing runbook.
- Add a test around an API route you rely on.
- Tighten accessibility or reduced-motion behaviour in a view you use.

---

## License

Released under the [MIT License](LICENSE).

---

<div align="center">

**Built with care using Next.js, Prisma, shadcn/ui, Tailwind CSS and framer-motion.**

If NEXUS helps you see your systems more clearly, a star is appreciated.

</div>
