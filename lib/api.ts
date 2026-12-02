import type {
  CreateTaskInput,
  CreateUserInput,
  Task,
  TaskStatus,
  UpdateTaskInput,
  User,
} from '@/types/task';

const API_URL =
  process.env.NEXT_PUBLIC_API_URL?.replace(/\/$/, '') ??
  'backend-fnua.onrender.com';

export class ApiError extends Error {
  constructor(
    message: string,
    readonly status: number,
  ) {
    super(message);
    this.name = 'ApiError';
  }
}

function extractMessage(body: unknown): string | null {
  if (!body || typeof body !== 'object' || !('message' in body)) {
    return null;
  }

  const { message } = body as { message?: unknown };
  if (Array.isArray(message)) {
    return message.filter((item) => typeof item === 'string').join(' ');
  }
  return typeof message === 'string' ? message : null;
}

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  let response: Response;

  try {
    response = await fetch(`${API_URL}${path}`, {
      ...init,
      cache: 'no-store',
      headers: {
        'Content-Type': 'application/json',
        ...init?.headers,
      },
    });
  } catch {
    throw new ApiError(
      "Impossible de joindre l'API. Vérifiez que le serveur est démarré.",
      0,
    );
  }

  if (!response.ok) {
    const body = await response.json().catch(() => null);
    throw new ApiError(
      extractMessage(body) ?? `La requête a échoué (${response.status}).`,
      response.status,
    );
  }

  if (response.status === 204) {
    return undefined as T;
  }

  return (await response.json()) as T;
}

export const api = {
  getUsers: () => request<User[]>('/users'),

  createUser: (input: CreateUserInput) =>
    request<User>('/users', {
      method: 'POST',
      body: JSON.stringify(input),
    }),

  getTasks: () => request<Task[]>('/tasks'),

  createTask: (input: CreateTaskInput) =>
    request<Task>('/tasks', {
      method: 'POST',
      body: JSON.stringify(input),
    }),

  updateTask: (id: number, input: UpdateTaskInput) =>
    request<Task>(`/tasks/${id}`, {
      method: 'PATCH',
      body: JSON.stringify(input),
    }),

  updateTaskStatus: (id: number, status: TaskStatus) =>
    request<Task>(`/tasks/${id}/status`, {
      method: 'PATCH',
      body: JSON.stringify({ status }),
    }),

  deleteTask: (id: number) =>
    request<void>(`/tasks/${id}`, { method: 'DELETE' }),
};

export { API_URL };
