# Eventora — Event Management Marketplace & AI Photo Finder

Full-stack event booking, 3-stage bKash milestone payment, date-wise service stock lock, operations/accounting ERP, dynamic CMS, and AI facial recognition photo delivery platform.

## Architecture
- **Frontend:** Next.js 16 (App Router), React 19, TypeScript, Tailwind CSS v4, shadcn/ui, Redux Toolkit (RTK Query)
- **Backend:** Express.js, TypeScript, Prisma ORM (PostgreSQL), Zod, JWT + Refresh Cookies, Nodemailer, Node-Cron, Vitest + Supertest
- **AI Photo Engine:** 512-D facial recognition search with optional host Gallery PIN protection and IP rate limiting

## Quick Start (Local Development)

### 1. Backend Setup
```bash
cd EventFlow_ai_photo_finder_backend
cp .env.example .env
npm install
npx prisma db push
npx prisma generate
npm run dev
```

### 2. Frontend Setup
```bash
cd EventFlow_ai_photo_finder
cp .env.example .env
npm install
npm run dev
```

### 3. Running Automated Tests
```bash
cd EventFlow_ai_photo_finder_backend
npx vitest run
```

## Key Features
- **3-Stage bKash Milestone Payments (30% / 50% / 20%)** with A4 printable digital invoices and Admin office cash collection.
- **Atomic Date-Wise Service Stock (`SELECT ... FOR UPDATE`)** preventing double bookings and auto-releasing expired 48h unpaid drafts.
- **Guest AI Photo Finder (`/guest`)** with optional host Gallery PIN and 5 req/min rate limit.
- **Role-Based Access Control (RBAC)** with live DB status verification, `SUPER_ADMIN` governance, and granular admin permissions.
- **Dynamic Pages & Footer CMS (`/admin/pages` → `/pages/[slug]`)**, Review Moderation (`/admin/reviews`), Quote Inquiries (`/admin/inquiries`), Kanban Pipeline, Per-Event Audit Timeline, CSV Export, and EN/বাংলা toggle.
