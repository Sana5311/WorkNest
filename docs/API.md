# REST API

Base: `http://localhost:5000/api`. JSON unless otherwise specified. Protected endpoints require `Authorization: Bearer JWT`. Roles: A = admin, M = manager, D = developer. Managers and developers are scoped to accessible records. HTTP 400 validation, 401 unauthenticated, 403 forbidden, 404 inaccessible/not found, 409 duplicate, 413 upload too large, 429 rate limited, 500 server error.

## Authentication and users

| Method | Path | Role | Body / behavior |
|---|---|---|---|
| GET | /health | public | health status |
| POST | /auth/register | public | name, email, password; developer only |
| POST | /auth/login | public | email, password; returns token, user |
| GET | /auth/me | A/M/D | current user, no password |
| GET | /users | A | all users |
| GET | /users/managers | A | active managers |
| GET | /users/developers | A/M | active developers for assignment |

## Projects

| Method | Path | Role | Body |
|---|---|---|---|
| POST | /projects | A | name, description, manager ID, teamMembers IDs, startDate, deadline, priority |
| GET | /projects | A/M/D | visible projects |
| GET | /projects/:id | A/M/D | accessible project |
| PUT | /projects/:id | A/M | editable fields, status; manager reassignment A only |
| DELETE | /projects/:id | A | blocked if tasks exist |

Dates use ISO date strings (YYYY-MM-DD). Priority: Low, Medium, High. Project status: Not Started, In Progress, On Hold, Completed.

## Tasks

| Method | Path | Role | Body |
|---|---|---|---|
| POST | /tasks | A/M | title, description, project ID, assignedTo ID, startDate, deadline, priority |
| GET | /tasks | A/M/D | scoped tasks |
| GET | /tasks/:id | A/M/D | task |
| PUT | /tasks/:id | A/M | title, description, assignedTo, priority, dates |
| DELETE | /tasks/:id | A/M | task and dependent records |
| PATCH | /tasks/:id/start | D | {} |
| PATCH | /tasks/:id/progress | D | progress integer 0–100, note optional |
| PATCH | /tasks/:id/submit | D | {} (requires 100%) |
| PATCH | /tasks/:id/review | A/M | action: approve/reject, feedback (required for reject) |
| POST | /tasks/:id/comments | A/M/D | message |
| GET | /tasks/:id/comments | A/M/D | comments |
| GET | /tasks/:id/progress-history | A/M/D | progress history |

For GET /projects and GET /tasks, optional parameters: `search`, `status`, `priority`, `sort=newest|oldest|deadline|name|title`, `page`, `limit` (1–100). When page/limit omitted, all accessible records are returned for backwards compatibility. Response includes count, total, page, and projects/tasks. Search is literal text, not arbitrary regex.

## Attachments

| Method | Path | Role | Behavior |
|---|---|---|---|
| GET | /tasks/:id/attachments | A/M/D | metadata only |
| POST | /tasks/:id/attachments | A/M/D | raw binary, max 5 MB |
| GET | /tasks/:id/attachments/:fileId | A/M/D | authenticated download |
| DELETE | /tasks/:id/attachments/:fileId | A/M/D | developer can delete own file; manager/admin can delete accessible files |

Upload header: `Content-Type: application/octet-stream`, `X-File-Name: encodeURIComponent(filename)`. Accepted: PDF, PNG, JPEG, TXT. E.g.:
```sh
curl -X POST http://localhost:5000/api/tasks/TASK_ID/attachments -H "Authorization: Bearer TOKEN" -H "Content-Type: application/octet-stream" -H "X-File-Name: notes.txt" --data-binary @notes.txt
```

## Workspace

| Method | Path | Role | Response |
|---|---|---|---|
| GET | /workspace/analytics | A/M/D | projectStats, taskStats, projects, team |
| GET | /workspace/team | A/M | scoped team list |
| GET | /workspace/notifications?page=1 | A/M/D | notifications, unread, total, page (30/page) |
| PATCH | /workspace/notifications/read-all | A/M/D | mark own events read |
| PATCH | /workspace/notifications/:id/read | A/M/D | mark own event read |
| GET | /workspace/activity?page=1 | A/M | logs, total, page (25/page) |

Socket.IO connects to the API origin with handshake auth `{ token }`. The server verifies the token and active user, joins the socket to a private user room, and emits `notification:new` containing the stored notification. Client reloads unread count and reconnects using Socket.IO. No client-controlled recipient room or broadcast endpoint exists.
