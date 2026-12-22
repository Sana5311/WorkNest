# Database Architecture

MongoDB database: `taskproject` (configurable URI database path). Mongoose schemas enforce required fields, roles/status enums, date order, bounds, field lengths, unique emails and document references.

```mermaid
erDiagram
    USER ||--o{ PROJECT : manages
    USER }o--o{ PROJECT : belongs_to
    USER ||--o{ TASK : assigned
    PROJECT ||--o{ TASK : contains
    TASK ||--o{ COMMENT : has
    TASK ||--o{ PROGRESS_UPDATE : records
    TASK ||--o{ ATTACHMENT : stores
    USER ||--o{ NOTIFICATION : receives
    USER ||--o{ ACTIVITY_LOG : performs
    PROJECT ||--o{ ACTIVITY_LOG : concerns
```

| Collection | Important fields | Relationships / indexes |
|---|---|---|
| users | name, email, password hash, role, isActive | unique email |
| projects | name, description, createdBy, manager, teamMembers, status, priority, startDate, deadline, progress | manager/User, teamMembers/User; manager, teamMembers and status+deadline indexes |
| tasks | title, description, project, assignedTo, createdBy, status, priority, progress, startDate, deadline, submittedAt, reviewedBy, reviewedAt, reviewFeedback, completedAt | project/Project, assignee/User; project, assignedTo and status+deadline indexes |
| comments | task, user, message | task/User authors |
| progressupdates | task, updatedBy, previousProgress, newProgress, note | task + updater |
| attachments | task, uploadedBy, name, mime, size, data (Buffer) | task+createdAt index, data excluded from list queries |
| notifications | recipient, type, message, task, read, dedupeKey | recipient+read+createdAt; unique sparse dedupeKey |
| activitylogs | actor, action, project, task, description | createdAt; project+createdAt |

All models store timestamps. A project references one manager and zero or more developers. A task belongs to one project and one developer from its team. Comments, progress and files are separate documents to keep task reads small. Task deletion removes related comments, updates and attachments. Project deletion is blocked until tasks are deleted; notifications and historical logs remain for traceability.

## Access and performance

Authentication resolves the current active user from the verified JWT. The backend scopes project queries to the assigned manager or developer membership; task access additionally checks the developer assignee. Analytics uses the same scopes. Notifications can only be read by their recipient. Activity logs are visible to admins and managers within managed projects. Binary files are returned only after task access checks and are forced to download.

Indexes cover frequently queried role associations, due dates, and event histories. Existing lists use client-side pagination to preserve form option lists; optional API pagination supports larger data sets.

Completion rate = approved completed tasks / assigned tasks × 100 (rounded); project progress uses all tasks under the project. On-time completion compares the UTC completion day to the deadline day. Pending = all statuses except Completed.
