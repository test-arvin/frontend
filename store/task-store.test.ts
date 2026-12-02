import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { Task, User } from '@/types/task';
import { selectFilteredTasks } from './selectors';
import { useTaskStore } from './task-store';

vi.mock('@/lib/api', () => ({
  api: {
    getUsers: vi.fn(),
    getTasks: vi.fn(),
    createTask: vi.fn(),
    updateTask: vi.fn(),
    updateTaskStatus: vi.fn(),
    deleteTask: vi.fn(),
  },
}));

import { api } from '@/lib/api';

const user: User = {
  id: 1,
  name: 'Awa Rakoto',
  email: 'awa.rakoto@arvin.dev',
  createdAt: '2026-01-01T00:00:00.000Z',
};

const task: Task = {
  id: 10,
  title: 'Préparer la démo',
  description: 'Montrer le tableau',
  status: 'TODO',
  priority: 'HIGH',
  assigneeId: 1,
  assignee: user,
  createdAt: '2026-01-01T00:00:00.000Z',
  updatedAt: '2026-01-01T00:00:00.000Z',
};

beforeEach(() => {
  vi.clearAllMocks();
  useTaskStore.setState({
    tasks: [],
    users: [],
    isLoading: false,
    isSaving: false,
    error: null,
    search: '',
    assigneeFilter: null,
    modal: { isOpen: false, task: null },
  });
});

describe('useTaskStore', () => {
  it('charge les utilisateurs et les tâches', async () => {
    vi.mocked(api.getUsers).mockResolvedValue([user]);
    vi.mocked(api.getTasks).mockResolvedValue([task]);

    await useTaskStore.getState().fetchInitialData();

    expect(useTaskStore.getState().users).toEqual([user]);
    expect(useTaskStore.getState().tasks).toEqual([task]);
    expect(useTaskStore.getState().isLoading).toBe(false);
    expect(useTaskStore.getState().error).toBeNull();
  });

  it('déplace une tâche de façon optimiste avant la réponse API', async () => {
    useTaskStore.setState({ tasks: [task] });
    let resolveRequest: (value: Task) => void = () => {};
    vi.mocked(api.updateTaskStatus).mockReturnValue(
      new Promise((resolve) => {
        resolveRequest = resolve;
      }),
    );

    const pending = useTaskStore.getState().moveTask(10, 'IN_PROGRESS');

    expect(useTaskStore.getState().tasks[0].status).toBe('IN_PROGRESS');

    resolveRequest({ ...task, status: 'IN_PROGRESS' });
    const success = await pending;

    expect(success).toBe(true);
    expect(useTaskStore.getState().tasks[0].status).toBe('IN_PROGRESS');
  });

  it("revient à l'état précédent si le déplacement échoue", async () => {
    useTaskStore.setState({ tasks: [task] });
    vi.mocked(api.updateTaskStatus).mockRejectedValue(
      new Error('API indisponible'),
    );

    const success = await useTaskStore.getState().moveTask(10, 'DONE');

    expect(success).toBe(false);
    expect(useTaskStore.getState().tasks[0].status).toBe('TODO');
    expect(useTaskStore.getState().error).toBe('API indisponible');
  });

  it('assigne une tâche en mettant à jour la carte', async () => {
    useTaskStore.setState({ tasks: [task], users: [user] });
    vi.mocked(api.updateTask).mockResolvedValue({
      ...task,
      assigneeId: null,
      assignee: null,
    });

    await useTaskStore.getState().assignTask(10, null);

    expect(api.updateTask).toHaveBeenCalledWith(10, { assigneeId: null });
    expect(useTaskStore.getState().tasks[0].assignee).toBeNull();
  });

  it('dérive la liste filtrée sans modifier les tâches stockées', () => {
    const secondTask: Task = {
      ...task,
      id: 11,
      title: 'Écrire le compte rendu',
      assigneeId: null,
      assignee: null,
    };
    useTaskStore.setState({ tasks: [task, secondTask], search: 'démo' });

    expect(selectFilteredTasks(useTaskStore.getState())).toEqual([task]);

    useTaskStore.setState({ search: '', assigneeFilter: 0 });
    expect(selectFilteredTasks(useTaskStore.getState())).toEqual([secondTask]);
  });
});
