# DiamondDash Monorepo

A youth softball team management platform.

- Web: React + Vite + MUI
- Server: Node + Express + Prisma
- DB: SQLite (dev) with Prisma ORM (portable), can swap to Postgres later
- Shared: TypeScript types

## Apps

- apps/web: Dashboard UI
- apps/server: REST API

## Quick start

Prereqs: Node 20+, npm, Git.

1. Install deps
   npm i --workspaces

2. Generate Prisma client
   npx prisma generate --schema apps/server/prisma/schema.prisma

3. Run both apps
   npm run dev

See per-app READMEs for more.

## CI

A GitHub Actions workflow runs on push/PR to main:

- npm ci
- npm -w apps/server run prisma:generate
- npm run typecheck
- npm -w apps/server run build
- npm -w apps/web run build

Validate locally before pushing:

- npm run typecheck
- npm -w apps/server run build
- npm -w apps/web run build

Push to GitHub to trigger CI:

- git remote add origin <repo-url>
- git push -u origin main
