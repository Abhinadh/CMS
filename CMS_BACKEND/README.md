# JJ CMS Platform

An enterprise-grade, developer-friendly **Headless & Visual Content Management System (CMS)** built with **NestJS**, **Next.js 16 (Turbopack)**, **Prisma**, **PostgreSQL**, and **GraphQL**.

Designed as a modern, self-hostable alternative to Strapi, Directus, and Payload CMS, JJ CMS provides dynamic relational data modeling, automated PostgreSQL DDL migrations, headless REST and GraphQL delivery APIs, granular RBAC, and an interactive drag-and-drop page builder studio.

---

## 🌟 Key Features

### 1. Dynamic Schema & Data Modeling Engine
* **Visual Schema Builder:** Create and customize database collections and fields directly from the admin studio.
* **Atomic DDL Transactions:** Automatically executes real PostgreSQL `CREATE TABLE`, `ALTER TABLE`, foreign key constraints, and index statements safely inside database transactions.
* **Rich Field Types:** Supports `TEXT`, `NUMBER`, `BOOLEAN`, `DATE`, `DATETIME`, `JSON`, `SELECT`, `MULTI_SELECT`, and relational foreign keys (`RELATION`).

### 2. Dual Content Delivery APIs (Headless REST & GraphQL)
* **Dynamic REST API (`/api/content/:slug`):** Full CRUD with pagination (`page`, `limit`), nested filtering (`exact`, `contains`, `gt`, `lt`, etc.), soft deletion (`deleted_at`), and optimistic concurrency control (`version`).
* **Dynamic GraphQL Engine (`/graphql`):** Compiles dynamic schema queries into parameterized, SQL-injection-safe queries with relation joins and includes Apollo Playground.
* **Interactive OpenAPI / Swagger Docs (`/api/docs`):** Complete interactive API exploration with JWT authentication support.

### 3. Visual Page & Layout Builder
* **Drag-and-Drop Studio (`/admin/builder`):** 35-component palette featuring layout containers, typography, cards, badges, and base UI controls.
* **Visual Theme Customizer:** Live style and token customization (primary colors, border radiuses, font families, shadows).
* **Auto-Save & Persistence:** Layouts sync directly with database content collections and local staging buffers.

### 4. Built-in CMS Extension Engines
* **Form Builder & Submissions (`/admin/forms`):** Design custom user capture forms and collect responses via API.
* **Navigation / Menu Builder (`/admin/menus`):** Multi-tier hierarchical site navigation trees with drag-and-drop reordering.
* **Asset & Media Management (`/api/uploads`):** Dual storage engine supporting AWS S3 and local filesystem storage with path traversal protection.

### 5. Enterprise Security & Administration
* **Role-Based Access Control (RBAC):** Users, roles, and granular permission enforcement (`read:content`, `create:content`, `admin.access`).
* **Cryptographic Token Verification:** Secure password resets and employee invitation flows.
* **Audit & Activity Logs:** Automatic interceptors tracking mutation history across content and administrative records.
* **Production Observability:** Uptime and health check probes at `/health` and `/api/health` monitoring PostgreSQL connectivity and memory.
* **Structured JSON Logging:** Native JSON output in production for ingest by Datadog, AWS CloudWatch, and Grafana Loki.

---

## 🏗️ Architecture & Technology Stack

| Layer | Technologies |
| :--- | :--- |
| **Monorepo** | PNPM Workspaces, TypeScript 5 |
| **Backend API (`apps/api`)** | NestJS 11, Express, Prisma ORM, Apollo GraphQL, PostgreSQL 16 |
| **Admin Studio (`apps/admin`)** | Next.js 16 (Turbopack), React 19, Tailwind CSS, Radix UI, Lucide Icons |
| **Shared Packages (`packages/`)** | `@jj-cms/types`, `@jj-cms/shared` |
| **Container & DB** | Docker, Docker Compose, PostgreSQL 16 Alpine |

---

## 📁 Repository Structure

```text
CMS_BACKEND/
├── apps/
│   ├── api/                    # NestJS Core Backend Engine
│   │   ├── prisma/             # Database schema, migrations, and seeds
│   │   ├── src/
│   │   │   ├── core/           # Auth, Health, Cache, Audit, Mail modules
│   │   │   ├── engines/        # Schema builder, Dynamic content, Form & Menu builders
│   │   │   ├── graphql-engine/ # Dynamic SQL generator & GraphQL resolver
│   │   │   ├── modules/        # Users, Roles, Permissions, Themes, Uploads
│   │   │   └── main.ts         # Server bootstrap, Swagger & CORS config
│   │   └── test/               # E2E and integration tests
│   │
│   └── admin/                  # Next.js 16 Admin Control Panel
│       └── src/
│           ├── app/            # App router (/admin, /builder, /content, /schema, etc.)
│           ├── components/     # UI design system, Admin shell, Visual page builder
│           ├── features/       # Modules for schema, content, forms, menus, roles
│           └── lib/            # API client and authentication helpers
│
├── packages/
│   ├── shared/                 # Shared constants and utilities
│   └── types/                  # Shared TypeScript interfaces & DTOs
│
├── docker-compose.yml          # Local PostgreSQL database container
├── pnpm-workspace.yaml         # Monorepo configuration
└── package.json                # Root automation scripts
```

---

## 🚀 Getting Started

### Prerequisites
* **Node.js:** v20.x or higher
* **PNPM:** v9.x or higher
* **Docker & Docker Compose** (for PostgreSQL)

### 1. Installation
Clone the repository and install all dependencies:
```bash
git clone https://github.com/YOUR_USERNAME/YOUR_REPOSITORY.git
cd YOUR_REPOSITORY
pnpm install
```

### 2. Environment Setup
Configure the environment variables:
```bash
# Workspace environment (used by Docker Compose and the API scripts)
cp .env.example .env
```

Set `POSTGRES_PASSWORD` in `.env` and use its URL-encoded value in `DATABASE_URL`:
```env
POSTGRES_PASSWORD="REPLACE_WITH_A_STRONG_LOCAL_PASSWORD"
DATABASE_URL="postgresql://postgres:REPLACE_WITH_URL_ENCODED_PASSWORD@localhost:5434/vista_cms?schema=public"
JWT_SECRET="your-super-secret-jwt-key"
PORT=4000
CORS_ORIGIN="http://localhost:3000"
```

### 3. Start Database
```bash
docker-compose up -d
```

### 4. Apply Database Migrations & Seeds
```bash
pnpm run db:migrate
pnpm run db:seed
```

### 5. Run Development Servers
```bash
# Terminal 1: Run Backend API (http://localhost:4000)
pnpm run dev:api

# Terminal 2: Run Admin Studio (http://localhost:3000)
pnpm run dev:admin
```

### React frontend

The React API test app lives alongside this folder in [`../CMS_FRONTEND`](../CMS_FRONTEND/README.md). Start the API and database, then run `pnpm install` and `pnpm dev` inside `CMS_FRONTEND`. Open [http://localhost:5173](http://localhost:5173). Its local Vite proxy forwards API requests to port 4000. If you configure the app to call the API directly, allow `http://localhost:5173` in `CORS_ORIGIN` (or the `cors_allowed_origins` system setting).

---

## 🧪 Testing & Verification

```bash
# Run backend test suite (unit & integration tests)
pnpm run test:api

# Build both applications for production
pnpm run build:api
pnpm run build:admin
```

### GitHub Actions CI

The workflow lives at the Git repository root, `../.github/workflows/ci.yml`, because this project is in the `CMS_BACKEND/` subdirectory of the `CMS` repository. On every push and pull request it installs the locked pnpm dependencies, generates the Prisma client, runs the API unit tests, and builds the API and admin app. These checks do not need a live database or GitHub secrets.

To enable it, commit and push both `CMS_BACKEND/` and `.github/workflows/ci.yml` from the `CMS` repository root, then open the repository's **Actions** tab. Deployment requires a hosting target and is not configured by this CI workflow.

---

## 📖 Key URLs & Endpoints

* **Admin Studio:** [http://localhost:3000](http://localhost:3000)
* **API Server:** [http://localhost:4000](http://localhost:4000)
* **Swagger API Documentation:** [http://localhost:4000/api/docs](http://localhost:4000/api/docs)
* **GraphQL Playground:** [http://localhost:4000/graphql](http://localhost:4000/graphql)
* **System Health Probe:** [http://localhost:4000/health](http://localhost:4000/health)

---

## 📄 License
This project is licensed under the [MIT License](LICENSE).
