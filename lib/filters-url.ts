export type UrlFilters = {
  search: string;
  assigneeId: number | null;
};

const MAX_SEARCH_LENGTH = 120;

/**
 * Lit les filtres depuis une query string (`?search=démo&assignee=2`).
 * Les valeurs invalides sont ignorées.
 */
export function parseFiltersFromSearch(search: string): UrlFilters {
  const params = new URLSearchParams(search);
  const term = params.get('search')?.slice(0, MAX_SEARCH_LENGTH) ?? '';
  const rawAssignee = params.get('assignee');

  const assigneeId =
    rawAssignee !== null && /^\d+$/.test(rawAssignee)
      ? Number(rawAssignee)
      : null;

  return {
    search: term.trim(),
    assigneeId:
      assigneeId !== null && Number.isSafeInteger(assigneeId)
        ? assigneeId
        : null,
  };
}

/**
 * Construit la query string des filtres. Une valeur vide ou `null`
 * disparaît de l'URL, ce qui garde des liens courts et propres.
 */
export function buildFiltersQuery(filters: UrlFilters): string {
  const params = new URLSearchParams();
  const search = filters.search.trim();

  if (search) params.set('search', search);
  if (filters.assigneeId !== null) {
    params.set('assignee', String(filters.assigneeId));
  }

  return params.toString();
}
