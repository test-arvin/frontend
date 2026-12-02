'use client';

import { useEffect } from 'react';
import { buildFiltersQuery, parseFiltersFromSearch } from '@/lib/filters-url';
import { useTaskStore } from '@/store/task-store';

/**
 * Synchronise les filtres Zustand avec l'URL :
 * - au montage, les paramètres `search` et `assignee` initialisent le store ;
 * - ensuite, chaque changement de filtre réécrit l'URL via `replaceState`
 *   (pas d'entrée d'historique par frappe clavier).
 */
export function useFiltersUrl(): void {
  useEffect(() => {
    const initial = parseFiltersFromSearch(window.location.search);
    useTaskStore.setState({
      search: initial.search,
      assigneeFilter: initial.assigneeId,
    });
  }, []);

  useEffect(() => {
    return useTaskStore.subscribe((state, previous) => {
      if (
        state.search === previous.search &&
        state.assigneeFilter === previous.assigneeFilter
      ) {
        return;
      }

      const query = buildFiltersQuery({
        search: state.search,
        assigneeId: state.assigneeFilter,
      });
      const url = `${window.location.pathname}${query ? `?${query}` : ''}${
        window.location.hash
      }`;

      window.history.replaceState(null, '', url);
    });
  }, []);
}
