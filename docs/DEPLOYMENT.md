# Deployment guide

This repository includes a Render blueprint for one Node web service serving both the production React frontend and the Express/Socket.IO API, so frontend and backend share one origin. No live service has been created automatically.

## 1. Push the updated source

From your existing Windows Git repository, replace the source with the updated files but preserve the hidden .git folder and private .env files. Check before committing:
```powershell
git status --short
git add .
git diff --cached --name-only
git commit -m "Complete WorkNest task management, analytics and notifications"
git push origin main
```
Never stage .env, node_modules or database secrets.

## 2. Prepare a separate Atlas demo database

Create a fresh demonstration database and dedicated database user with read/write rights to that database only. Do not expose a database containing real personal or company data. Configure Atlas Network Access for the hosting service's outbound IP addresses, and your local IP for seeding. A broadly open IP allowlist is not recommended.

Seed demo accounts locally by temporarily using that demo database's URI in a separate copy of the server .env (never overwrite your only copy). Run `npm.cmd run seed` and remember the three demo passwords. If you use the previous database, accounts already present are not reset.

## 3. Deploy a single service

In Render, connect your GitHub repository and create a Blueprint from render.yaml, or create a Node Web Service manually with the same values. Choose a hosting plan according to your budget.

- Root directory: repository root (empty)
- Build: `npm ci --prefix client && npm run build --prefix client && npm ci --prefix server`
- Start: `npm --prefix server start`
- Health check: `/api/health`
- Environment variables:
  - NODE_VERSION=24
  - NODE_ENV=production
  - VITE_API_URL=/api (must be set at build time)
  - SERVE_CLIENT=true
  - TRUST_PROXY=1 (Render's reverse proxy; adjust if hosting elsewhere)
  - JWT_SECRET: a strong random secret
  - JWT_EXPIRE=1d
  - MONGO_URI: demo Atlas URI
  - CLIENT_URL: exact deployed HTTPS origin, e.g. https://your-service.onrender.com (no trailing path)

Once the service has its assigned URL, set CLIENT_URL to that exact origin and redeploy if needed. Verify /api/health, login and notifications with two different browser sessions. Use the service root as your live application link, not /api/health.

## 4. Optional split hosting

If using Vercel for the React client, set Root Directory to client, set VITE_API_URL to https://your-backend-host/api, and keep the supplied client/vercel.json SPA rewrite. Disable SERVE_CLIENT on the backend and set CLIENT_URL to the exact Vercel HTTPS origin. Redeploy both after changing environment variables. Socket.IO requires a long-running backend capable of WebSocket connections; do not deploy the backend as a short-lived serverless function.

## 5. Submission verification

Test all three roles on the live URL; add/edit a project; assign a task; progress, reject/approve, verify notification bell and project progress; upload and download a small file. Free services can sleep and may delay reminders or initial responses. Share demo credentials directly with evaluators, not database/JWT secrets. Disable demo access after the assessment.
