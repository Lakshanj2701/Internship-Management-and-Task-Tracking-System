export const Role = {
  ADMIN: 'ADMIN',
  INTERN: 'INTERN',
};

export const ProjectStatus = {
  PLANNING: 'PLANNING',
  ACTIVE: 'ACTIVE',
  ON_HOLD: 'ON_HOLD',
  COMPLETED: 'COMPLETED',
};

export const TaskStatus = {
  TODO: 'TODO',
  IN_PROGRESS: 'IN_PROGRESS',
  SUBMITTED: 'SUBMITTED',
  REVISION_REQUIRED: 'REVISION_REQUIRED',
  COMPLETED: 'COMPLETED',
};

export const TaskPriority = {
  LOW: 'LOW',
  MEDIUM: 'MEDIUM',
  HIGH: 'HIGH',
  CRITICAL: 'CRITICAL',
};

export const ReviewAction = {
  APPROVED: 'APPROVED',
  REVISION_REQUESTED: 'REVISION_REQUESTED',
};

export const TASK_STATUS_LABELS = {
  TODO: 'To Do',
  IN_PROGRESS: 'In Progress',
  SUBMITTED: 'Submitted',
  REVISION_REQUIRED: 'Revision Required',
  COMPLETED: 'Completed',
};

export const PROJECT_STATUS_LABELS = {
  PLANNING: 'Planning',
  ACTIVE: 'Active',
  ON_HOLD: 'On Hold',
  COMPLETED: 'Completed',
};

export const PRIORITY_LABELS = {
  LOW: 'Low',
  MEDIUM: 'Medium',
  HIGH: 'High',
  CRITICAL: 'Critical',
};

// Tailwind class pairs (background + text) kept in one place so every screen
// renders identical status colours, per the design brief.
export const TASK_STATUS_COLORS = {
  TODO: 'bg-ink-100 text-ink-600',
  IN_PROGRESS: 'bg-blue-100 text-blue-700',
  SUBMITTED: 'bg-amber-100 text-amber-700',
  REVISION_REQUIRED: 'bg-red-100 text-red-700',
  COMPLETED: 'bg-emerald-100 text-emerald-700',
};

export const PROJECT_STATUS_COLORS = {
  PLANNING: 'bg-ink-100 text-ink-600',
  ACTIVE: 'bg-blue-100 text-blue-700',
  ON_HOLD: 'bg-amber-100 text-amber-700',
  COMPLETED: 'bg-emerald-100 text-emerald-700',
};

export const PRIORITY_COLORS = {
  LOW: 'bg-ink-100 text-ink-600',
  MEDIUM: 'bg-blue-100 text-blue-700',
  HIGH: 'bg-orange-100 text-orange-700',
  CRITICAL: 'bg-red-100 text-red-700',
};

// Transitions an INTERN may trigger via PATCH /tasks/{id}/status.
// Submitting/resubmitting always goes through the dedicated /submit endpoint instead.
export const INTERN_STATUS_TRANSITIONS = {
  TODO: ['IN_PROGRESS'],
  REVISION_REQUIRED: ['IN_PROGRESS'],
};
