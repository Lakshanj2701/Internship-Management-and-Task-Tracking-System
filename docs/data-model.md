# Data Model

The system uses **MongoDB** via Spring Data MongoDB (`@Document`, `MongoRepository`) — no JPA/Hibernate is used anywhere, since MongoDB is not a relational database.

## Collections

| Collection | Document | Notes |
|---|---|---|
| `users` | `User` | Holds both `ADMIN` and `INTERN` accounts, distinguished by `role`. |
| `projects` | `Project` | |
| `tasks` | `Task` | |
| `work_logs` | `WorkLog` | |

## Embed vs. reference decisions

MongoDB has no foreign keys or joins, so every relationship is a deliberate choice between **embedding** a value inside its parent document or **referencing** it by ID and resolving it in the service layer.

### Embedded: `Submission` and `Feedback` inside `Task`

`Submission` (a task's repository/document links and notes) and `Feedback` (an admin's review comments) are embedded directly inside the `Task` document as a nested object (`submission`) and a nested list (`feedbackHistory`), respectively.

This was chosen because:
- Neither has an independent lifecycle — a submission or a piece of feedback never exists, is queried, or is deleted separately from its task.
- They are always read together with the task (the task detail view always needs its submission and full feedback history).
- They are bounded in size — a task will only ever have one active submission and a small, finite number of feedback entries, so there is no unbounded-array-growth risk.

### Referenced: `Project.assignedInternIds`, `Task.projectId`, `Task.assignedInternId`, `WorkLog.internId`

Users, projects and tasks are independent entities with their own lifecycle: a `User` is created, updated, and queried entirely on its own (e.g. via `/api/interns`), independently of any project or task that happens to reference it. The same is true for `Project` relative to the tasks assigned under it.

Referencing (storing just the MongoDB `ObjectId` as a `String`, and resolving it in the service layer when building a response DTO) was chosen because:
- These entities are queried independently of their "parent" (e.g. `GET /api/interns/{id}` has nothing to do with any specific project or task).
- They are updated independently — an intern's profile, active status, or a project's status can change many times without touching any task or project document that references them.
- Duplicating (embedding) a full `User` or `Project` inside every `Task`/`Project` that references it would cause **data drift**: a name change or deactivation would need to fan out and update every document that had copied the old value, which MongoDB cannot do atomically or automatically.

### Consequence: no foreign key enforcement

Because MongoDB does not enforce referential integrity, **the service layer is responsible for validating that every referenced ID exists (and, where relevant, is active/has the correct role) before a document is saved.** For example:
- `ProjectService` validates every ID in `assignedInternIds` resolves to an active `INTERN` before creating/updating a project.
- `TaskService` validates `projectId` resolves to an existing project, and `assignedInternId` resolves to an active `INTERN`, before creating/updating a task.

This validation is what a relational database's foreign key constraints would normally guarantee — here it is enforced explicitly in code.

## Indexes

- `users.email` — unique index (login lookups, duplicate-registration checks).
- `users.internId` — unique, sparse index (admins have no `internId`).
- `work_logs.(internId, logDate)` — compound unique index enforcing "one log per intern per day".

## Auditing

`createdAt` / `updatedAt` on every top-level document are populated automatically by Spring Data MongoDB auditing (`@EnableMongoAuditing`, `@CreatedDate`, `@LastModifiedDate`).
