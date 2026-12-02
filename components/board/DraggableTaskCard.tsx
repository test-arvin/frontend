'use client';

import { useDraggable } from '@dnd-kit/core';
import type { HTMLAttributes } from 'react';
import { TaskCard } from '@/components/board/TaskCard';
import type { Task, TaskStatus } from '@/types/task';

type DraggableTaskCardProps = {
  task: Task;
  onMove: (status: TaskStatus) => void;
  onEdit: () => void;
  onDelete: () => void;
};

export function DraggableTaskCard(props: DraggableTaskCardProps) {
  const { task, ...cardProps } = props;
  const { attributes, listeners, setNodeRef, isDragging } = useDraggable({
    id: `task-${task.id}`,
    data: { task },
  });

  return (
    <div ref={setNodeRef} className={isDragging ? 'opacity-40' : undefined}>
      <TaskCard
        task={task}
        {...cardProps}
        dragHandleProps={
          { ...attributes, ...listeners } as HTMLAttributes<HTMLButtonElement>
        }
      />
    </div>
  );
}
