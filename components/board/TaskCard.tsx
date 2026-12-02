import { Avatar } from '@/components/ui/Avatar';
import { PriorityBadge } from '@/components/ui/PriorityBadge';
import { COLUMNS, type Task, type TaskStatus } from '@/types/task';

type TaskCardProps = {
  task: Task;
  onMove: (status: TaskStatus) => void;
  onEdit: () => void;
  onDelete: () => void;
};

const STATUS_ORDER = COLUMNS.map((column) => column.status);

export function TaskCard({ task, onMove, onEdit, onDelete }: TaskCardProps) {
  const index = STATUS_ORDER.indexOf(task.status);
  const previous = index > 0 ? STATUS_ORDER[index - 1] : null;
  const next = index < STATUS_ORDER.length - 1 ? STATUS_ORDER[index + 1] : null;

  return (
    <article className="group rounded-xl border border-slate-200 bg-white p-3 shadow-sm transition hover:border-slate-300 hover:shadow-md">
      <div className="flex items-start justify-between gap-2">
        <h3 className="line-clamp-2 text-sm font-semibold leading-snug text-slate-800">
          {task.title}
        </h3>
        <PriorityBadge priority={task.priority} />
      </div>

      {task.description?.trim() && (
        <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-slate-500">
          {task.description}
        </p>
      )}

      <div className="mt-3 flex items-center justify-between gap-2">
        {task.assignee ? (
          <span className="flex min-w-0 items-center gap-1.5">
            <Avatar name={task.assignee.name} />
            <span className="truncate text-xs text-slate-600">
              {task.assignee.name}
            </span>
          </span>
        ) : (
          <span className="text-xs italic text-slate-400">Non assigné</span>
        )}

        <div className="flex items-center gap-0.5">
          <button
            type="button"
            aria-label={`Déplacer « ${task.title} » vers la colonne précédente`}
            onClick={() => previous && onMove(previous)}
            disabled={!previous}
            className="rounded-md p-1.5 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700 disabled:cursor-not-allowed disabled:opacity-30 disabled:hover:bg-transparent"
          >
            ←
          </button>
          <button
            type="button"
            aria-label={`Déplacer « ${task.title} » vers la colonne suivante`}
            onClick={() => next && onMove(next)}
            disabled={!next}
            className="rounded-md p-1.5 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700 disabled:cursor-not-allowed disabled:opacity-30 disabled:hover:bg-transparent"
          >
            →
          </button>
          <button
            type="button"
            aria-label={`Modifier « ${task.title} »`}
            onClick={onEdit}
            className="rounded-md p-1.5 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
          >
            <svg
              aria-hidden="true"
              viewBox="0 0 20 20"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.7"
              className="h-4 w-4"
            >
              <path d="M13.5 3.5l3 3L7 16H4v-3l9.5-9.5z" />
            </svg>
          </button>
          <button
            type="button"
            aria-label={`Supprimer « ${task.title} »`}
            onClick={onDelete}
            className="rounded-md p-1.5 text-slate-400 transition hover:bg-rose-50 hover:text-rose-600"
          >
            <svg
              aria-hidden="true"
              viewBox="0 0 20 20"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.7"
              className="h-4 w-4"
            >
              <path d="M4 6h12M8 6V4h4v2M6 6l.7 10h6.6L14 6M8.5 9v4.5M11.5 9v4.5" />
            </svg>
          </button>
        </div>
      </div>
    </article>
  );
}
