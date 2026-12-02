import { PRIORITY_LABELS, type TaskPriority } from '@/types/task';

const STYLES: Record<TaskPriority, string> = {
  LOW: 'border-slate-200 bg-slate-50 text-slate-600',
  MEDIUM: 'border-amber-200 bg-amber-50 text-amber-700',
  HIGH: 'border-rose-200 bg-rose-50 text-rose-700',
};

const DOTS: Record<TaskPriority, string> = {
  LOW: 'bg-slate-400',
  MEDIUM: 'bg-amber-500',
  HIGH: 'bg-rose-500',
};

export function PriorityBadge({ priority }: { priority: TaskPriority }) {
  return (
    <span
      className={`inline-flex shrink-0 items-center gap-1 rounded-full border px-2 py-0.5 text-[11px] font-medium ${STYLES[priority]}`}
    >
      <span className={`h-1.5 w-1.5 rounded-full ${DOTS[priority]}`} />
      {PRIORITY_LABELS[priority]}
    </span>
  );
}
