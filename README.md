# PickDrop Frontend

Customer-facing + admin/driver web app for the PickDrop pickup & drop service.
Consumes the backend REST API at `REPOS/backend` (`/api/v1`).

## Stack

- **Next.js 16** (App Router) + **React 19** + **TypeScript**
- **Tailwind CSS v4** for styling
- **TanStack Query** — server state & polling (booking tracking)
- **Zustand** — client auth/UI state (persisted)
- **React Hook Form + Zod** — forms & validation (mirrors backend schemas)

> Next.js 16 renamed `middleware.ts` → **`proxy.ts`**. Route protection lives in
> `src/proxy.ts` (optimistic cookie check).

## Project layout

```
src/
├── app/
│   ├── (public)/          # SSR pages: landing, login  (SEO, fast first load)
│   └── (dashboard)/       # behind-auth shell: /dashboard
├── components/            # providers, shared UI
├── lib/
│   ├── api/               # fetch client (+ token refresh) and endpoint calls
│   ├── auth/              # token cookies + zustand store
│   ├── validations/       # zod form schemas
│   └── config.ts          # API base URL
├── types/                 # shared types (auth DTO)
└── proxy.ts               # route protection (Next 16 "middleware")
```

## Auth flow

Login calls `POST /auth/login`; access + refresh JWTs are stored in cookies
(transport + proxy gate), and the user profile in the Zustand store (persisted to
localStorage). The API client attaches the Bearer token and transparently rotates
via `POST /auth/refresh` on a 401. `proxy.ts` redirects unauthenticated users away
from `/dashboard` and logged-in users away from `/login`.

## Getting started

```bash
npm install
cp .env.example .env.local   # set NEXT_PUBLIC_API_URL if backend isn't on :3000
npm run dev                  # http://localhost:3001
```

The backend must be running (`cd ../backend && npm run dev`, on :3000) for auth and
data calls to work.

## Scripts

| Command | Description |
|---------|-------------|
| `npm run dev` | Dev server on **:3001** (backend uses :3000) |
| `npm run build` | Production build |
| `npm run start` | Serve production build on :3001 |
| `npm run lint` | ESLint |
