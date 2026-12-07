import { aerisInternalResolveColumnWidth } from '../aeris-column-resize';
import { aerisInternalReorderColumns } from '../aeris-table-pinning';

describe('shared table column operations', () => {
  it('prefers positive measurements and otherwise uses the configured or default width', () => {
    expect(aerisInternalResolveColumnWidth(183.5, '10rem')).toBe(183.5);
    expect(aerisInternalResolveColumnWidth(0, '10rem')).toBe(160);
    expect(aerisInternalResolveColumnWidth(undefined, '120px')).toBe(120);
    expect(aerisInternalResolveColumnWidth(undefined, undefined)).toBe(160);
  });

  const columns = [
    { field: 'name', pinned: 'start' },
    { field: 'team', width: '120px' },
    { field: 'status', width: '130px' },
    { field: 'details', pinned: 'end' },
  ] as const;

  it('reports the original indices and moves columns in either direction without cloning them', () => {
    const moved = aerisInternalReorderColumns(columns, 'team', 'status');
    expect(moved).toEqual({
      columns: [columns[0], columns[2], columns[1], columns[3]],
      fromIndex: 1,
      toIndex: 2,
    });
    expect(moved?.columns[2]).toBe(columns[1]);
    expect(columns.map(({ field }) => field)).toEqual(['name', 'team', 'status', 'details']);
    expect(aerisInternalReorderColumns(moved?.columns ?? [], 'team', 'status')).toEqual({
      columns,
      fromIndex: 2,
      toIndex: 1,
    });
  });

  it('rejects missing targets, no-ops, and moves across pin groups', () => {
    expect(aerisInternalReorderColumns(columns, 'team', 'team')).toBeNull();
    expect(aerisInternalReorderColumns(columns, 'team', 'missing')).toBeNull();
    expect(aerisInternalReorderColumns(columns, 'name', 'team')).toBeNull();
    expect(aerisInternalReorderColumns(columns, 'team', 'details')).toBeNull();
  });
});
