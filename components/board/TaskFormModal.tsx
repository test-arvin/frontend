'use client';

import { useEffect, useRef, useState } from 'react';
import {
  PRIORITY_LABELS,
  STATUS_LABELS,
  type TaskPriority,
  type TaskStatus,
} from '@/types/task';
import { useTaskStore } from '@/store/task-store';

type FormState = {
  title: string;
  description: string;
  status: TaskStatus;
  priority: TaskPriority;
  assigneeId: string;
};

type FormErrors = Partial<Record<'title' | 'description', string>>;

const inputClass =
  'w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-indigo-300 focus:ring-2 focus:ring-indigo-100';

const labelClass = 'mb-1 block text-xs font-medium text-slate-600';

export function TaskFormModal() {
  const modal = useTaskStore((state) => state.modal);
  const users = useTaskStore((state) => state.users);
  const isSaving = useTaskStore((state) => state.isSaving);
  const error = useTaskStore((state) => state.error);
  const addTask = useTaskStore((state) => state.addTask);
  const updateTask = useTaskStore((state) => state.updateTask);
  const closeModal = useTaskStore((state) => state.closeModal);

  const editing = modal.task;
  const titleRef = useRef<HTMLInputElement>(null);
  const [form, setForm] = useState<FormState>({
    title: '',
    description: '',
    status: 'TODO',
    priority: 'MEDIUM',
    assigneeId: '',
  });
  const [errors, setErrors] = useState<FormErrors>({});

  useEffect(() => {
    if (!modal.isOpen) return;

    setForm({
      title: editing?.title ?? '',
      description: editing?.description ?? '',
      status: editing?.status ?? 'TODO',
      priority: editing?.priority ?? 'MEDIUM',
      assigneeId: editing?.assigneeId ? String(editing.assigneeId) : '',
    });
    setErrors({});
    titleRef.current?.focus();
  }, [modal.isOpen, editing]);

  useEffect(() => {
    if (!modal.isOpen) return;

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') closeModal();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [modal.isOpen, closeModal]);

  if (!modal.isOpen) return null;

  const update = (field: keyof FormState, value: string) =>
    setForm((current) => ({ ...current, [field]: value }));

  const validate = (): boolean => {
    const nextErrors: FormErrors = {};
    const title = form.title.trim();

    if (title.length < 2 || title.length > 120) {
      nextErrors.title = 'Le titre doit contenir entre 2 et 120 caractères.';
    }
    if (form.description.length > 1000) {
      nextErrors.description =
        'La description ne peut pas dépasser 1000 caractères.';
    }

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!validate()) return;

    const description = form.description.trim();
    const payload = {
      title: form.title.trim(),
      description: description === '' ? null : description,
      status: form.status,
      priority: form.priority,
      assigneeId: form.assigneeId === '' ? null : Number(form.assigneeId),
    };

    const success = editing
      ? await updateTask(editing.id, payload)
      : await addTask(payload);

    if (success) closeModal();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-slate-900/40 p-0 backdrop-blur-[1px] sm:items-center sm:p-4"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) closeModal();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="task-modal-title"
        className="max-h-[92vh] w-full max-w-lg overflow-y-auto rounded-t-2xl bg-white p-5 shadow-xl sm:rounded-2xl"
      >
        <div className="flex items-start justify-between gap-4">
          <div>
            <h2
              id="task-modal-title"
              className="text-lg font-semibold text-slate-800"
            >
              {editing ? 'Modifier la tâche' : 'Nouvelle tâche'}
            </h2>
            <p className="mt-0.5 text-xs text-slate-500">
              {editing
                ? 'Mettez à jour les informations puis enregistrez.'
                : 'Décrivez la tâche et choisissez son assigné.'}
            </p>
          </div>
          <button
            type="button"
            aria-label="Fermer"
            onClick={closeModal}
            className="rounded-lg p-1.5 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
          >
            <svg
              aria-hidden="true"
              viewBox="0 0 20 20"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
              className="h-5 w-5"
            >
              <path d="M5 5l10 10M15 5L5 15" />
            </svg>
          </button>
        </div>

        <form className="mt-5 space-y-4" onSubmit={handleSubmit} noValidate>
          <div>
            <label htmlFor="task-title" className={labelClass}>
              Titre <span className="text-rose-500">*</span>
            </label>
            <input
              ref={titleRef}
              id="task-title"
              name="title"
              value={form.title}
              onChange={(event) => update('title', event.target.value)}
              maxLength={120}
              placeholder="Ex. Préparer la démo du sprint"
              aria-invalid={Boolean(errors.title)}
              aria-describedby={errors.title ? 'task-title-error' : undefined}
              className={inputClass}
            />
            {errors.title && (
              <p
                id="task-title-error"
                role="alert"
                className="mt-1 text-xs text-rose-600"
              >
                {errors.title}
              </p>
            )}
          </div>

          <div>
            <label htmlFor="task-description" className={labelClass}>
              Description
            </label>
            <textarea
              id="task-description"
              name="description"
              value={form.description}
              onChange={(event) => update('description', event.target.value)}
              rows={3}
              maxLength={1000}
              placeholder="Détails utiles pour la personne assignée…"
              aria-invalid={Boolean(errors.description)}
              aria-describedby={
                errors.description ? 'task-description-error' : undefined
              }
              className={`${inputClass} resize-y`}
            />
            <div className="mt-1 flex items-center justify-between">
              {errors.description ? (
                <p
                  id="task-description-error"
                  role="alert"
                  className="text-xs text-rose-600"
                >
                  {errors.description}
                </p>
              ) : (
                <span />
              )}
              <span className="text-[11px] tabular-nums text-slate-400">
                {form.description.length}/1000
              </span>
            </div>
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label htmlFor="task-status" className={labelClass}>
                Statut
              </label>
              <select
                id="task-status"
                value={form.status}
                onChange={(event) => update('status', event.target.value)}
                className={inputClass}
              >
                {(Object.keys(STATUS_LABELS) as TaskStatus[]).map((status) => (
                  <option key={status} value={status}>
                    {STATUS_LABELS[status]}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="task-priority" className={labelClass}>
                Priorité
              </label>
              <select
                id="task-priority"
                value={form.priority}
                onChange={(event) => update('priority', event.target.value)}
                className={inputClass}
              >
                {(Object.keys(PRIORITY_LABELS) as TaskPriority[]).map(
                  (priority) => (
                    <option key={priority} value={priority}>
                      {PRIORITY_LABELS[priority]}
                    </option>
                  ),
                )}
              </select>
            </div>
          </div>

          <div>
            <label htmlFor="task-assignee" className={labelClass}>
              Personne assignée
            </label>
            <select
              id="task-assignee"
              value={form.assigneeId}
              onChange={(event) => update('assigneeId', event.target.value)}
              className={inputClass}
            >
              <option value="">Non assignée</option>
              {users.map((user) => (
                <option key={user.id} value={user.id}>
                  {user.name}
                </option>
              ))}
            </select>
          </div>

          {error && (
            <p role="alert" className="text-xs text-rose-600">
              {error}
            </p>
          )}

          <div className="flex justify-end gap-2 border-t border-slate-100 pt-4">
            <button
              type="button"
              onClick={closeModal}
              className="rounded-lg px-4 py-2 text-sm font-medium text-slate-600 transition hover:bg-slate-100"
            >
              Annuler
            </button>
            <button
              type="submit"
              disabled={isSaving}
              className="rounded-lg bg-slate-900 px-4 py-2 text-sm font-medium text-white transition hover:bg-slate-700 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {isSaving
                ? 'Enregistrement…'
                : editing
                  ? 'Enregistrer'
                  : 'Créer la tâche'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
