# DEEPSLATE Frontend

React + TypeScript + Vite control plane UI for DEEPSLATE.

## Implemented Backend Integrations

- **Health:** `GET /api/v1/health` (public runtime, database, and Docker status)
- **Authentication:** `POST /api/v1/auth/register`, `POST /api/v1/auth/login`, `GET /api/v1/auth/me` (JWT stored in `localStorage`)
- **Projects:** `GET /api/v1/projects`, `POST /api/v1/projects`, `PATCH /api/v1/projects/{project_id}`, `DELETE /api/v1/projects/{project_id}`
- **Tasks & Events:** `GET /api/v1/tasks`, `POST /api/v1/projects/{project_id}/tasks`, `POST /api/v1/tasks/{task_id}/cancel`, `POST /api/v1/tasks/{task_id}/retry`, `GET /api/v1/tasks/{task_id}/events` (with 5-second polling while tasks are active)

## Unavailable / Pending Backend Features

The following features are documented in `../docs/API_CONTRACTS.md` but are not yet implemented on the backend and are clearly marked as unavailable in the UI:

- Agent Fleet (`/api/v1/tasks/{task_id}/agents`) — labelled unavailable (optional dev-only `DEMO / MOCK DATA` preview toggle)
- Project File Explorer & Content Viewer (`/api/v1/projects/{project_id}/files*`)
- Execution Logs & Test Results (`/api/v1/tasks/{task_id}/logs`, `/tests`)
- Task Approvals & Artifacts (`/api/v1/tasks/{task_id}/approvals*`, `/artifacts*`)
- Live WebSocket Streaming (`/ws/tasks/{task_id}`)

## Environment Variables

Copy `.env.example` to `.env.local` for local development:

```env
VITE_API_BASE_URL=http://localhost:8000/api/v1
```

In production builds (e.g., Vercel), `VITE_API_BASE_URL` **must** be configured to your public HTTPS FastAPI backend URL (`https://<backend-host>/api/v1`), and the backend's `CORS_ORIGINS` must allow your Vercel preview and production origins.

## Local Development & Verification

```bash
npm install
npm run dev
npm run lint
npm run build
```

## Vercel Deployment Settings

- **Root Directory:** `frontend`
- **Framework Preset:** `Vite`
- **Build Command:** `npm run build`
- **Output Directory:** `dist`
- **SPA Routing:** Configured in `vercel.json`
