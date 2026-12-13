export const treeMessages = {
  ariaLabel: 'Tree',
  filterPlaceholder: 'Search tree',
  filterAriaLabel: 'Search tree',
  filterClearAriaLabel: 'Clear search',
  emptyMessage: 'No tree nodes available',
  emptyFilterMessage: 'No matching nodes',
  loadingMessage: 'Loading tree',
  moving: 'Moving {label}.',
  before: '{source} moved before {target}.',
  inside: '{source} moved inside {target}.',
  after: '{source} moved after {target}.',
  reorderHelp:
    'Reorder the focused node with Alt plus Arrow Up or Arrow Down. Use Alt plus Arrow Right to move it into the previous branch, or Alt plus Arrow Left to move it out of its parent.',
} as const;
