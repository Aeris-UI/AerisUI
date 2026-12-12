/** Named placeholders or a formatter receiving unformatted values. */
export type AerisMessage<T> = string | ((params: Readonly<T>) => string);

/** All groups and keys are optional. Missing translations fall back to English. */
export interface AerisMessages {
  readonly common?: {
    readonly close?: string;
    readonly cancel?: string;
    readonly clear?: string;
    readonly search?: string;
    readonly loading?: string;
    readonly optional?: string;
    readonly confirm?: string;
    readonly remove?: string;
    readonly noOptions?: string;
    readonly noMatches?: string;
    readonly expand?: string;
    readonly collapse?: string;
  };
  readonly multiSelect?: {
    readonly placeholder?: string;
    readonly listboxAriaLabel?: string;
    readonly selectedItemsLabel?: AerisMessage<{ count: number }>;
    readonly selectionLimitMessage?: string;
    readonly selectAllLabel?: string;
    readonly clearButtonAriaLabel?: string;
    readonly filterPlaceholder?: string;
    readonly filterAriaLabel?: string;
    readonly filterClearAriaLabel?: string;
    readonly emptyMessage?: string;
    readonly emptyFilterMessage?: string;
    readonly loadingMessage?: string;
    readonly removeItem?: AerisMessage<{ label: string }>;
  };
  readonly paginator?: {
    readonly ariaLabel?: string;
    readonly rowsPerPageLabel?: string;
    readonly firstAriaLabel?: string;
    readonly previousAriaLabel?: string;
    readonly nextAriaLabel?: string;
    readonly lastAriaLabel?: string;
    readonly currentPageReportTemplate?: AerisMessage<{
      first: number;
      last: number;
      totalRecords: number;
      currentPage: number;
      totalPages: number;
    }>;
    readonly pageAriaLabel?: AerisMessage<{ page: number }>;
  };
  readonly select?: {
    readonly placeholder?: string;
    readonly listboxAriaLabel?: string;
    readonly filterPlaceholder?: string;
    readonly filterAriaLabel?: string;
    readonly filterClearAriaLabel?: string;
    readonly emptyMessage?: string;
    readonly emptyFilterMessage?: string;
    readonly clearButtonAriaLabel?: string;
    readonly loadingMessage?: string;
  };
}
