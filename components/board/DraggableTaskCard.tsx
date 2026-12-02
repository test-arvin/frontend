'use client';

import { useDraggable } from '@dnd-kit/core';
import type { HTMLAttributes } from 'react';
import { TaskCard } from '@/components/board/TaskCard';
import type { Task } from '@/types/task';

type DraggableTaskCardProps = {
  task: Task;
  onEdit: () => void;
  onDelete: () => void;
};

export function DraggableTaskCard({ task, ...cardProps }: DraggableTaskCardProps) {
  const { attributes, listeners, setNodeRef, isDragging } = useDraggable({
    id: `task-${task.id}`,
    data: { task },
  });

  return (
    <div ref={setNodeRef} className={isDragging ? 'opacity-40' : undefined}>
      <TaskCard
        task={task}
        {...cardProps}
        dragProps={
          {
            ...attributes,
            // La carte reste un <article> : role="button" masquerait ses
            // boutons Modifier/Supprimer aux lecteurs d'écran.
            role: undefined,
            ...listeners,
          } as HTMLAttributes<HTMLElement>
        }
      />
    </div>
  );
}
