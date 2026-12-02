'use client';

import { selectFilteredTasks } from '@/store/selectors';
import { useTaskStore } from '@/store/task-store';

export function Toolbar() {
  const users = useTaskStore((state) => state.users);
  const search = useTaskStore((state) => state.search);
  const assigneeFilter = useTaskStore((state) => state.assigneeFilter);
  const setSearch = useTaskStore((state) => state.setSearch);
  const setAssigneeFilter = useTaskStore((state) => state.setAssigneeFilter);
  const resultCount = useTaskStore(
    (state) => selectFilteredTasks(state).length,
  );

  const isFiltered = search !== '' || assigneeFilter !== null;

  return (
    <div className="mt-5 flex flex-col gap-2 rounded-xl border border-slate-200 bg-white p-2.5 shadow-sm sm:flex-row sm:items-center">
      <div className="relative flex-1">
        <svg
          aria-hidden="true"
          viewBox="0 0 20 20"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.7"
          className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
        >
          <circle cx="9" cy="9" r="5.5" />
          <path d="M13.5 13.5L17 17" />
        </svg>
        <label htmlFor="task-search" className="sr-only">
          Rechercher une tâche par titre
        </label>
        <input
          id="task-search"
          type="search"
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          placeholder="Rechercher une tâche…"
          className="w-full rounded-lg border border-transparent bg-slate-100 py-2 pl-9 pr-3 text-sm text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-indigo-300 focus:bg-white focus:ring-2 focus:ring-indigo-100"
        />
      </div>

      <div className="flex items-center gap-2">
        <label htmlFor="assignee-filter" className="sr-only">
          Filtrer par personne assignée
        </label>
        <select
          id="assignee-filter"
          value={assigneeFilter === null ? '' : String(assigneeFilter)}
          onChange={(event) =>
            setAssigneeFilter(
              event.target.value === '' ? null : Number(event.target.value),
            )
          }
          className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-700 outline-none transition focus:border-indigo-300 focus:ring-2 focus:ring-indigo-100 sm:w-52"
        >
          <option value="">Toutes les personnes</option>
          <option value="0">Sans assigné</option>
          {users.map((user) => (
            <option key={user.id} value={user.id}>
              {user.name}
            </option>
          ))}
        </select>

        <span className="shrink-0 px-1 text-xs tabular-nums text-slate-400">
          {resultCount} tâche{resultCount > 1 ? 's' : ''}
        </span>

        {isFiltered && (
          <button
            type="button"
            onClick={() => {
              setSearch('');
              setAssigneeFilter(null);
            }}
            className="shrink-0 rounded-lg px-2 py-1.5 text-xs font-medium text-slate-500 transition hover:bg-slate-100 hover:text-slate-700"
          >
            Réinitialiser
          </button>
        )}
      </div>
    </div>
  );
}
