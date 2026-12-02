import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import type { Task } from '@/types/task';
import { TaskCard } from './TaskCard';

const task: Task = {
  id: 3,
  title: 'Corriger le bug de connexion',
  description: 'Le formulaire ne renvoie pas les bons identifiants.',
  status: 'TODO',
  priority: 'HIGH',
  assigneeId: 1,
  assignee: {
    id: 1,
    name: 'Awa Rakoto',
    email: 'awa.rakoto@arvin.dev',
    createdAt: '2026-01-01T00:00:00.000Z',
  },
  createdAt: '2026-01-01T00:00:00.000Z',
  updatedAt: '2026-01-01T00:00:00.000Z',
};

describe('TaskCard', () => {
  it('affiche la tâche et déclenche les actions attendues', async () => {
    const user = userEvent.setup();
    const onEdit = vi.fn();
    const onDelete = vi.fn();

    render(<TaskCard task={task} onEdit={onEdit} onDelete={onDelete} />);

    expect(
      screen.getByRole('heading', { name: task.title }),
    ).toBeInTheDocument();
    expect(screen.getByText('Haute')).toBeInTheDocument();
    expect(screen.getByText('Awa Rakoto')).toBeInTheDocument();
    expect(
      screen.getByText(/Le formulaire ne renvoie pas/),
    ).toBeInTheDocument();

    expect(
      screen.queryByRole('button', { name: /vers la colonne/ }),
    ).not.toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: /Modifier/ }));
    expect(onEdit).toHaveBeenCalledTimes(1);

    await user.click(screen.getByRole('button', { name: /Supprimer/ }));
    expect(onDelete).toHaveBeenCalledTimes(1);
  });
});
