'use client';

import { useEffect, useRef, useState } from 'react';
import { useTaskStore } from '@/store/task-store';

type FormState = {
  name: string;
  email: string;
};

type FormErrors = Partial<Record<keyof FormState, string>>;

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const inputClass =
  'w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-indigo-300 focus:ring-2 focus:ring-indigo-100';

const labelClass = 'mb-1 block text-xs font-medium text-slate-600';

export function UserFormModal() {
  const isSaving = useTaskStore((state) => state.isSaving);
  const error = useTaskStore((state) => state.error);
  const addUser = useTaskStore((state) => state.addUser);
  const closeUserModal = useTaskStore((state) => state.closeUserModal);

  const nameRef = useRef<HTMLInputElement>(null);
  const [form, setForm] = useState<FormState>({ name: '', email: '' });
  const [errors, setErrors] = useState<FormErrors>({});

  useEffect(() => {
    nameRef.current?.focus();
  }, []);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') closeUserModal();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [closeUserModal]);

  const update = (field: keyof FormState, value: string) =>
    setForm((current) => ({ ...current, [field]: value }));

  const validate = (): boolean => {
    const nextErrors: FormErrors = {};
    const name = form.name.trim();
    const email = form.email.trim();

    if (name.length < 2 || name.length > 80) {
      nextErrors.name = 'Le nom doit contenir entre 2 et 80 caractères.';
    }
    if (email.length > 120 || !EMAIL_PATTERN.test(email)) {
      nextErrors.email = "L'adresse e-mail n'est pas valide.";
    }

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!validate()) return;

    const success = await addUser({
      name: form.name.trim(),
      email: form.email.trim(),
    });

    if (success) closeUserModal();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-slate-900/40 p-0 backdrop-blur-[1px] sm:items-center sm:p-4"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) closeUserModal();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="user-modal-title"
        className="max-h-[92vh] w-full max-w-md overflow-y-auto rounded-t-2xl bg-white p-5 shadow-xl sm:rounded-2xl"
      >
        <div className="flex items-start justify-between gap-4">
          <div>
            <h2
              id="user-modal-title"
              className="text-lg font-semibold text-slate-800"
            >
              Nouvel utilisateur
            </h2>
            <p className="mt-0.5 text-xs text-slate-500">
              Le membre pourra ensuite être assigné aux tâches.
            </p>
          </div>
          <button
            type="button"
            aria-label="Fermer"
            onClick={closeUserModal}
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
            <label htmlFor="user-name" className={labelClass}>
              Nom <span className="text-rose-500">*</span>
            </label>
            <input
              ref={nameRef}
              id="user-name"
              name="name"
              value={form.name}
              onChange={(event) => update('name', event.target.value)}
              maxLength={80}
              autoComplete="name"
              placeholder="Ex. Awa Rakoto"
              aria-invalid={Boolean(errors.name)}
              aria-describedby={errors.name ? 'user-name-error' : undefined}
              className={inputClass}
            />
            {errors.name && (
              <p
                id="user-name-error"
                role="alert"
                className="mt-1 text-xs text-rose-600"
              >
                {errors.name}
              </p>
            )}
          </div>

          <div>
            <label htmlFor="user-email" className={labelClass}>
              Adresse e-mail <span className="text-rose-500">*</span>
            </label>
            <input
              id="user-email"
              name="email"
              type="email"
              value={form.email}
              onChange={(event) => update('email', event.target.value)}
              maxLength={120}
              autoComplete="email"
              placeholder="prenom.nom@arvin.dev"
              aria-invalid={Boolean(errors.email)}
              aria-describedby={errors.email ? 'user-email-error' : undefined}
              className={inputClass}
            />
            {errors.email && (
              <p
                id="user-email-error"
                role="alert"
                className="mt-1 text-xs text-rose-600"
              >
                {errors.email}
              </p>
            )}
          </div>

          {error && (
            <p role="alert" className="text-xs text-rose-600">
              {error}
            </p>
          )}

          <div className="flex justify-end gap-2 border-t border-slate-100 pt-4">
            <button
              type="button"
              onClick={closeUserModal}
              className="rounded-lg px-4 py-2 text-sm font-medium text-slate-600 transition hover:bg-slate-100"
            >
              Annuler
            </button>
            <button
              type="submit"
              disabled={isSaving}
              className="rounded-lg bg-slate-900 px-4 py-2 text-sm font-medium text-white transition hover:bg-slate-700 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {isSaving ? 'Enregistrement…' : "Ajouter l'utilisateur"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
