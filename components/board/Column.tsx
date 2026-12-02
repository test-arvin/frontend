import { DraggableTaskCard } from '@/components/board/DraggableTaskCard';
import type { Task, TaskStatus } from '@/types/task';

const DOT_STYLES: Record<TaskStatus, string> = {
  TODO: 'bg-slate-400',
  IN_PROGRESS: 'bg-amber-500',
  DONE: 'bg-emerald-500',
};

type ColumnProps = {
  status: TaskStatus;
  label: string;
  tasks: Task[];
  onMove: (taskId: number, status: TaskStatus) => void;
  onEdit: (task: Task) => void;
  onDelete: (task: Task) => void;
};

export function Column({
  status,
  label,
  tasks,
  onMove,
  onEdit,
  onDelete,
}: ColumnProps) {
  const headingId = `column-${status}`;

  return (
    <section
      aria-labelledby={headingId}
      className="flex min-h-[300px] flex-col rounded-2xl border border-slate-200 bg-slate-50/80 p-3"
    >
      <header className="flex items-center gap-2 px-1 pb-1">
        <span className={`h-2 w-2 rounded-full ${DOT_STYLES[status]}`} />
        <h2
          id={headingId}
          className="text-sm font-semibold tracking-tight text-slate-700"
        >
          {label}
        </h2>
        <span
          aria-label={`${tasks.length} tâche${tasks.length > 1 ? 's' : ''}`}
          className="ml-auto rounded-full bg-white px-2 py-0.5 text-xs font-medium text-slate-500 ring-1 ring-slate-200"
        >
          {tasks.length}
        </span>
      </header>

      <div className="mt-2 flex flex-1 flex-col gap-2.5">
        {tasks.length === 0 ? (
          <p className="flex flex-1 items-center justify-center rounded-xl border border-dashed border-slate-200 px-4 py-8 text-center text-xs text-slate-400">
            Aucune tâche dans cette colonne
          </p>
        ) : (
          tasks.map((task) => (
            <DraggableTaskCard
              key={task.id}
              task={task}
              onMove={(nextStatus) => onMove(task.id, nextStatus)}
              onEdit={() => onEdit(task)}
              onDelete={() => onDelete(task)}
            />
          ))
        )}
      </div>
    </section>
  );
}
