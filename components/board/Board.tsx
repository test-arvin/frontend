'use client';

import { useEffect, useState } from 'react';
import {
  DndContext,
  DragOverlay,
  KeyboardSensor,
  MouseSensor,
  TouchSensor,
  closestCorners,
  useSensor,
  useSensors,
  type DragEndEvent,
  type DragStartEvent,
} from '@dnd-kit/core';
import { useShallow } from 'zustand/react/shallow';
import { ConfirmDialog } from '@/components/board/ConfirmDialog';
import { DroppableColumn } from '@/components/board/DroppableColumn';
import { TaskCard } from '@/components/board/TaskCard';
import { TaskFormModal } from '@/components/board/TaskFormModal';
import { Toolbar } from '@/components/board/Toolbar';
import { UserFormModal } from '@/components/board/UserFormModal';
import { useFiltersUrl } from '@/hooks/use-filters-url';
import { selectFilteredTasks } from '@/store/selectors';
import { useTaskStore } from '@/store/task-store';
import { COLUMNS, type Task, type TaskStatus } from '@/types/task';

export function Board() {
  useFiltersUrl();

  const tasks = useTaskStore(useShallow(selectFilteredTasks));
  const isLoading = useTaskStore((state) => state.isLoading);
  const error = useTaskStore((state) => state.error);
  const modalIsOpen = useTaskStore((state) => state.modal.isOpen);
  const userModalIsOpen = useTaskStore((state) => state.userModal.isOpen);
  const fetchInitialData = useTaskStore((state) => state.fetchInitialData);
  const moveTask = useTaskStore((state) => state.moveTask);
  const deleteTask = useTaskStore((state) => state.deleteTask);
  const openCreateModal = useTaskStore((state) => state.openCreateModal);
  const openEditModal = useTaskStore((state) => state.openEditModal);
  const openUserModal = useTaskStore((state) => state.openUserModal);
  const clearError = useTaskStore((state) => state.clearError);

  const [taskToDelete, setTaskToDelete] = useState<Task | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [activeTask, setActiveTask] = useState<Task | null>(null);

  const sensors = useSensors(
    // Souris et trackpad : le glisser démarre après 6 px pour laisser
    // les clics sur les boutons Modifier/Supprimer fonctionner.
    useSensor(MouseSensor, { activationConstraint: { distance: 6 } }),
    // Écrans tactiles : PointerSensor est annulé par le navigateur quand
    // le doigt bouge (défilement). On utilise TouchSensor avec un appui
    // long, qui bloque le défilement seulement une fois le glisser lancé.
    useSensor(TouchSensor, {
      activationConstraint: { delay: 220, tolerance: 8 },
    }),
    useSensor(KeyboardSensor),
  );

  useEffect(() => {
    void fetchInitialData();
  }, [fetchInitialData]);

  const handleDragStart = (event: DragStartEvent) => {
    const task = event.active.data.current?.task as Task | undefined;
    setActiveTask(task ?? null);
  };

  const handleDragEnd = (event: DragEndEvent) => {
    const task = event.active.data.current?.task as Task | undefined;
    const overId = event.over?.id;
    setActiveTask(null);

    if (!task || typeof overId !== 'string') return;

    const status = overId.replace('column-', '') as TaskStatus;
    if (!COLUMNS.some((column) => column.status === status)) return;
    if (task.status === status) return;

    void moveTask(task.id, status);
  };

  const handleConfirmDelete = async () => {
    if (!taskToDelete) return;
    setIsDeleting(true);
    await deleteTask(taskToDelete.id);
    setIsDeleting(false);
    setTaskToDelete(null);
  };

  const showSkeleton = isLoading && tasks.length === 0;

  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-8 sm:px-6 lg:py-10">
      <header className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <h1 className="mt-1 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
            Tableau de tâches
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Organisez l’équipe entre à faire, en cours et terminé.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 self-start">
          <button
            type="button"
            onClick={openCreateModal}
            className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-slate-900 px-4 py-2.5 text-sm font-medium text-white shadow-sm transition hover:bg-slate-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-400 focus-visible:ring-offset-2"
          >
            <span aria-hidden="true" className="text-base leading-none">
              +
            </span>
            Nouvelle tâche
          </button>
          {/* <button
            type="button"
            onClick={openUserModal}
            className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 shadow-sm transition hover:border-slate-300 hover:bg-slate-50 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-400 focus-visible:ring-offset-2"
          >
            <span aria-hidden="true" className="text-base leading-none">
              +
            </span>
            Nouvel utilisateur
          </button> */}
        </div>
      </header>

      <Toolbar />

      {error && (
        <div
          role="alert"
          className="mt-4 flex flex-wrap items-center gap-2 rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-sm text-rose-700"
        >
          <span className="flex-1">{error}</span>
          <button
            type="button"
            onClick={() => void fetchInitialData()}
            className="rounded-md px-2 py-1 text-xs font-medium text-rose-700 underline-offset-2 hover:underline"
          >
            Réessayer
          </button>
          <button
            type="button"
            aria-label="Fermer le message d’erreur"
            onClick={clearError}
            className="rounded-md px-1.5 py-1 text-rose-500 transition hover:bg-rose-100 hover:text-rose-700"
          >
            ✕
          </button>
        </div>
      )}

      {showSkeleton ? (
        <div
          role="status"
          aria-live="polite"
          className="mt-4 grid gap-3 lg:grid-cols-3"
        >
          <span className="sr-only">Chargement des tâches…</span>
          {COLUMNS.map((column) => (
            <div
              key={column.status}
              className="min-h-[300px] animate-pulse rounded-2xl border border-slate-200 bg-slate-50/80 p-3"
            >
              <div className="h-4 w-24 rounded bg-slate-200" />
              <div className="mt-4 space-y-3">
                <div className="h-24 rounded-xl bg-white" />
                <div className="h-24 rounded-xl bg-white/70" />
              </div>
            </div>
          ))}
        </div>
      ) : (
        <DndContext
          sensors={sensors}
          collisionDetection={closestCorners}
          onDragStart={handleDragStart}
          onDragEnd={handleDragEnd}
          onDragCancel={() => setActiveTask(null)}
        >
          <div className="mt-4 grid gap-3 lg:grid-cols-3">
            {COLUMNS.map((column) => (
              <DroppableColumn
                key={column.status}
                status={column.status}
                label={column.label}
                tasks={tasks.filter((task) => task.status === column.status)}
                onEdit={openEditModal}
                onDelete={setTaskToDelete}
              />
            ))}
          </div>

          <DragOverlay dropAnimation={null}>
            {activeTask ? (
              <div className="w-[min(90vw,22rem)] rotate-2 opacity-95">
                <TaskCard
                  task={activeTask}
                  onEdit={() => undefined}
                  onDelete={() => undefined}
                />
              </div>
            ) : null}
          </DragOverlay>
        </DndContext>
      )}

      {modalIsOpen && <TaskFormModal />}

      {userModalIsOpen && <UserFormModal />}

      {taskToDelete && (
        <ConfirmDialog
          title="Supprimer cette tâche ?"
          message={`« ${taskToDelete.title} » sera définitivement supprimée.`}
          confirmLabel="Supprimer"
          isBusy={isDeleting}
          onConfirm={() => void handleConfirmDelete()}
          onCancel={() => setTaskToDelete(null)}
        />
      )}
    </div>
  );
}
