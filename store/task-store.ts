import { create } from 'zustand';
import { api } from '@/lib/api';
import type {
  CreateTaskInput,
  CreateUserInput,
  Task,
  TaskStatus,
  UpdateTaskInput,
  User,
} from '@/types/task';

type TaskModal = {
  isOpen: boolean;
  task: Task | null;
};

export interface TaskState {
  tasks: Task[];
  users: User[];
  isLoading: boolean;
  isSaving: boolean;
  error: string | null;
  search: string;
  /** `null` = tous, `0` = sans assigné, sinon l'id de l'utilisateur. */
  assigneeFilter: number | null;
  modal: TaskModal;
  userModal: { isOpen: boolean };

  fetchInitialData: () => Promise<void>;
  fetchTasks: () => Promise<void>;
  addTask: (input: CreateTaskInput) => Promise<boolean>;
  updateTask: (id: number, input: UpdateTaskInput) => Promise<boolean>;
  assignTask: (id: number, assigneeId: number | null) => Promise<boolean>;
  moveTask: (id: number, status: TaskStatus) => Promise<boolean>;
  deleteTask: (id: number) => Promise<boolean>;
  addUser: (input: CreateUserInput) => Promise<boolean>;

  setSearch: (search: string) => void;
  setAssigneeFilter: (assigneeId: number | null) => void;
  openCreateModal: () => void;
  openEditModal: (task: Task) => void;
  closeModal: () => void;
  openUserModal: () => void;
  closeUserModal: () => void;
  clearError: () => void;
}

const toMessage = (error: unknown): string =>
  error instanceof Error ? error.message : 'Une erreur inattendue est survenue.';

const replaceTask = (tasks: Task[], next: Task): Task[] =>
  tasks.map((task) => (task.id === next.id ? next : task));

export const useTaskStore = create<TaskState>()((set, get) => ({
  tasks: [],
  users: [],
  isLoading: false,
  isSaving: false,
  error: null,
  search: '',
  assigneeFilter: null,
  modal: { isOpen: false, task: null },
  userModal: { isOpen: false },

  fetchInitialData: async () => {
    set({ isLoading: true, error: null });
    try {
      const [users, tasks] = await Promise.all([
        api.getUsers(),
        api.getTasks(),
      ]);
      set({ users, tasks, isLoading: false });
    } catch (error) {
      set({ error: toMessage(error), isLoading: false });
    }
  },

  fetchTasks: async () => {
    set({ isLoading: true, error: null });
    try {
      const tasks = await api.getTasks();
      set({ tasks, isLoading: false });
    } catch (error) {
      set({ error: toMessage(error), isLoading: false });
    }
  },

  addTask: async (input) => {
    set({ isSaving: true, error: null });
    try {
      const created = await api.createTask(input);
      set((state) => ({
        tasks: [...state.tasks, created],
        isSaving: false,
        modal: { isOpen: false, task: null },
      }));
      return true;
    } catch (error) {
      set({ error: toMessage(error), isSaving: false });
      return false;
    }
  },

  updateTask: async (id, input) => {
    set({ isSaving: true, error: null });
    try {
      const updated = await api.updateTask(id, input);
      set((state) => ({
        tasks: replaceTask(state.tasks, updated),
        isSaving: false,
        modal: { isOpen: false, task: null },
      }));
      return true;
    } catch (error) {
      set({ error: toMessage(error), isSaving: false });
      return false;
    }
  },

  assignTask: async (id, assigneeId) => {
    const task = get().tasks.find((item) => item.id === id);
    if (!task) return false;

    const previous = { assigneeId: task.assigneeId, assignee: task.assignee };
    const assignee =
      assigneeId === null
        ? null
        : (get().users.find((user) => user.id === assigneeId) ?? null);

    set((state) => ({
      error: null,
      tasks: replaceTask(state.tasks, { ...task, assigneeId, assignee }),
    }));

    try {
      const updated = await api.updateTask(id, { assigneeId });
      set((state) => ({ tasks: replaceTask(state.tasks, updated) }));
      return true;
    } catch (error) {
      set((state) => ({
        error: toMessage(error),
        tasks: replaceTask(state.tasks, { ...task, ...previous }),
      }));
      return false;
    }
  },

  moveTask: async (id, status) => {
    const task = get().tasks.find((item) => item.id === id);
    if (!task || task.status === status) return false;

    set((state) => ({
      error: null,
      tasks: replaceTask(state.tasks, { ...task, status }),
    }));

    try {
      const updated = await api.updateTaskStatus(id, status);
      set((state) => ({ tasks: replaceTask(state.tasks, updated) }));
      return true;
    } catch (error) {
      set((state) => ({
        error: toMessage(error),
        tasks: replaceTask(state.tasks, task),
      }));
      return false;
    }
  },

  deleteTask: async (id) => {
    const previousTasks = get().tasks;
    set((state) => ({
      error: null,
      tasks: state.tasks.filter((task) => task.id !== id),
    }));

    try {
      await api.deleteTask(id);
      return true;
    } catch (error) {
      set({ error: toMessage(error), tasks: previousTasks });
      return false;
    }
  },

  addUser: async (input) => {
    set({ isSaving: true, error: null });
    try {
      const created = await api.createUser(input);
      set((state) => ({
        users: [...state.users, created].sort((a, b) =>
          a.name.localeCompare(b.name),
        ),
        isSaving: false,
        userModal: { isOpen: false },
      }));
      return true;
    } catch (error) {
      set({ error: toMessage(error), isSaving: false });
      return false;
    }
  },

  setSearch: (search) => set({ search }),
  setAssigneeFilter: (assigneeFilter) => set({ assigneeFilter }),
  openCreateModal: () => set({ modal: { isOpen: true, task: null } }),
  openEditModal: (task) => set({ modal: { isOpen: true, task } }),
  closeModal: () => set({ modal: { isOpen: false, task: null } }),
  openUserModal: () => set({ userModal: { isOpen: true }, error: null }),
  closeUserModal: () => set({ userModal: { isOpen: false } }),
  clearError: () => set({ error: null }),
}));
