import type { Task, TaskStatus } from '@/types/task';
import type { TaskState } from './task-store';

/**
 * Filtre dérivé : la recherche et le filtre d'assigné ne sont jamais
 * stockés une seconde fois dans `tasks`.
 */
export const selectFilteredTasks = (state: TaskState): Task[] => {
  const term = state.search.trim().toLocaleLowerCase('fr');

  return state.tasks.filter((task) => {
    if (state.assigneeFilter === 0 && task.assigneeId !== null) return false;
    if (
      state.assigneeFilter !== null &&
      state.assigneeFilter !== 0 &&
      task.assigneeId !== state.assigneeFilter
    ) {
      return false;
    }

    return !term || task.title.toLocaleLowerCase('fr').includes(term);
  });
};

export const selectTasksByStatus =
  (status: TaskStatus) =>
  (state: TaskState): Task[] =>
    selectFilteredTasks(state).filter((task) => task.status === status);
