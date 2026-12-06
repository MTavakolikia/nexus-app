# NEXUS — AI-Native Engineering Control Plane

> **Build. Ship. Observe. Improve.** — A full-featured internal developer platform for modern engineering teams, powered by AI.

[![Release](https://img.shields.io/github/v/release/anomalyco/nexus-app)](https://github.com/anomalyco/nexus-app/releases)
[![License](https://img.shields.io/github/license/anomalyco/nexus-app)](LICENSE)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.0-3178c6?logo=typescript)](https://www.typescriptlang.org/)
[![Next.js](https://img.shields.io/badge/Next.js-16.0-000000?logo=nextdotjs)](https://nextjs.org/)
[![Prisma](https://img.shields.io/badge/Prisma-6.0-2D3749?logo=prisma)](https://www.prisma.io/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind%20CSS-4.0-06B6D4?logo=tailwindcss)](https://tailwindcss.com/)
[![Zustand](https://img.shields.io/badge/Zustand-5.0-764abc?logo=redux)](https://zustand-demo.js.org/)
[![TanStack Query](https://img.shields-IO50-4688?logo=reactquery)](https://tanstack.sh/query/latest)
[![Zod](https://img.shields.io/badge/Zod-4.0-4b78e3?logo=zod)](https://zod.dev/)

---

## Table of Contents

- [Overview](#overview)
- [Features](#features)
- [Architecture](#architecture)
- [Tech Stack](#tech-stack)
- [Getting Started](#getting-started)
- [Development](#development)
- [Database](#database)
- [API Reference](#api-reference)
- [State Management](#state-management)
- [Deployment](#deployment)
- [Testing](#testing)
- [Documentation](#documentation)
- [License](#license)

---

## Overview

NEXUS is a unified **Engineering Control Plane** designed for engineering teams that need to ship, observe, and improve software at scale. It combines service cataloging, deployment orchestration, observability, incident response, feature flagging, and an **AI engineering assistant** into a single cohesive interface.

### Key Scenarios

- **On-call engineer**: Correlate a latency spike across metrics → logs → traces → incident timeline in one click
- **Product manager**: Track DORA metrics, feature flag rollouts, and release health across environments
- **Platform engineer**: Manage the service catalog, enforce deployment gates, and respond to incidents with AI assistance
- **Security engineer**: Audit permissions, review vulnerabilities, and investigate security events

---

## Features

### 🏗️ Service Catalog

Maintain a real-time catalog of all services. Each service entry tracks:

- Health status (healthy / degraded / down)
- Language, framework, tier classification
- Team ownership with contact information
- Linked repository with build status and open PRs

[View the services API](src/app/api/services/route.ts) · [Service types](src/lib/types.ts)

### 🚀 Deployments

Full CI/CD pipeline visualization:

- **8-stage pipelines**: Install → Lint → Typecheck → Unit Tests → Integration Tests → E2E Tests → Security Scan → Build → Deploy
- **SSE streaming** for live pipeline progress updates
- **Bundle size analysis** with delta tracking
- **One-click rollbacks** with automatic version pinning

[Deployment API](src/app/api/deployments/route.ts) · [Deploy engine](src/server/deploy-engine.ts)

### 📊 Observability

Unified observability dashboard:

- **Metrics**: Requests, error rate, p95 latency, availability (7-day trends)
- **Logs**: Structured log search with level and service filtering
- **Traces**: Distributed trace visualization with span detail and bottleneck detection

[Observability API](src/app/api/observability/route.ts)

### ⚠️ Incidents

Incident management with AI assistance:

- **Severity-based routing** (SEV-1 through SEV-4)
- **Interactive timeline** with event, alert, signal, analysis, and recovery markers
- **AI-generated postmortems** with summary, impact, root cause, resolution, lessons learned, and actionable follow-ups

[Incidents API](src/app/api/incidents/route.ts)

### 🏁 Feature Flags

Progressive delivery with full auditability:

- **Percentage rollouts** with regional and team targeting rules
- **Full audit trail** for every flag mutation (who, what, when, why)
- **Optimistic updates** with rollback on failure

[Flags API](src/app/api/flags/route.ts)

### 🧭 Architecture Diagram

Interactive service dependency graph powered by XY Flow:

- Visualizes service nodes, tech stacks, and dependency edges
- Click-to-drill into service details

[Architecture API](src/app/api/architecture/route.ts) · [Architecture view](src/features/architecture/architecture-view.tsx)

### 🤖 AI Engineering Assistant

Z.ai-powered copilot with scoped tool access:

- **getService** — Retrieve service details by slug
- **listDeployments** — Query deployments with filtering
- **getMetrics** — Fetch metrics for a service
- **getIncidents** — Retrieve incidents with severity filtering
- **getPerformanceData** — Get web vitals and performance data
- **searchKnowledge** — RAG search over ADRs, runbooks, and postmortems
- **getArchitecture** — Retrieve the service dependency graph

[AI chat API](src/app/api/ai/chat/route.ts) · [AI provider](src/server/ai.ts)

---

## Architecture

### System Flow

```mermaid
flowchart TB
    subgraph "Client Layer (Next.js 16)"
        Browser["Browser / Client"]
        SW["Service Worker Cache"]
    end

    subgraph "App Shell"
        Layout["Root Layout<br/>(Geist fonts, dark mode)"]
        Page["Page.tsx<br/>AppShell + ViewRouter"]
        Shell["AppShell<br/>Sidebar + Header"]
        Palette["Command Palette<br/>(Cmd/Ctrl + K)"]
    end

    subgraph "State Management"
        Zustand["Zustand Store<br/>UI State Only"]
        TanStack["TanStack Query<br/>Server State Cache"]
    end

    subgraph "Component Layers"
        Features["Feature Views<br/>(12 domains)"]
        UI["shadcn/ui<br/>(48 components)"]
    end

    subgraph "Server Layer"
        API["API Routes<br/>(Route Handlers)"]
        ServerAI["src/server/ai.ts<br/>AI Provider (Z.ai)"]
        ServerQ["src/server/queries.ts<br/>Data Queries"]
        Deploy["src/server/deploy-engine.ts<br/>Pipeline Simulation"]
        Prisma["Prisma Client"]
    end

    subgraph "Data Layer"
        SQLite["SQLite<br/>(dev / demo)"]
        Postgres["PostgreSQL + pgvector<br/>(production)"]
        Seed["Seed Script<br/>(golden-demo dataset)"]
    end

    subgraph "External Services"
        ZAI["Z.ai API<br/>(LLM + Tools)"]
        Caddy["Caddy Reverse Proxy<br/>(port 81)"]
    end

    Browser -->|GET /| Layout
    Layout --> Page
    Page --> Shell
    Shell --> Features
    Features --> UI
    Features -->|fetch| TanStack
    TanStack -->|query| API
    TanStack -->|persist| Zustand
    Zustand -->|subscribe| UI
    Features -->|Cmd+K| Palette

    API --> ServerAI
    API --> ServerQ
    API --> Deploy
    ServerAI -->|tools + Zod| ZAI
    ServerQ --> Prisma
    Deploy -->|SSE streaming| API

    Prisma --> SQLite
    Prisma -->|pgvector| Postgres
    Seed --> SQLite
    Caddy -->|proxy :81 -> :3000| Browser

    classDef client fill:#3b82f6,color:#fff
    classDef server fill:#10b981,color:#fff
    classDef data fill:#f59e0b,color:#fff
    classDef external fill:#ef4444,color:#fff

    class Browser,Layout,Page,Shell,Palette,Zustand,TanStack,Features,UI client
    class API,ServerAI,ServerQ,Deploy,Prisma server
    class SQLite,Postgres,Seed data
    class ZAI,Caddy external
```

### Data Flow

```mermaid
sequenceDiagram
    participant User as User (Browser)
    participant App as App Shell
    participant Q as TanStack Query
    participant API as API Routes
    participant DB as Database
    participant AI as Z.ai API

    User->>App: Navigate to Services view
    App->>Q: query(['services'])
    Q->>API: GET /api/services?team=payments
    API->>DB: SELECT * FROM Service WHERE teamId = ?
    DB-->>API: Service[]
    API-->>Q: { services: [...] }
    Q-->>App: Render services list

    User->>App: Click service → "checkout-api"
    App->>Q: query(['service', 'checkout-api'])
    Q->>API: GET /api/services/checkout-api
    API->>DB: SELECT ... with relations
    DB-->>API: ServiceDetail
    API-->>Q: { service, metrics, deployments }
    Q-->>App: Render ServiceDetailView

    User->>App: Click "Deploy" button
    App->>API: POST /api/deployments
    API->>Deploy: createDeployment(...)
    Deploy-->>API: { ref: "DPL-1050" }
    API-->>App: Redirect to /deployments/DPL-1050

    App->>API: GET /api/deployments/DPL-1050/stream
    API->>Q: Subscribe to SSE
    loop Every stage completion
        Q->>App: { stage: "Build", status: "PASSED" }
        App->>UI: Update pipeline visualization
    end
    Q-->>App: Stream complete

    User->>App: Open AI Assistant
    App->>AI: POST /api/ai/chat
    AI->>AI: Tool selection + execution
    AI->>API: getService("checkout-api") → Zod validated
    AI->>API: getMetrics("checkout-api") → Zod validated
    AI-->>API: Combined context
    API->>AI: Scoped results (no secrets)
    AI-->>App: Answer + toolTrace + sources
```

### Incident Investigation Flow

```mermaid
graph TD
    Alert["SLO Alert Fires<br/>p95 latency exceeded"] --> Incident["Incident Created<br/>INC-1042 SEV-2"]
    Incident --> Timeline["Timeline Populated<br/>by on-call + AI"]
    Incident --> Deploy["Deployment Linked<br/>DPL-1042 checkout-web v3.18.2"]
    Deploy --> Perf["Perf Regressions<br/>LCP +241ms, Bundle +183KB"]
    Deploy --> Logs["Logs Analyzed<br/>Sync beacon flush error"]
    Deploy --> Traces["Traces Inspected<br/>tr_9f2a bottleneck"]
    Logs --> RCA["Root Cause Found<br/>analytics-client@4.1.0 sync flush"]
    Traces --> RCA
    Perf --> RCA
    RCA --> Action["Rollback Initiated<br/>DPL-1043 to v3.18.1"]
    Action --> Recovery["Metrics Recovered<br/>p95 148ms, err 0.14%"]
    Recovery --> Resolved["Incident Resolved<br/>Postmortem drafted by AI"]
    Resolved --> Postmortem["Postmortem Published<br/>Actions assigned"]
    Postmortem --> Audit["Audit Logged<br/>All actions tracked"]

    style Alert fill:#fbbf24,color:#000
    style Incident fill:#f97316,color:#fff
    style RCA fill:#ef4444,color:#fff
    style Recovery fill:#22c55e,color:#000
    style Postmortem fill:#3b82f6,color:#fff
    style Audit fill:#8b5cf6,color:#fff
```

---

### Tech Stack

```mermaid
flowchart LR
    subgraph Core["Core Runtime"]
        Next["Next.js 16<br/>App Router + Turbopack"]
        Node["Node.js 22"]
        TS["TypeScript 5"]
        Tailwind["Tailwind CSS 4<br/>Semantic Tokens"]
        Font["Geist / Geist Mono"]
    end

    subgraph Data["Data & State"]
        Prisma["Prisma 6<br/>ORM"]
        SQLite["SQLite<br/>dev/demo"]
        Postgres["PostgreSQL<br/>+ pgvector<br/>production"]
        TanStack["TanStack Query 5<br/>Server State"]
        Zust["Zustand 5<br/>UI State"]
        Zod["Zod 4<br/>Validation"]
    end

    subgraph UI["UI & UX"]
        Shadcn["shadcn/ui<br/>(Radix UI)<br/>48 components"]
        Icons["lucide-react"]
        Charts["recharts"]
        XY["@xyflow/react<br/>Graph Viz"]
        Forms["react-hook-form<br/>+ resolvers"]
        Toast["sonner"]
        DnD["@dnd-kit"]
        MD["react-markdown<br/>+ syntax-highlight"]
    end

    subgraph AI["AI & Platform"]
        ZAI["Z.ai API"]
        MDX["@mdxeditor/editor"]
        UUID["uuid"]
        Dates["date-fns"]
        Env["@reactuses/core"]
    end

    subgraph External["External Services"]
        Caddy["Caddy Reverse Proxy<br/>port 81"]
        WS["WebSocket Example<br/>socket.io"]
    end

    Next --> Node
    Next --> TS
    Next --> Tailwind
    Next --> Font

    Next --> Prisma
    Prisma --> SQLite
    Prisma --> Postgres

    Next --> Shadcn
    Shadcn --> Icons
    Shadcn --> Charts
    Shadcn --> XY
    Shadcn --> Forms
    Shadcn --> Toast
    Shadcn --> DnD
    Shadcn --> MD
    Shadcn --> MDX

    Next --> ZAI
    Next --> UUID
    Next --> Dates
    Next --> Env
    Next --> Zod

    Next --> TanStack
    Next --> Zust
    TanStack --> Zod

    Next --> Caddy
    WS --> Caddy

    classDef core fill:#3b82f6,color:#fff
    classDef data fill:#10b981,color:#fff
    classDef ui fill:#f59e0b,color:#000
    classDef ai fill:#8b5cf6,color:#fff
    classDef ext fill:#ef4444,color:#fff

    class Next,Node,TS,Tailwind,Font core
    class Prisma,SQLite,Postgres,TanStack,Zust,Zod data
    class Shadcn,Icons,Charts,XY,Forms,Toast,DnD,MD,MDX ui
    class ZAI,UUID,Dates,Env ai
    class Caddy,WS ext
```

### Design Principles

- **Server Components by default** — All data fetching happens server-side via React Server Components for minimal JS
- **Client islands for interactivity** — Charts, tables with sorting, command palette, and dialogs use Client Components
- **TanStack Query owns server state** — All API data flows through QueryClient with declarative caching and invalidation
- **Zustand for UI state only** — Navigation, sidebar, density, command palette state
- **Zod is the schema boundary** — The same schema validates route handlers, server actions, and AI tool inputs
- **SSE for real-time** — Deployment pipelines stream via Server-Sent Events over HTTP

### Key ADRs

### Key ADRs

The project contains architectural decision records accessible in-app and in the [knowledge base](src/features/company/company-views.tsx):

| ADR | Title |
|-----|-------|
| ADR-001 | Server Components Strategy |
| ADR-002 | TanStack Query vs Global State |
| ADR-003 | Zustand State Boundaries |
| ADR-004 | SSE vs WebSockets |
| ADR-005 | PostgreSQL + pgvector |
| ADR-006 | RBAC Architecture |
| ADR-007 | AI Tool Architecture |
| ADR-008 | Feature Flag Model |
| ADR-009 | Observability Architecture |

---

## Tech Stack

### Core

| Layer | Technology |
|-------|-----------|
| Framework | Next.js 16 (App Router, Turbopack) |
| Runtime | Node.js 22 |
| Language | TypeScript 5 |
| Styling | Tailwind CSS 4 (semantic tokens) |
| Motion | framer-motion + local Magic UI primitives (`src/components/ui/magicui`) |
| Fonts | Geist / Geist Mono |

### Data & State

| Concern | Tool |
|---------|------|
| ORM | Prisma 6 |
| Database | SQLite (dev/demo), PostgreSQL + pgvector (production) |
| Server State | TanStack Query 5 |
| UI State | Zustand 5 |
| Validation | Zod 4 |

### UI & UX

| Component | Library |
|-----------|---------|
| Components | shadcn/ui (Radix UI) |
| Icons | lucide-react |
| Charts | recharts |
| Graph Visualization | @xyflow/react |
| Forms | react-hook-form + @hookform/resolvers |
| Notifications | sonner |
| Drag & Drop | @dnd-kit |
| Markdown | react-markdown |
| Syntax Highlighting | react-syntax-highlighter |

### AI & Tooling

| Feature | Library |
|---------|---------|
| AI Provider | Z.ai API (+ deterministic fallback) |
| Markdown Editor | @mdxeditor/editor |
| UUID Generation | uuid |
| Date Utilities | date-fns |
| Env Detection | @reactuses/core |

---

## Getting Started

### Prerequisites

- **Node.js** 22+ (built and tested with 22)
- **npm** 10+ or **pnpm** 9+
- **PostgreSQL** 16+ (optional, for production; SQLite works for development)
- **Z.ai API key** (optional, for AI assistant; falls back to mock provider)

### Installation

```bash
# Clone the repository
git clone https://github.com/anomalyco/nexus-app.git
cd nexus-app

# Install dependencies
npm install
# or
pnpm install
```

### Configuration

Create a `.env` file in the project root:

```bash
# Database (SQLite for development)
DATABASE_URL="file:./dev.db"

# Canonical public origin used by metadata, sitemap and robots
NEXT_PUBLIC_SITE_URL="http://localhost:3100"

# Z.ai (optional — AI assistant features)
Z_AI_API_KEY="your-api-key-here"

# Only set this to expose one-time verify/reset links outside development
# AUTH_EXPOSE_LINKS="true"
```

### Database Setup

```bash
# Push schema to database (creates tables, doesn't migrate)
npm run db:push

# Generate Prisma client
npm run db:generate

# Seed with demo data (golden dataset)
npm run db:seed

# Backfill credentials for users created before real auth existed
# (safe to re-run; only touches users without a password hash)
npm run db:backfill-auth

# Add demo accounts for the USER and SUPER_ADMIN roles (safe to re-run)
npm run db:seed-roles
```

> **Demo sign-in**: seeded users share the password `nexus-demo` (override with
> `DEMO_PASSWORD`). The primary account is `mohammad@acme.dev` (Team Lead).
> In development the login screen lists one-click accounts for every role; the
> list is controlled by `DEMO_LOGIN_ENABLED` / `DEMO_LOGIN_ACCOUNTS` in `.env`.

### Development Server

```bash
npm run dev
```

The server runs with logging output to `dev.log`. Open [http://localhost:3100](http://localhost:3100).

### Available Scripts

| Script | Description |
|--------|-------------|
| `npm run dev` | Start development server (port 3100) |
| `npm run build` | Production build with standalone copy |
| `npm start` | Start production server |
| `npm run typecheck` | Run TypeScript type check |
| `npm run lint` | Run ESLint |
| `npm run db:push` | Push schema to database |
| `npm run db:generate` | Generate Prisma client |
| `npm run db:migrate` | Run database migrations |
| `npm run db:reset` | Reset database with migrations |
| `npm run db:seed` | Seed database with demo data |
| `npm run db:seed-roles` | Add demo accounts for USER and SUPER_ADMIN roles |
| `npm run db:backfill-auth` | Backfill demo credentials for existing users |

---

## Development

### Project Structure

```
nexus-app/
├── prisma/
│   ├── schema.prisma     # Data model
│   └── seed.ts           # Demo seed script
├── src/
│   ├── app/
│   │   ├── (marketing)/    # Public site: /, /features, /pricing, /about, /contact, …
│   │   │   ├── layout.tsx  # Public header + footer
│   │   │   ├── page.tsx    # Home page
│   │   │   ├── features/   # Product feature tour
│   │   │   ├── pricing/    # Plans and comparison table
│   │   │   ├── about/      # Mission, values, team
│   │   │   ├── contact/    # Contact form + response channels
│   │   │   ├── security/   # Trust center
│   │   │   ├── changelog/  # Release notes
│   │   │   └── legal/      # Privacy policy and terms
│   │   ├── (auth)/         # Unauthenticated auth pages
│   │   │   ├── login/      # /login
│   │   │   ├── signup/     # /signup
│   │   │   ├── forgot-password/
│   │   │   ├── reset-password/
│   │   │   └── verify-email/
│   │   ├── (dashboard)/    # Authenticated product shell
│   │   │   ├── layout.tsx  # Server auth gate + Providers + AppShell
│   │   │   └── dashboard/  # All product routes live under /dashboard/*
│   │   │       ├── page.tsx      # Overview (/dashboard)
│   │   │       ├── services/     # /dashboard/services and [slug]
│   │   │       ├── deployments/  # /dashboard/deployments and [ref]
│   │   │       ├── incidents/    # /dashboard/incidents and [ref]
│   │   │       ├── settings/     # Account security and sessions
│   │   │       └── …             # observability, performance, flags, etc.
│   │   ├── api/          # API routes (route handlers)
│   │   │   ├── auth/     # signup, login, logout, session, password, verify
│   │   │   ├── contact/  # Marketing contact form
│   │   │   ├── ai/chat/  # AI assistant endpoint
│   │   │   ├── services/ # Service catalog
│   │   │   ├── deployments/
│   │   │   ├── incidents/
│   │   │   ├── observability/
│   │   │   ├── performance/
│   │   │   ├── security/
│   │   │   ├── audit/
│   │   │   ├── productivity/
│   │   │   ├── architecture/
│   │   │   ├── flags/
│   │   │   ├── knowledge/
│   │   │   ├── docs/
│   │   │   ├── bootstrap/
│   │   │   └── route.ts  # Health check
│   │   ├── globals.css
│   │   ├── layout.tsx    # Root layout + global SEO defaults
│   │   ├── sitemap.ts    # Public-route sitemap
│   │   ├── robots.ts     # Crawler rules
│   │   └── not-found.tsx # Branded 404
│   ├── proxy.ts          # Edge request guard (Next.js 16 proxy convention)
│   ├── components/
│   │   ├── ui/           # shadcn/ui components (48 files)
│   │   ├── shell/        # App shell (sidebar, command palette, verify banner)
│   │   ├── auth/         # Login, signup and password forms
│   │   ├── marketing/    # Public site header, footer, contact form
│   │   ├── settings/     # Account profile, password and session UI
│   │   └── shared/       # Shared utilities (kit.tsx)
│   ├── features/         # Feature views (12 domains)
│   │   ├── overview/     # Dashboard
│   │   ├── services/     # Service catalog
│   │   ├── deployments/  # Deployment pipelines
│   │   ├── incidents/    # Incident management
│   │   ├── observability/# Metrics, logs, traces
│   │   ├── performance/  # Web vitals, regressions
│   │   ├── security/     # Vulnerabilities, events
│   │   ├── flags/        # Feature flags
│   │   ├── architecture/ # Dependency graph
│   │   ├── assistant/    # AI copilot
│   │   ├── design-system/# Component showcase
│   │   └── company/      # Recruiter, case study, ADRs
│   ├── hooks/            # Custom React hooks
│   ├── lib/              # Shared libraries (api, db, utils, types)
│   │   ├── session.ts    # Server-side sessions (getSession/requireSession)
│   │   ├── password.ts   # scrypt hashing and verification
│   │   ├── api-auth.ts   # API session + permission helpers
│   │   ├── auth-schemas.ts
│   │   ├── rate-limit.ts # Fixed-window auth throttling
│   │   ├── mailer.ts     # Verification/reset email delivery
│   │   ├── rbac.ts       # Role → permission matrix
│   │   └── marketing-content.ts # Public site copy and data
│   ├── providers/        # React providers
│   ├── server/           # Server-side logic
│   │   ├── ai.ts         # AI provider
│   │   ├── queries.ts    # Data queries
│   │   └── deploy-engine.ts
│   └── stores/           # Zustand stores
├── public/               # Static assets
├── scripts/              # Build/dev scripts
├── tests/                # Test scripts
├── examples/             # Example integrations
├── mini-services/        # Future microservice scaffolding
├── Caddyfile             # Reverse proxy config
├── next.config.ts
├── tailwind.config.ts
└── tsconfig.json
```

### Development Guidelines

- **All UI components** use shadcn/ui conventions with `class-variance-authority`
- **Server state** is managed via TanStack Query — never use global stores for API data
- **UI state** (sidebar, view navigation, command palette) lives in Zustand
- **Schemas** are defined in `src/lib/types.ts` and validated with Zod
- **API routes** are thin — business logic lives in `src/server/`
- **Feature flags** follow the model in ADR-008 (enabled, rollout, targeting rules, audit trail)

### Accounts and Authentication

NEXUS uses real server-side authentication, not client-side persona switching:

- **Passwords** are hashed with `scrypt` and a per-user salt (`src/lib/password.ts`).
- **Sessions** are opaque random tokens stored in the `AuthSession` table; only the SHA-256 hash is persisted. The `nexus_session` cookie is `HttpOnly`, `SameSite=Lax` and `Secure` in production.
- **Authorization** is enforced on the server. `requireSession()` and `assertCan()`/`hasPermission()` (see `src/lib/api-auth.ts` and `src/lib/rbac.ts`) guard every product API. The UI only mirrors those decisions.
- **Request proxy** (`src/proxy.ts`) performs fast cookie-presence redirects for `/dashboard/*` and rejects unauthenticated `/api/*` calls, while `(dashboard)/layout.tsx` validates the session authoritatively.
- **Account lifecycle** covers signup, email verification, login/logout, forgot/reset password, password change, profile updates and per-device session revocation on `/dashboard/settings`.

Seeded demo accounts share the password `nexus-demo`; sign in as `mohammad@acme.dev` to explore the full workspace. In development, verification and reset links are printed to the server log and returned by the API (set `AUTH_EXPOSE_LINKS=true` to expose them outside development).

#### Testing different access levels

The login screen shows one-click demo accounts for each seeded role (when `DEMO_LOGIN_ENABLED` is on, which is the default outside production):

| Account | Role | Typical access |
|---------|------|----------------|
| `viewer@acme.dev` | USER | Read-only across the product |
| `priya@acme.dev` | DEVELOPER | Read + create deployments/flags |
| `jonas@acme.dev` | ENGINEER | Resolve incidents and edit flags |
| `mohammad@acme.dev` | TEAM_LEAD | Service writes, audit access |
| `alex@acme.dev` | ADMIN | User management |
| `sarah@acme.dev` | PLATFORM_ADMIN | Full platform + security |
| `emma@acme.dev` | SECURITY_ADMIN | Security management |
| `root@acme.dev` | SUPER_ADMIN | Everything |

`viewer@` and `root@` are added by `npm run db:seed-roles`. Choose which accounts appear (and in what order) with `DEMO_LOGIN_ACCOUNTS` in `.env`, or turn the panel off with `DEMO_LOGIN_ENABLED="false"`. The shared password is `DEMO_PASSWORD` (default `nexus-demo`). Changing `DEMO_PASSWORD` requires re-seeding or running `npm run db:backfill-auth`.

---

## Database

### Schema Overview

The Prisma schema (`prisma/schema.prisma`) defines 30+ models across these domains:

| Domain | Models |
|--------|--------|
| Identity | Organization, Team, User, Membership |
| Authentication | AuthSession, AuthToken (email verification + password reset) |
| Catalog | Repository, Service, Environment |
| Delivery | Deployment, PipelineStage |
| Observability | Metric, LogEntry, TraceSpan, PerformanceSnapshot |
| Incidents | Incident, IncidentTimeline, Postmortem |
| Feature Flags | FeatureFlag, FeatureFlagAudit |
| Architecture | ArchitectureNode, ArchitectureEdge |
| Knowledge | Document, KnowledgeChunk |
| Governance | AuditLog, Notification, SecurityEvent, Vulnerability |
| Inbound | ContactMessage (marketing contact form) |
| AI | AIConversation, AIMessage |
| Analytics | DailyStat |

### Seed Data

The seed script generates a coherent golden-demo dataset centered around a real incident:

> **Story**: checkout-web v3.18.2 ships analytics-client@4.1.0 (+183KB), causing an LCP regression. INC-1042 is declared, DPL-1043 rolls back to v3.18.1, and an AI-generated postmortem is published.

The seed includes:
- **Acme Engineering** organization with 8 users across 6 teams
- **13 services** with repositories, environments, and health status
- **30 days** of deployment history with pipeline stages
- **Hourly metrics** (requests, error rate, p95 latency, availability)
- **Incident-correlated logs and traces**
- **Primary incident INC-1042** with full timeline and postmortem
- **2 secondary incidents** (INC-1041, INC-1039, INC-1036)
- **5 feature flags** with audit trails and regional/team rollout rules
- **Architecture graph** (19 nodes, 27 edges)
- **Knowledge base** (ADRs, runbooks, postmortems, guidelines)

Uses a deterministic PRNG (mulberry32) for reproducible demos.

---

## API Reference

All API routes return JSON. Server errors return `{ error: "message" }` with appropriate HTTP status codes.

### Core Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| `GET` | `/api` | Public health/liveness probe |
| `GET` | `/api/bootstrap` | Complete dashboard data (KPIs, trends, recent data) |

### Authentication

All product endpoints require a valid session cookie and return `401` otherwise. Authentication endpoints are rate limited.

| Method | Endpoint | Description |
|--------|----------|-------------|
| `POST` | `/api/auth/signup` | Create an account (auto signs in, sends verification) |
| `POST` | `/api/auth/login` | Sign in and set the session cookie |
| `POST` | `/api/auth/logout` | Revoke the current session |
| `GET` | `/api/auth/session` | Current user, role and verification state |
| `POST` | `/api/auth/forgot-password` | Request a single-use reset link |
| `POST` | `/api/auth/reset-password` | Set a new password; revokes all sessions |
| `POST` | `/api/auth/verify-email` | Consume an email verification token |
| `POST` | `/api/auth/resend-verification` | Resend the verification email |
| `GET` | `/api/auth/sessions` | List active sessions for the current user |
| `DELETE` | `/api/auth/sessions` | Revoke another session by id |
| `POST` | `/api/auth/change-password` | Change password (requires current password) |
| `PATCH` | `/api/auth/profile` | Update name, title and profile fields |
| `POST` | `/api/contact` | Public marketing contact form |

### Service Catalog

| Method | Endpoint | Description |
|--------|----------|-------------|
| `GET` | `/api/services` | List all services (filter by team/status/tier) |
| `GET` | `/api/services/[slug]` | Service detail with health metrics |

### Deployments

| Method | Endpoint | Description |
|--------|----------|-------------|
| `GET` | `/api/deployments` | List deployments (paginate/filter by status) |
| `GET` | `/api/deployments/[ref]` | Deployment detail with pipeline stages |
| `POST` | `/api/deployments` | Create a new deployment |
| `POST` | `/api/deployments/[ref]/rollback` | Initiate rollback |
| `GET` | `/api/deployments/[ref]/stream` | SSE stream for live pipeline progress |

### Incidents

| Method | Endpoint | Description |
|--------|----------|-------------|
| `GET` | `/api/incidents` | List incidents (filter by severity/status) |
| `GET` | `/api/incidents/[ref]` | Incident detail with timeline |
| `POST` | `/api/incidents` | Create a new incident |
| `PATCH` | `/api/incidents/[ref]` | Update incident status/resolution |
| `POST` | `/api/incidents/[ref]/postmortem` | Generate AI postmortem |

### Observability

| Method | Endpoint | Description |
|--------|----------|-------------|
| `GET` | `/api/observability` | Combined observability dashboard |
| `GET` | `/api/logs` | Structured log search (filter by level/service) |
| `GET` | `/api/traces` | Trace list with span details |
| `GET` | `/api/performance` | Web vitals, regressions, Core Web Vitals |

### Security & Governance

| Method | Endpoint | Description |
|--------|----------|-------------|
| `GET` | `/api/security` | Vulnerabilities and security events |
| `GET` | `/api/audit` | Organization audit trail |
| `GET` | `/api/productivity` | DORA metrics and trends |

### Platform

| Method | Endpoint | Description |
|--------|----------|-------------|
| `GET` | `/api/flags` | Feature flags with targeting rules |
| `PATCH` | `/api/flags` | Update flag (enabled, rollout, reason) |
| `GET` | `/api/architecture` | Service dependency graph |
| `GET` | `/api/knowledge` | RAG search over docs and knowledge base |
| `GET` | `/api/docs` | Documentation retrieval |

### AI Assistant

| Method | Endpoint | Description |
|--------|----------|-------------|
| `POST` | `/api/ai/chat` | Chat with the AI engineering copilot |

---

## State Management

### Zustand Store (`src/stores/app-store.ts`)

Three slices manage all non-server state:

```ts
// UI slice — persisted to localStorage
sidebar: { collapsed, mobileOpen }
theme: 'light' | 'dark' | 'system'
density: 'compact' | 'normal' | 'comfortable'

// Navigation slice — mirrors the URL (kept in sync by <RouteBridge />)
view: ViewKey  // 'overview' | 'services' | 'deployments' | ...
params: Record<string, string>  // e.g. { slug: 'checkout-web' }

// Palette slice — command palette state
commandPalette: { open: boolean, query: string }
```

**Route-first navigation**: Every main view has a real App Router URL (`/services`, `/deployments`, `/incidents`, …), with detail pages such as `/services/[slug]` and `/incidents/[ref]`. `RouteBridge` keeps the Zustand navigation slice in sync with `usePathname()`/`useSearchParams()`, so deep links, refresh and browser back/forward all work. The shared shell lives in `src/app/(dashboard)/layout.tsx`.

### TanStack Query

All server state flows through React Query with:

- **Query key convention**: `['service', slug]`, `['deployments', { status }]`, etc.
- **Stale time**: 30s for dynamic data, 5min for static reference data
- **Cache time**: 5min after components unmount
- **Refetch on window focus**: enabled for production data

---

## Deployment

### Production Build

```bash
npm run build
```

The build process:
1. Runs `next build` (Turbopack)
2. Runs `scripts/copy-standalone.mjs` to copy static assets

### Standalone Deployment

```bash
npm start
```

The production server runs the standalone build with logging to `server.log`.

### Docker/Caddy

The `Caddyfile` configures:

- Reverse proxy from port 81 → Next.js (port 3000)
- WebSocket port transformation via `?XTransformPort=` query parameter
- Proper header forwarding for X-Forwarded-* headers

### Environment Variables

| Variable | Required | Default | Description |
|----------|----------|---------|-------------|
| `DATABASE_URL` | Yes | - | Database connection string |
| `NEXT_PUBLIC_SITE_URL` | No | `http://localhost:3100` | Canonical origin used by metadata, sitemap and robots |
| `AUTH_EXPOSE_LINKS` | No | - | `true` exposes verify/reset links outside development |
| `DEMO_LOGIN_ENABLED` | No | on in dev | Show one-click demo accounts on the login screen |
| `DEMO_PASSWORD` | No | `nexus-demo` | Shared password for seeded demo accounts |
| `DEMO_LOGIN_ACCOUNTS` | No | seeded roles | Comma-separated emails to show on the login screen |
| `Z_AI_API_KEY` | No | - | Z.ai API key for AI features |
| `NODE_ENV` | No | `development` | Node environment |

---

## Testing

### Auth and Route Smoke Test

With the dev server running on port 3100, exercise the public site, authentication, route protection and API authorization end to end:

```bash
powershell -ExecutionPolicy Bypass -File scripts/smoke-auth.ps1
```

The script creates a disposable `qa+…` account, verifies the email token, checks the contact form, then cleans up after itself.

### Database Runtime Build Tests

The `tests/` directory contains bash scripts for testing the database runtime build process:

```bash
# Test database initialization and migration
bash tests/database-runtime-build.sh

# Test Python runtime container builds
bash tests/python-runtime-build.sh
bash tests/python-runtime-container.sh
```

These tests verify that:
- The database initializes correctly with the schema
- Preview databases are handled properly
- Build artifacts are copied correctly

---

## Documentation

### In-App Documentation

The app includes a knowledge base accessible via:

- **ADR Viewer** (`/adr` view): Architectural decision records
- **Runbooks** (`/runbook` view): Operational procedures
- **Postmortems** (`/postmortem` view): Incident analysis
- **Guidelines** (`/guideline` view): Style and process guides

### Example Content

- `examples/websocket/` — WebSocket real-time example (frontend + server)

### ADRs

1. [ADR-001](#adr-001-server-components-strategy) — Server Components Strategy
2. [ADR-002](#adr-002-tanstack-query-vs-global-state) — TanStack Query vs Global State
3. [ADR-003](#adr-003-zustand-state-boundaries) — Zustand State Boundaries
4. [ADR-004](#adr-004-sse-vs-websockets) — SSE vs WebSockets for Deployment State
5. [ADR-005](#adr-005-postgresql--pgvector) — PostgreSQL + pgvector
6. [ADR-006](#adr-006-rbac-architecture) — RBAC Architecture
7. [ADR-007](#adr-007-ai-tool-architecture) — AI Tool Architecture
8. [ADR-008](#adr-008-feature-flag-model) — Feature Flag Model
9. [ADR-009](#adr-009-observability-architecture) — Observability Architecture

---

## License

This project is licensed under the MIT License. See the [LICENSE](LICENSE) file for details.

---

## Contributing

Contributions are welcome! Please see the following resources:

- **Git conventions**: Uses [Conventional Commits](https://www.conventionalcommits.org/)
- **Type safety**: Run `npm run typecheck` before committing
- **Linting**: Run `npm run lint` before committing

### Commit Format

```
<type>(<scope>): <subject>

<body>
```

Types: `feat`, `fix`, `chore`, `docs`, `ui`, `refactor`, `perf`, `test`, `build`, `ci`, `style`, `revert`

---

*Built with ❤️ using Next.js, Prisma, shadcn/ui, and Z.ai*