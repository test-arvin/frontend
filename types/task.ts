export type TaskStatus = 'TODO' | 'IN_PROGRESS' | 'DONE';

export type TaskPriority = 'LOW' | 'MEDIUM' | 'HIGH';

export interface User {
  id: number;
  name: string;
  email: string;
  createdAt: string;
}

export interface Task {
  id: number;
  title: string;
  description: string | null;
  status: TaskStatus;
  priority: TaskPriority;
  assigneeId: number | null;
  assignee: User | null;
  createdAt: string;
  updatedAt: string;
}

export interface CreateTaskInput {
  title: string;
  description?: string | null;
  status?: TaskStatus;
  priority?: TaskPriority;
  assigneeId?: number | null;
}

export type UpdateTaskInput = Partial<CreateTaskInput>;

export type CreateUserInput = {
  name: string;
  email: string;
};

export type TaskFilters = {
  search: string;
  assigneeId: number | null;
};

export const COLUMNS: { status: TaskStatus; label: string }[] = [
  { status: 'TODO', label: 'À faire' },
  { status: 'IN_PROGRESS', label: 'En cours' },
  { status: 'DONE', label: 'Terminé' },
];

export const PRIORITY_LABELS: Record<TaskPriority, string> = {
  LOW: 'Basse',
  MEDIUM: 'Moyenne',
  HIGH: 'Haute',
};

export const STATUS_LABELS: Record<TaskStatus, string> = {
  TODO: 'À faire',
  IN_PROGRESS: 'En cours',
  DONE: 'Terminé',
};
