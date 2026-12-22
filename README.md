# WorkNest

WorkNest (assignment title: ProjectFlow) is a multi-user project and task management system built with React, Vite, Tailwind CSS, Node.js, Express, MongoDB/Mongoose, JWT and Socket.IO.

The database can retain the existing name **taskproject**. The original demo account email addresses are intentionally kept for compatibility.

## Features

- Registration, password hashing, JWT authentication, protected routes and role authorization.
- Admin creates/deletes projects, assigns managers/developers, and manages organization-wide project work. Managers update their own projects and create/assign tasks. Developers see projects they belong to and tasks assigned to them.
- Task workflow: To Do → In Progress → Review → Completed. Rejection returns a task to In Progress with feedback; submission requires 100% reported progress.
- Comments, progress history, automatic project completion percentage, file attachments (PDF, PNG, JPEG and UTF-8 TXT, 5 MB each).
- Real dashboard counts, project completion charts, status breakdown, developer performance and role-specific team pages.
- Search, filters, sorting and pagination on project/task lists. Optional server-side query parameters are also supported.
- Persistent in-app and live Socket.IO notifications, task deadline reminders and activity history.
- Responsive navigation and layouts.

## Folder structure

```
WorkNest/
├── client/
│   ├── src/
│   │   ├── components/       # Forms, cards, task details, attachments
│   │   ├── context/          # Authentication and notifications
│   │   ├── layouts/          # Role-aware navigation
│   │   ├── pages/            # Authentication, projects, tasks, analytics
│   │   └── services/         # Axios calls
│   ├── .env.example
│   └── package.json
├── server/
│   ├── config/
│   ├── controllers/
│   ├── middleware/
│   ├── models/
│   ├── routes/
│   ├── scripts/
│   ├── test/
│   ├── utils/
│   ├── .env.example
│   └── server.js
├── docs/
│   ├── API.md
│   ├── DATABASE.md
│   ├── DEPLOYMENT.md
│   └── DEMO.md
└── render.yaml
```

## Local installation (Windows / VS Code)

Requires Node.js 24, npm, and MongoDB Atlas (or a local MongoDB instance). Git is recommended.

Open the extracted folder in VS Code. If upgrading an existing project, first make a backup. Copy your existing `server/.env` and `client/.env` privately into the new folders; don't commit them or share them with anyone. Keep your own Atlas credentials and JWT secret (rotate any previously exposed secrets).

### Terminal 1 — backend

```powershell
cd server
npm.cmd ci
Copy-Item .env.example .env
code .env
```

Skip the Copy-Item step if you already copied your real .env. Configure:

- `MONGO_URI`: Atlas driver URI, with your URL-encoded password, database name `taskproject`; allow your current public IP in Atlas Network Access.
- `JWT_SECRET`: generate a new secret using `node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"`.
- `PORT=5000`, `CLIENT_URL=http://localhost:5173`, `JWT_EXPIRE=1d`.
- Choose three distinct strong demo passwords if you need to seed new accounts.

```powershell
npm.cmd run seed
npm.cmd run dev
```

Seeding creates missing users only. It does not overwrite existing passwords or role assignments. Your existing demo users and projects remain in Atlas. Do not seed privileged demonstration accounts into a database with real organizational data.

### Terminal 2 — frontend

Open a separate integrated terminal from the project root:

```powershell
cd client
npm.cmd ci
Copy-Item .env.example .env
npm.cmd run dev
```

Skip copying .env if it already exists. Open http://localhost:5173. The API health check is http://localhost:5000/api/health.

## Demo users

| Role | Email | Password |
|---|---|---|
| Administrator | admin@projectflow.demo | Value of DEMO_ADMIN_PASSWORD when account was seeded |
| Project Manager | manager@projectflow.demo | Value of DEMO_MANAGER_PASSWORD when seeded |
| Developer | developer@projectflow.demo | Value of DEMO_DEVELOPER_PASSWORD when seeded |

Use a separate demo database for public evaluation. Share demo-only passwords privately with the evaluator, never MongoDB credentials or JWT secrets.

## Tests

```powershell
cd server
npm.cmd test
cd ../client
npm.cmd run lint
npm.cmd run build
```

A smoke-test script runs the API workflow using seeded demo accounts and a **disposable local database only**. Install dependencies in both folders, start the backend connected to a separate test database, and from server run:

```powershell
$env:ALLOW_SMOKE_TEST="1"
node scripts/smokeTest.js
```

The script reads demo passwords from the server environment/.env. Set `KEEP_TEST_DATA=1` to preserve the demo project for screenshots. Without it, it deletes the created project/task but retains activity logs, notifications and a test registration; discard the test database afterward.

## Screenshots and walkthrough

![Admin dashboard](docs/screenshots/02-admin-dashboard.png)

![Project list](docs/screenshots/03-projects.png)

More screenshots are available in [docs/screenshots](docs/screenshots). A [short silent demo video](docs/WorkNest-demo.mp4) uses actual local application screenshots. See [verification results](docs/TESTING.md).

## Documentation

- [Database architecture](docs/DATABASE.md)
- [API documentation](docs/API.md)
- [Deployment instructions](docs/DEPLOYMENT.md)
- [Demonstration and submission checklist](docs/DEMO.md)

## Design decisions and limitations

- Public registration is deliberately developer-only. Admin and manager accounts are provisioned by the seed script, not by public signup.
- Progress is approved completed tasks divided by all tasks, not an average of self-reported percentages. A task is overdue after its UTC due date; exact time-of-day is not used.
- File contents are stored in MongoDB to survive ephemeral server restarts. Size, extension and basic signatures are checked, but there is no antivirus scanner; do not upload untrusted or sensitive documents.
- Reminders run at server startup and hourly while the server is awake, with deduplication. Free hosting that sleeps can delay reminders. No email or SMS reminders are sent.
- Events are persisted best-effort after mutations; multi-document atomic transactions, distributed queues and an external audit store are future hardening work. The app is intended as a single-organization evaluation/demo, not a multi-tenant enterprise service.
