import type { AerisOverlayCollisionPadding } from '@aeris-ui/core';

/** Presentation settings shared by the built-in Table and TreeTable paginators. */
export interface AerisPaginatorOptions {
  readonly viewportMargin?: number | AerisOverlayCollisionPadding;
  readonly rowsPerPageLabel?: string;
  readonly rowsPerPageLabelVisibility?: 'auto' | 'always' | 'never';
  readonly showCurrentPageReport?: boolean;
  readonly showFirstLastButtons?: boolean;
  readonly responsive?: boolean;
  readonly currentPageReportTemplate?: string;
  readonly firstAriaLabel?: string;
  readonly previousAriaLabel?: string;
  readonly nextAriaLabel?: string;
  readonly lastAriaLabel?: string;
  readonly pageAriaLabel?: string;
}

/** @internal */
export const aerisInternalPaginatorDefaults: Required<AerisPaginatorOptions> = {
  viewportMargin: 8,
  rowsPerPageLabel: 'Rows per page',
  rowsPerPageLabelVisibility: 'auto',
  showCurrentPageReport: true,
  showFirstLastButtons: true,
  responsive: true,
  currentPageReportTemplate: '{first}–{last} of {totalRecords}',
  firstAriaLabel: 'First page',
  previousAriaLabel: 'Previous page',
  nextAriaLabel: 'Next page',
  lastAriaLabel: 'Last page',
  pageAriaLabel: 'Page {page}',
};

/** Keep the requested offset unless it falls outside the available local records. */
export function aerisInternalPageStart(first: number, rows: number, total: number): number {
  if (first < total) return Math.max(0, first);
  const size = Math.max(1, rows);
  return Math.max(0, Math.ceil(total / size) - 1) * size;
}
