import { describe, expect, it } from 'vitest';
import { buildFiltersQuery, parseFiltersFromSearch } from './filters-url';

describe('filters-url', () => {
  it('lit la recherche et l’assigné depuis la query string', () => {
    expect(parseFiltersFromSearch('?search=d%C3%A9mo&assignee=3')).toEqual({
      search: 'démo',
      assigneeId: 3,
    });
  });

  it('ignore les valeurs invalides', () => {
    expect(parseFiltersFromSearch('?search=&assignee=abc')).toEqual({
      search: '',
      assigneeId: null,
    });
    expect(parseFiltersFromSearch('?assignee=-1')).toEqual({
      search: '',
      assigneeId: null,
    });
  });

  it('construit une query string courte, en conservant « sans assigné » (0)', () => {
    expect(buildFiltersQuery({ search: '', assigneeId: null })).toBe('');
    expect(buildFiltersQuery({ search: '  démo  ', assigneeId: 0 })).toBe(
      'search=d%C3%A9mo&assignee=0',
    );
  });
});
