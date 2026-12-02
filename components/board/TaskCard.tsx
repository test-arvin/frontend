import type { HTMLAttributes } from 'react';
import { Avatar } from '@/components/ui/Avatar';
import { PriorityBadge } from '@/components/ui/PriorityBadge';
import type { Task, TaskStatus } from '@/types/task';

const CARD_STYLES: Record<TaskStatus, string> = {
  TODO: 'border-slate-200 bg-slate-50 hover:border-slate-300',
  IN_PROGRESS: 'border-amber-200 bg-amber-50 hover:border-amber-300',
  DONE: 'border-emerald-200 bg-emerald-50 hover:border-emerald-300',
};

type TaskCardProps = {
  task: Task;
  onEdit: () => void;
  onDelete: () => void;
  /** Attributs et écouteurs dnd-kit ; la carte entière sert de poignée. */
  dragProps?: HTMLAttributes<HTMLElement>;
};

export function TaskCard({ task, onEdit, onDelete, dragProps }: TaskCardProps) {
  return (
    <article
      {...dragProps}
      className={`group cursor-grab rounded-xl border p-3 shadow-sm transition hover:shadow-md active:cursor-grabbing ${CARD_STYLES[task.status]}`}
    >
      <div className="flex items-start justify-between gap-2">
        <h3 className="line-clamp-2 flex-1 text-sm font-semibold leading-snug text-slate-800">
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
