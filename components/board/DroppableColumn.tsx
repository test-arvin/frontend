'use client';

import { useDroppable } from '@dnd-kit/core';
import { Column } from '@/components/board/Column';
import type { Task, TaskStatus } from '@/types/task';

type DroppableColumnProps = {
  status: TaskStatus;
  label: string;
  tasks: Task[];
  onMove: (taskId: number, status: TaskStatus) => void;
  onEdit: (task: Task) => void;
  onDelete: (task: Task) => void;
};

export function DroppableColumn({ status, ...columnProps }: DroppableColumnProps) {
  const { setNodeRef, isOver } = useDroppable({
    id: `column-${status}`,
    data: { status },
  });

  return (
    <div
      ref={setNodeRef}
      className={`h-full rounded-2xl transition ${
        isOver ? 'ring-2 ring-indigo-300 ring-offset-2' : ''
      }`}
    >
      <Column status={status} {...columnProps} />
    </div>
  );
}
