import { DOCUMENT, NgTemplateOutlet } from '@angular/common';
import {
  Component,
  DestroyRef,
  Directive,
  ElementRef,
  Injector,
  TemplateRef,
  booleanAttribute,
  afterNextRender,
  computed,
  effect,
  contentChild,
  inject,
  input,
  model,
  output,
  signal,
  untracked,
} from '@angular/core';
import {
  AerisPaginator,
  aerisInternalPageStart,
  aerisInternalPaginatorDefaults,
  type AerisPaginatorOptions,
  type AerisPaginatorPageEvent,
} from '@aeris-ui/core/paginator';
import { AerisCheckbox } from '@aeris-ui/core/checkbox';
import { AerisContextMenu, AerisContextMenuItemTemplate } from '@aeris-ui/core/context-menu';
import { AerisTooltip } from '@aeris-ui/core/tooltip';
import {
  ɵaerisMessages,
  ɵAerisIcon,
  ɵAerisCellEditor,
  ɵAerisTablePinning,
  aerisInternalOrderPinnedColumns,
  aerisInternalOrderPinnedRows,
  aerisInternalPinnedRowSides,
  aerisInternalReorderColumns,
  type AerisTableColumnPin,
  type AerisTablePinnedRows,
  type AerisCellEditor,
  aerisInternalApplyMeasuredColumnWidths,
  aerisInternalClampColumnResizeDelta,
  aerisInternalColumnResizeDirection,
  aerisInternalColumnSeparatorValues,
  aerisInternalListenForColumnResize,
  aerisInternalMeasureColumnWidths,
  aerisInternalPixelWidth,
  aerisInternalResolveColumnWidth,
  aerisInternalSetColumnPairWidths,
  aerisInternalCreateFrameScheduler,
  type AerisAppendTo,
} from '@aeris-ui/core';
import { tableMessages } from './aeris-table.messages';

export type AerisTableSize = 'sm' | 'md' | 'lg';
export type AerisTableSortDirection = 'asc' | 'desc';
export type AerisTableSelectionMode = 'single' | 'multiple';
export type AerisTableSelectionControl = 'row' | 'control';
export type AerisTableResponsiveMode = 'scroll' | 'stack';
export type AerisTableData = Record<string, unknown>;
export type AerisTableCellEditable = (
  row: AerisTableData,
  column: AerisTableColumn,
) => boolean | undefined;
export type AerisTableCsvRows = 'all' | 'filtered' | 'page';
export type AerisTableContextMenuDisabled =
  boolean | ((row: AerisTableData, rowIndex: number) => boolean);
export type AerisTableRowReorderDisabled =
  boolean | ((row: AerisTableData, rowIndex: number) => boolean);

export interface AerisTableRowReorderEvent {
  readonly originalEvent: Event | null;
  readonly row: AerisTableData;
  readonly key: string;
  readonly fromIndex: number;
  readonly toIndex: number;
  readonly data: readonly AerisTableData[];
}
export type AerisTableColumnFilterPlaceholder =
  string | Readonly<Record<string, string>> | ((column: AerisTableColumn) => string);

export interface AerisTableColumn {
  readonly field: string;
  readonly header: string;
  readonly sortable?: boolean;
  readonly filterable?: boolean;
  readonly editable?: boolean;
  readonly pinned?: AerisTableColumnPin;
  readonly width?: string;
  readonly align?: 'start' | 'center' | 'end';
}

export interface AerisTableSort {
  readonly field: string;
  readonly direction: AerisTableSortDirection;
}

export interface AerisTableSortEvent {
  readonly originalEvent: Event;
  readonly sort: AerisTableSort | null;
}

export interface AerisTablePageEvent {
  readonly first: number;
  readonly rows: number;
  readonly page: number;
  readonly pageCount: number;
}

export interface AerisTableFilterEvent {
  readonly originalEvent: Event | null;
  readonly filterValue: string;
  readonly columnFilters: Readonly<Record<string, string>>;
  readonly rows: readonly AerisTableData[];
}

export interface AerisTableCellEditEvent {
  readonly originalEvent: Event;
  readonly row: AerisTableData;
  readonly field: string;
  readonly value: unknown;
}

export interface AerisTableCellEditStartEvent {
  readonly originalEvent: Event;
  readonly row: AerisTableData;
  readonly field: string;
  readonly value: unknown;
}

export interface AerisTableColumnResizeEvent {
  readonly originalEvent: Event;
  readonly field: string;
  readonly width: string;
  readonly columns: readonly AerisTableColumn[];
}

export interface AerisTableColumnReorderEvent {
  readonly originalEvent: Event;
  readonly field: string;
  readonly fromIndex: number;
  readonly toIndex: number;
  readonly columns: readonly AerisTableColumn[];
}

export interface AerisTableSelectionEvent {
  readonly originalEvent: Event;
  readonly keys: readonly string[];
  readonly row: AerisTableData;
}

export interface AerisTableContextMenuEvent {
  readonly originalEvent: MouseEvent;
  readonly row: AerisTableData;
  readonly rowIndex: number;
  readonly key: string;
}

export interface AerisTableToggleRowsEvent {
  readonly originalEvent: Event;
  readonly keys: readonly string[];
  readonly rows: readonly AerisTableData[];
  readonly checked: boolean;
}

export interface AerisTableLazyLoadEvent {
  readonly first: number;
  readonly rows: number;
  readonly sort: AerisTableSort | null;
  readonly filterValue: string;
  readonly columnFilters: Readonly<Record<string, string>>;
}

export interface AerisTableState {
  readonly first: number;
  readonly rows: number;
  readonly sort: AerisTableSort | null;
  readonly filterValue: string;
  readonly columnFilters: Readonly<Record<string, string>>;
  readonly selectedKeys: readonly string[];
  readonly expandedKeys: readonly string[];
}

export interface AerisTableCsvExportOptions {
  readonly filename?: string;
  readonly separator?: string;
  readonly includeHeaders?: boolean;
  readonly rows?: AerisTableCsvRows;
  readonly download?: boolean;
}

interface TableResizeState {
  readonly field: string;
  readonly adjacentField: string;
  readonly startX: number;
  readonly startWidth: number;
  readonly startAdjacentWidth: number;
  readonly direction: 1 | -1;
}

export interface AerisTableCsvExportEvent {
  readonly csv: string;
  readonly rows: readonly AerisTableData[];
  readonly options: Required<AerisTableCsvExportOptions>;
}

interface AerisTableHeaderContext {
  readonly $implicit: AerisTableColumn;
  readonly column: AerisTableColumn;
}

interface AerisTableCellContext {
  readonly $implicit: unknown;
  readonly value: unknown;
  readonly row: AerisTableData;
  readonly column: AerisTableColumn;
  readonly rowIndex: number;
}

export interface AerisTableEditorContext {
  readonly $implicit: AerisCellEditor;
  readonly editor: AerisCellEditor;
  readonly row: AerisTableData;
  readonly column: AerisTableColumn;
  readonly rowIndex: number;
}

@Directive({ selector: 'ng-template[aerisTableEditor]' })
export class AerisTableEditorTemplate {
  readonly template = inject<TemplateRef<AerisTableEditorContext>>(TemplateRef);
  static ngTemplateContextGuard(
    _directive: AerisTableEditorTemplate,
    context: unknown,
  ): context is AerisTableEditorContext {
    return true;
  }
}

interface AerisTableRowExpansionContext {
  readonly $implicit: AerisTableData;
  readonly row: AerisTableData;
  readonly rowIndex: number;
}

export interface AerisTableSortIconContext {
  readonly $implicit: AerisTableColumn;
  readonly direction: AerisTableSortDirection | null;
}

@Directive({ selector: 'ng-template[aerisTableHeader]' })
export class AerisTableHeaderTemplate {
  readonly template = inject<TemplateRef<AerisTableHeaderContext>>(TemplateRef);

  static ngTemplateContextGuard(
    _directive: AerisTableHeaderTemplate,
    context: unknown,
  ): context is AerisTableHeaderContext {
    return true;
  }
}

@Directive({ selector: 'ng-template[aerisTableCell]' })
export class AerisTableCellTemplate {
  readonly template = inject<TemplateRef<AerisTableCellContext>>(TemplateRef);

  static ngTemplateContextGuard(
    _directive: AerisTableCellTemplate,
    context: unknown,
  ): context is AerisTableCellContext {
    return true;
  }
}

@Directive({ selector: 'ng-template[aerisTableExpansion]' })
export class AerisTableExpansionTemplate {
  readonly template = inject<TemplateRef<AerisTableRowExpansionContext>>(TemplateRef);

  static ngTemplateContextGuard(
    _directive: AerisTableExpansionTemplate,
    context: unknown,
  ): context is AerisTableRowExpansionContext {
    return true;
  }
}

@Directive({ selector: 'ng-template[aerisTableEmpty]' })
export class AerisTableEmptyTemplate {
  readonly template = inject<TemplateRef<void>>(TemplateRef);
}

@Directive({ selector: 'ng-template[aerisTableLoading]' })
export class AerisTableLoadingTemplate {
  readonly template = inject<TemplateRef<void>>(TemplateRef);
}

@Component({
  selector: 'aeris-table',
  imports: [
    ɵAerisIcon,
    ɵAerisCellEditor,
    ɵAerisTablePinning,
    NgTemplateOutlet,
    AerisCheckbox,
    AerisPaginator,
    AerisTooltip,
  ],
  templateUrl: './aeris-table.html',
  styleUrl: './aeris-table.scss',
})
export class AerisTable {
  readonly sortIconTemplate = input<TemplateRef<AerisTableSortIconContext>>();
  readonly toggleIconTemplate = input<TemplateRef<void>>();
  readonly loadingIconTemplate = input<TemplateRef<void>>();
  readonly rowReorderIconTemplate = input<TemplateRef<void>>();

  private readonly document = inject(DOCUMENT);
  private readonly element = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly injector = inject(Injector);
  private readonly destroyRef = inject(DestroyRef);
  private resizeListenersCleanup: (() => void) | null = null;
  readonly data = model<readonly AerisTableData[]>([]);
  readonly columns = model<readonly AerisTableColumn[]>([]);
  readonly rowKeyField = input('id');
  readonly caption = input('');
  readonly size = input<AerisTableSize>('md');
  readonly striped = input(false, { transform: booleanAttribute });
  readonly gridlines = input(false, { transform: booleanAttribute });
  readonly hoverable = input(true, { transform: booleanAttribute });
  readonly fluid = input(true, { transform: booleanAttribute });
  readonly responsiveMode = input<AerisTableResponsiveMode>('scroll');
  readonly loading = input(false, { transform: booleanAttribute });
  protected readonly i18n = ɵaerisMessages('table', tableMessages);
  readonly loadingMessageOverride = input<string>(undefined, { alias: 'loadingMessage' });
  readonly loadingMessage = this.i18n.text(
    'loadingMessage',
    this.loadingMessageOverride,
    'loading',
  );
  readonly emptyMessageOverride = input<string>(undefined, { alias: 'emptyMessage' });
  readonly emptyMessage = this.i18n.text('emptyMessage', this.emptyMessageOverride);
  readonly paginator = input(false, { transform: booleanAttribute });
  readonly lazy = input(false, { transform: booleanAttribute });
  readonly rows = model(10);
  readonly first = model(0);
  readonly pageLinkSize = input(5);
  readonly rowsPerPageOptions = input<readonly number[]>([]);
  readonly paginatorDropdownAppendTo = input<AerisAppendTo>();
  readonly paginatorOptions = input<AerisPaginatorOptions>({});
  protected readonly paginatorSettings = computed(() => ({
    ...aerisInternalPaginatorDefaults,
    ...this.paginatorOptions(),
  }));
  readonly globalFilter = input(false, { transform: booleanAttribute });
  readonly filterValue = model('');
  readonly columnFilter = input(false, { transform: booleanAttribute });
  readonly columnFilters = model<Readonly<Record<string, string>>>({});
  readonly filterLabelOverride = input<string>(undefined, { alias: 'filterLabel' });
  readonly filterLabel = this.i18n.text('filterLabel', this.filterLabelOverride, 'search');
  readonly filterPlaceholderOverride = input<string>(undefined, { alias: 'filterPlaceholder' });
  readonly filterPlaceholder = this.i18n.text(
    'filterPlaceholder',
    this.filterPlaceholderOverride,
    'search',
  );
  readonly columnFilterPlaceholder = input<AerisTableColumnFilterPlaceholder>('');
  readonly sort = model<AerisTableSort | null>(null);
  readonly selectionMode = input<AerisTableSelectionMode | null>(null);
  readonly selectionControl = input<AerisTableSelectionControl>('control');
  readonly selectedKeys = model<readonly string[]>([]);
  readonly contextMenu = input<AerisContextMenu | null>(null);
  readonly contextMenuDisabled = input<AerisTableContextMenuDisabled>(false);
  readonly contextMenuRow = model<AerisTableData | null>(null);
  readonly contextMenuRowKey = model('');
  readonly editable = input(false, { transform: booleanAttribute });
  readonly cellEditable = input<AerisTableCellEditable>();
  readonly resizableColumns = input(false, { transform: booleanAttribute });
  readonly reorderableColumns = input(false, { transform: booleanAttribute });
  readonly reorderableRows = input(false, { transform: booleanAttribute });
  readonly showRowReorderHandle = input(true, { transform: booleanAttribute });
  readonly rowReorderDisabled = input<AerisTableRowReorderDisabled>(false);
  readonly rowReorderAriaLabelOverride = input<string>(undefined, { alias: 'rowReorderAriaLabel' });
  readonly rowReorderAriaLabel = this.i18n.text(
    'rowReorderAriaLabel',
    this.rowReorderAriaLabelOverride,
  );
  readonly rowReorderInstructionsOverride = input<string>(undefined, {
    alias: 'rowReorderInstructions',
  });
  readonly rowReorderInstructions = this.i18n.text(
    'rowReorderInstructions',
    this.rowReorderInstructionsOverride,
  );
  readonly minColumnWidth = input(96);
  readonly showOverflowTooltip = input(false, { transform: booleanAttribute });
  readonly scrollable = input(false, { transform: booleanAttribute });
  readonly scrollHeight = input('');
  readonly stickyHeader = input(true, { transform: booleanAttribute });
  readonly pinnedRows = model<AerisTablePinnedRows>({ top: [], bottom: [] });
  readonly expandableRows = input(false, { transform: booleanAttribute });
  readonly expandedKeys = model<readonly string[]>([]);
  readonly rowNavigation = input(true, { transform: booleanAttribute });
  readonly selectAllAriaLabelOverride = input<string>(undefined, { alias: 'selectAllAriaLabel' });
  readonly selectAllAriaLabel = this.i18n.text(
    'selectAllAriaLabel',
    this.selectAllAriaLabelOverride,
  );
  readonly rowSelectionAriaLabelOverride = input<string>(undefined, {
    alias: 'rowSelectionAriaLabel',
  });
  readonly rowSelectionAriaLabel = this.i18n.text(
    'rowSelectionAriaLabel',
    this.rowSelectionAriaLabelOverride,
  );
  readonly expandRowAriaLabelOverride = input<string>(undefined, { alias: 'expandRowAriaLabel' });
  readonly expandRowAriaLabel = this.i18n.text(
    'expandRowAriaLabel',
    this.expandRowAriaLabelOverride,
    'expand',
  );
  readonly collapseRowAriaLabelOverride = input<string>(undefined, {
    alias: 'collapseRowAriaLabel',
  });
  readonly collapseRowAriaLabel = this.i18n.text(
    'collapseRowAriaLabel',
    this.collapseRowAriaLabelOverride,
    'collapse',
  );
  readonly paginatorAriaLabelOverride = input<string>(undefined, { alias: 'paginatorAriaLabel' });
  readonly paginatorAriaLabel = this.i18n.text(
    'paginatorAriaLabel',
    this.paginatorAriaLabelOverride,
  );
  readonly csvSeparator = input(',');
  readonly exportFilename = input('aeris-table.csv');

  readonly sorted = output<AerisTableSortEvent>();
  readonly filtered = output<AerisTableFilterEvent>();
  readonly pageChanged = output<AerisTablePageEvent>();
  readonly lazyLoad = output<AerisTableLazyLoadEvent>();
  readonly selectionChanged = output<AerisTableSelectionEvent>();
  readonly rowSelected = output<AerisTableSelectionEvent>();
  readonly rowUnselected = output<AerisTableSelectionEvent>();
  readonly contextMenuOpened = output<AerisTableContextMenuEvent>();
  readonly visibleRowsToggled = output<AerisTableToggleRowsEvent>();
  readonly rowExpanded = output<AerisTableData>();
  readonly rowCollapsed = output<AerisTableData>();
  readonly editStarted = output<AerisTableCellEditStartEvent>();
  readonly cellEdited = output<AerisTableCellEditEvent>();
  readonly editCompleted = output<AerisTableCellEditEvent>();
  readonly editCancelled = output<AerisTableCellEditStartEvent>();
  readonly columnResized = output<AerisTableColumnResizeEvent>();
  readonly columnReordered = output<AerisTableColumnReorderEvent>();
  readonly rowReordered = output<AerisTableRowReorderEvent>();
  readonly stateSaved = output<AerisTableState>();
  readonly stateRestored = output<AerisTableState>();
  readonly csvExported = output<AerisTableCsvExportEvent>();

  protected readonly tableId = `aeris-table-${Math.random().toString(36).slice(2)}`;
  protected readonly headerTemplate = contentChild(AerisTableHeaderTemplate);
  protected readonly cellTemplate = contentChild(AerisTableCellTemplate);
  protected readonly editorTemplate = contentChild(AerisTableEditorTemplate);
  protected readonly editorContext = signal<AerisTableEditorContext | null>(null);
  private returnCell: HTMLElement | null = null;
  protected readonly editableCells = computed(() => {
    const fallback = this.editable();
    const predicate = this.cellEditable();
    const columns = this.columns();
    if (!fallback && !predicate && !columns.some((column) => column.editable === true))
      return new Map<string, ReadonlySet<string>>();
    return new Map(
      this.pageRows().map((row) => [
        this.rowKey(row),
        new Set(
          columns
            .filter((column) => predicate?.(row, column) ?? column.editable ?? fallback)
            .map((column) => column.field),
        ),
      ]),
    );
  });
  private readonly maintainEditor = effect(() => {
    const context = this.editorContext();
    if (!context) return;
    const rows = this.pageRows();
    const key = context.row[this.rowKeyField()];
    const row =
      key == null
        ? rows[context.rowIndex - this.pageStart()]
        : rows.find((candidate) => candidate[this.rowKeyField()] === key);
    if (row && this.editableCells().get(this.rowKey(row))?.has(context.column.field)) {
      if (row !== context.row) untracked(() => this.editorContext.set({ ...context, row }));
      return;
    }
    untracked(() => {
      const value = context.editor.value();
      this.finishCellEdit(false);
      this.editCancelled.emit({
        originalEvent: new Event('editcancel'),
        row: context.row,
        field: context.column.field,
        value,
      });
    });
  });
  protected readonly expansionTemplate = contentChild(AerisTableExpansionTemplate);
  protected readonly emptyTemplate = contentChild(AerisTableEmptyTemplate);
  protected readonly loadingTemplate = contentChild(AerisTableLoadingTemplate);
  protected readonly editingCell = computed(() => {
    const context = this.editorContext();
    return context ? `${this.rowKey(context.row)}:${context.column.field}` : '';
  });
  protected readonly editValue = computed(() => {
    const context = this.editorContext();
    return context ? context.editor.value() : '';
  });
  protected readonly draggedRowIndex = signal<number | null>(null);
  protected readonly rowDropIndex = signal<number | null>(null);
  protected readonly rowReorderAnnouncement = signal('');
  private stopRowReorder: (() => void) | null = null;
  private suppressRowReorderClick = false;
  private readonly pickedRow = signal<{
    readonly key: string;
    readonly data: readonly AerisTableData[];
    readonly handle: HTMLButtonElement;
  } | null>(null);
  protected readonly pickedRowKey = computed(() => {
    const picked = this.pickedRow();
    return picked?.data === this.data() && this.rowReorderEnabled() ? picked.key : null;
  });
  protected readonly rowReorderEnabled = computed(() => {
    if (
      !this.reorderableRows() ||
      this.loading() ||
      this.lazy() ||
      this.paginator() ||
      this.rowPinSides().size ||
      this.sort() ||
      this.filterValue().trim() ||
      this.editingCell() ||
      Object.values(this.columnFilters()).some((value) => value.trim())
    )
      return false;
    const keys = new Set<string>();
    return this.data().every((row) => {
      const value = row[this.rowKeyField()];
      if (
        (typeof value !== 'string' && typeof value !== 'number') ||
        (typeof value === 'number' && !Number.isFinite(value)) ||
        String(value).trim() === ''
      )
        return false;
      const key = String(value);
      if (keys.has(key)) return false;
      keys.add(key);
      return true;
    });
  });
  private readonly resizeState = signal<TableResizeState | null>(null);
  protected readonly resizingField = computed(() => this.resizeState()?.field ?? null);
  protected readonly resizeHandleValues = computed(() =>
    aerisInternalColumnSeparatorValues(
      this.renderedColumns().map((column) => column.width),
      this.minColumnWidth(),
    ),
  );
  private readonly draggedColumn = signal<string | null>(null);
  private readonly rowIndexByIdentity = computed(() => {
    const indexes = new Map<AerisTableData, number>();
    this.data().forEach((row, index) => {
      if (!indexes.has(row)) indexes.set(row, index);
    });
    return indexes;
  });
  private readonly selectedKeySet = computed(() => new Set(this.selectedKeys()));
  private readonly expandedKeySet = computed(() => new Set(this.expandedKeys()));

  protected readonly filteredSortedRows = computed(() => {
    const filtered = this.applyFilter(this.data());
    const sort = this.sort();
    if (!sort) return filtered;
    return [...filtered].sort((left, right) =>
      this.compareValues(left[sort.field], right[sort.field], sort.direction),
    );
  });
  protected readonly pageStart = computed(() =>
    this.paginator()
      ? aerisInternalPageStart(this.first(), this.rows(), this.filteredSortedRows().length)
      : 0,
  );
  protected readonly renderedColumns = computed(() =>
    aerisInternalOrderPinnedColumns(this.columns()),
  );
  protected readonly rowPinSides = computed(() => {
    const sides = aerisInternalPinnedRowSides(this.pinnedRows());
    if (!sides.size) return sides;
    const keys = new Set(
      this.data().flatMap((row) => {
        const key = row[this.rowKeyField()];
        return (typeof key === 'string' && key.trim()) ||
          (typeof key === 'number' && Number.isFinite(key))
          ? [String(key)]
          : [];
      }),
    );
    return new Map([...sides].filter(([key]) => keys.has(key)));
  });
  protected readonly pageRows = computed(() => {
    const rows = this.paginator()
      ? this.filteredSortedRows().slice(
          this.pageStart(),
          this.pageStart() + Math.max(1, this.rows()),
        )
      : this.filteredSortedRows();
    return aerisInternalOrderPinnedRows(rows, this.rowPinSides(), (row) => this.rowKey(row));
  });
  protected readonly columnSpan = computed(
    () =>
      this.columns().length +
      (this.selectionMode() && this.selectionControl() === 'control' ? 1 : 0) +
      (this.expandableRows() ? 1 : 0) +
      (this.reorderableRows() && this.showRowReorderHandle() ? 1 : 0),
  );
  protected readonly allVisibleRowsSelected = computed(
    () =>
      this.pageRows().length > 0 &&
      this.pageRows().every((row) => this.selectedKeySet().has(this.rowKey(row))),
  );
  protected readonly someVisibleRowsSelected = computed(
    () =>
      !this.allVisibleRowsSelected() &&
      this.pageRows().some((row) => this.selectedKeySet().has(this.rowKey(row))),
  );

  constructor() {
    this.destroyRef.onDestroy(() => {
      this.stopResizeListeners();
      this.stopRowReorder?.();
    });
  }

  /** Move within the unfiltered, unsorted local dataset. Returns false for unsupported moves. */
  moveRow(fromIndex: number, toIndex: number, originalEvent: Event | null = null): boolean {
    if (!this.canMoveRow(fromIndex, toIndex)) return false;
    const data = [...this.data()];
    const row = data[fromIndex];
    if (!row) return false;
    data.splice(fromIndex, 1);
    data.splice(toIndex, 0, row);
    const key = this.rowKey(row);
    const focused = this.document.activeElement as HTMLElement | null;
    const restoreFocus =
      focused &&
      typeof focused.focus === 'function' &&
      this.element.nativeElement.contains(focused) &&
      focused.closest('tr')?.getAttribute('data-row-reorder-key') === key
        ? focused
        : null;
    this.pickedRow.set(null);
    this.data.set(data);
    if (restoreFocus) this.restoreRowReorderFocus(restoreFocus);
    this.rowReorderAnnouncement.set(
      this.i18n.format('moved', { from: fromIndex + 1, to: toIndex + 1, total: data.length }),
    );
    this.rowReordered.emit({ originalEvent, row, key, fromIndex, toIndex, data });
    return true;
  }

  private restoreRowReorderFocus(target: HTMLElement): void {
    afterNextRender(
      () => {
        if (target.isConnected) target.focus({ preventScroll: true });
      },
      { injector: this.injector },
    );
  }

  protected rowReorderIsDisabled(row: AerisTableData, index: number): boolean {
    const disabled = this.rowReorderDisabled();
    return typeof disabled === 'function' ? disabled(row, index) : disabled;
  }

  private canMoveRow(fromIndex: number, toIndex: number): boolean {
    if (
      !this.rowReorderEnabled() ||
      !Number.isInteger(fromIndex) ||
      !Number.isInteger(toIndex) ||
      fromIndex === toIndex ||
      fromIndex < 0 ||
      toIndex < 0 ||
      fromIndex >= this.data().length ||
      toIndex >= this.data().length
    )
      return false;
    // Disabled rows keep their position: moves cannot cross one either.
    for (let index = Math.min(fromIndex, toIndex); index <= Math.max(fromIndex, toIndex); index++) {
      const row = this.data()[index];
      if (!row || this.rowReorderIsDisabled(row, index)) return false;
    }
    return true;
  }

  protected handleRowReorderKeydown(index: number, event: KeyboardEvent): void {
    event.stopPropagation();
    if (event.key === 'Escape') {
      this.pickedRow.set(null);
      this.rowReorderAnnouncement.set(this.i18n.get('moveCancelled'));
      return;
    }
    if (!event.altKey || (event.key !== 'ArrowUp' && event.key !== 'ArrowDown')) return;
    event.preventDefault();
    this.moveRow(index, index + (event.key === 'ArrowUp' ? -1 : 1), event);
  }

  protected handleRowReorderClick(index: number, event: MouseEvent): void {
    event.stopPropagation();
    if (this.suppressRowReorderClick && event.detail > 0) {
      this.suppressRowReorderClick = false;
      return;
    }
    const row = this.data()[index];
    if (!row || !this.rowReorderEnabled() || this.rowReorderIsDisabled(row, index)) return;
    const picked = this.pickedRow();
    if (picked && this.pickedRowKey() !== null) {
      const source = this.data().findIndex((item) => this.rowKey(item) === picked.key);
      this.pickedRow.set(null);
      if (source === index) this.rowReorderAnnouncement.set(this.i18n.get('moveCancelled'));
      else if (this.moveRow(source, index, event)) this.restoreRowReorderFocus(picked.handle);
      else this.rowReorderAnnouncement.set(this.i18n.get('moveBlocked'));
    } else {
      this.pickedRow.set({
        key: this.rowKey(row),
        data: this.data(),
        handle: event.currentTarget as HTMLButtonElement,
      });
      this.rowReorderAnnouncement.set(this.i18n.format('moveStart', { number: index + 1 }));
    }
  }

  protected startRowReorder(index: number, event: PointerEvent): void {
    const row = this.data()[index];
    if (
      !event.isPrimary ||
      event.button !== 0 ||
      !this.rowReorderEnabled() ||
      !row ||
      this.rowReorderIsDisabled(row, index)
    )
      return;
    const handle = event.currentTarget as HTMLButtonElement;
    const table = handle.closest('table');
    if (!table) return;
    this.stopRowReorder?.();
    this.suppressRowReorderClick = false;
    // WebKit suppresses the later tap click if touch pointerdown is cancelled.
    // The handle's touch-action/user-select styles already arbitrate touch dragging.
    if (event.pointerType !== 'touch') event.preventDefault();
    handle.focus({ preventScroll: true });
    const initialData = this.data();
    let latest = event;
    let dragging = false;
    const valid = () => this.data() === initialData && this.rowReorderEnabled();
    const update = () => {
      if (!valid()) {
        cleanup();
        return;
      }
      if (
        !dragging &&
        Math.hypot(latest.clientX - event.clientX, latest.clientY - event.clientY) < 6
      )
        return;
      dragging = true;
      this.pickedRow.set(null);
      this.draggedRowIndex.set(index);
      const target = this.document
        .elementFromPoint(latest.clientX, latest.clientY)
        ?.closest('tr[data-row-reorder-key]');
      const targetKey = target?.getAttribute('data-row-reorder-key');
      const targetIndex =
        target?.closest('table') === table
          ? initialData.findIndex((item) => this.rowKey(item) === targetKey)
          : -1;
      this.rowDropIndex.set(this.canMoveRow(index, targetIndex) ? targetIndex : null);
    };
    const scheduler = aerisInternalCreateFrameScheduler(update);
    const move = (next: PointerEvent) => {
      if (next.pointerId !== event.pointerId) return;
      latest = next;
      if (next.pointerType !== 'touch') next.preventDefault();
      scheduler.schedule();
    };
    const finish = (next: PointerEvent) => {
      if (next.pointerId !== event.pointerId) return;
      latest = next;
      scheduler.cancel();
      update();
      const targetIndex = this.rowDropIndex();
      const accepted = valid() && dragging && targetIndex !== null;
      cleanup();
      if (accepted && targetIndex !== null) this.moveRow(index, targetIndex, next);
    };
    const cancel = (next: PointerEvent) => {
      if (next.pointerId === event.pointerId) cleanup();
    };
    const escape = (next: KeyboardEvent) => {
      if (next.key !== 'Escape') return;
      next.preventDefault();
      next.stopPropagation();
      this.rowReorderAnnouncement.set(this.i18n.get('moveCancelled'));
      cleanup();
    };
    const cleanup = () => {
      if (dragging) this.suppressRowReorderClick = true;
      scheduler.cancel();
      this.document.removeEventListener('pointermove', move, true);
      this.document.removeEventListener('pointerup', finish, true);
      this.document.removeEventListener('pointercancel', cancel, true);
      this.document.removeEventListener('keydown', escape, true);
      this.document.defaultView?.removeEventListener('blur', cleanup);
      handle.removeEventListener('lostpointercapture', cancel);
      if (handle.hasPointerCapture?.(event.pointerId))
        handle.releasePointerCapture(event.pointerId);
      this.draggedRowIndex.set(null);
      this.rowDropIndex.set(null);
      this.stopRowReorder = null;
    };
    this.stopRowReorder = cleanup;
    this.document.addEventListener('pointermove', move, { capture: true, passive: false });
    this.document.addEventListener('pointerup', finish, true);
    this.document.addEventListener('pointercancel', cancel, true);
    this.document.addEventListener('keydown', escape, true);
    this.document.defaultView?.addEventListener('blur', cleanup);
    handle.addEventListener('lostpointercapture', cancel);
    handle.setPointerCapture?.(event.pointerId);
  }

  protected value(row: AerisTableData, field: string): unknown {
    return row[field];
  }

  protected displayValue(row: AerisTableData, field: string): string {
    const value = row[field];
    if (value == null) return '';
    if (value instanceof Date) return value.toLocaleDateString(this.i18n.locale());
    return String(value);
  }

  protected handleResizeStart(
    field: string,
    columnIndex: number,
    originalEvent: PointerEvent,
  ): void {
    if (!this.resizableColumns()) return;
    const column = this.renderedColumns()[columnIndex];
    const adjacentColumn = this.renderedColumns()[columnIndex + 1];
    if (!column || !adjacentColumn) return;

    originalEvent.preventDefault();
    const handle = originalEvent.currentTarget as HTMLElement;
    const header = handle.parentElement;
    const measuredWidths = this.lockMeasuredColumnWidths(header);
    this.resizeState.set({
      field,
      adjacentField: adjacentColumn.field,
      startX: originalEvent.clientX,
      startWidth: aerisInternalResolveColumnWidth(measuredWidths.get(field), column.width),
      startAdjacentWidth: aerisInternalResolveColumnWidth(
        measuredWidths.get(adjacentColumn.field),
        adjacentColumn.width,
      ),
      direction: aerisInternalColumnResizeDirection(handle),
    });
    this.startResizeListeners();
  }

  protected handleResizeMove(originalEvent: PointerEvent): void {
    const state = this.resizeState();
    if (!state) return;
    const requestedDelta = (originalEvent.clientX - state.startX) * state.direction;
    const delta = this.clampResizeDelta(requestedDelta, state.startWidth, state.startAdjacentWidth);
    this.setColumnPairWidths(
      state.field,
      state.adjacentField,
      state.startWidth + delta,
      state.startAdjacentWidth - delta,
    );
  }

  protected handleResizeEnd(originalEvent: PointerEvent): void {
    const state = this.resizeState();
    this.stopResizeListeners();
    if (!state) return;
    this.resizeState.set(null);
    const column = this.columns().find((item) => item.field === state.field);
    this.columnResized.emit({
      originalEvent,
      field: state.field,
      width: column?.width ?? `${this.minColumnWidth()}px`,
      columns: this.columns(),
    });
  }

  protected handleResizeKeydown(field: string, originalEvent: KeyboardEvent): void {
    if (originalEvent.key !== 'ArrowLeft' && originalEvent.key !== 'ArrowRight') return;
    originalEvent.preventDefault();
    const columns = this.renderedColumns();
    const columnIndex = columns.findIndex((item) => item.field === field);
    const column = columns[columnIndex];
    const adjacentColumn = columns[columnIndex + 1];
    if (!column || !adjacentColumn) return;

    const handle = originalEvent.currentTarget as HTMLElement;
    const header = handle.parentElement;
    const measuredWidths = this.lockMeasuredColumnWidths(header);
    const current = aerisInternalResolveColumnWidth(measuredWidths.get(field), column.width);
    const adjacent = aerisInternalResolveColumnWidth(
      measuredWidths.get(adjacentColumn.field),
      adjacentColumn.width,
    );
    const visualDelta = originalEvent.key === 'ArrowRight' ? 16 : -16;
    const delta = this.clampResizeDelta(
      visualDelta * aerisInternalColumnResizeDirection(handle),
      current,
      adjacent,
    );
    const width = current + delta;
    this.setColumnPairWidths(field, adjacentColumn.field, width, adjacent - delta);
    this.columnResized.emit({
      originalEvent,
      field,
      width: aerisInternalPixelWidth(width),
      columns: this.columns(),
    });
  }

  protected handleColumnDragStart(field: string, originalEvent: DragEvent): void {
    if (!this.reorderableColumns()) {
      originalEvent.preventDefault();
      return;
    }
    this.draggedColumn.set(field);
    originalEvent.dataTransfer?.setData('text/plain', field);
    if (originalEvent.dataTransfer) originalEvent.dataTransfer.effectAllowed = 'move';
  }

  protected handleColumnDragOver(originalEvent: DragEvent): void {
    if (!this.draggedColumn()) return;
    originalEvent.preventDefault();
    if (originalEvent.dataTransfer) originalEvent.dataTransfer.dropEffect = 'move';
  }

  protected handleColumnDrop(field: string, originalEvent: DragEvent): void {
    const source = this.draggedColumn();
    this.draggedColumn.set(null);
    if (!source || source === field) return;
    originalEvent.preventDefault();
    this.reorderColumn(source, field, originalEvent);
  }

  protected handleColumnDragEnd(): void {
    this.draggedColumn.set(null);
  }

  protected handleHeaderKeydown(field: string, originalEvent: KeyboardEvent): void {
    if (!this.reorderableColumns() || !originalEvent.altKey) return;
    if (originalEvent.key !== 'ArrowLeft' && originalEvent.key !== 'ArrowRight') return;
    originalEvent.preventDefault();
    const columns = this.renderedColumns();
    const index = columns.findIndex((column) => column.field === field);
    const visualOffset = originalEvent.key === 'ArrowRight' ? 1 : -1;
    const direction = aerisInternalColumnResizeDirection(
      originalEvent.currentTarget as HTMLElement,
    );
    const target = columns[index + visualOffset * direction];
    if (target) this.reorderColumn(field, target.field, originalEvent);
  }

  protected rowKey(row: AerisTableData): string {
    const key = row[this.rowKeyField()];
    return key == null ? String(this.rowIndexByIdentity().get(row) ?? -1) : String(key);
  }

  protected isSelected(row: AerisTableData): boolean {
    return this.selectedKeySet().has(this.rowKey(row));
  }

  protected isExpanded(row: AerisTableData): boolean {
    return this.expandedKeySet().has(this.rowKey(row));
  }

  protected isContextMenuRow(row: AerisTableData): boolean {
    return this.contextMenuRowKey() === this.rowKey(row);
  }

  protected contextMenuRowDisabled(row: AerisTableData, rowIndex: number): boolean {
    const disabled = this.contextMenuDisabled();
    return typeof disabled === 'function' ? disabled(row, rowIndex) : disabled;
  }

  protected toggleSort(column: AerisTableColumn, originalEvent: Event): void {
    if (!column.sortable) return;
    const current = this.sort();
    const next =
      current?.field !== column.field
        ? { field: column.field, direction: 'asc' as const }
        : current.direction === 'asc'
          ? { field: column.field, direction: 'desc' as const }
          : null;
    this.sort.set(next);
    this.sorted.emit({ originalEvent, sort: next });
    this.emitLazyLoad();
  }

  protected ariaSort(column: AerisTableColumn): 'ascending' | 'descending' | null {
    const sort = this.sort();
    if (sort?.field !== column.field) return null;
    return sort.direction === 'asc' ? 'ascending' : 'descending';
  }

  protected sortLabel(column: AerisTableColumn): string {
    const sort = this.sort();
    if (sort?.field !== column.field) return this.i18n.format('sortBy', { column: column.header });
    return sort.direction === 'asc'
      ? this.i18n.format('sortDescending', { column: column.header })
      : this.i18n.format('clearSort', { column: column.header });
  }

  protected toggleRow(row: AerisTableData, originalEvent: Event): void {
    const key = this.rowKey(row);
    const next =
      this.selectionMode() === 'single'
        ? this.isSelected(row)
          ? []
          : [key]
        : this.isSelected(row)
          ? this.selectedKeys().filter((item) => item !== key)
          : [...this.selectedKeys(), key];
    const wasSelected = this.isSelected(row);
    this.selectedKeys.set(next);
    const event = { originalEvent, keys: next, row };
    this.selectionChanged.emit(event);
    if (wasSelected) {
      this.rowUnselected.emit(event);
    } else {
      this.rowSelected.emit(event);
    }
  }

  protected handleRowClick(row: AerisTableData, originalEvent: MouseEvent): void {
    if (!this.selectionMode() || this.selectionControl() !== 'row') return;
    if ((originalEvent.target as HTMLElement).closest('button,input,select,textarea,a')) return;
    this.toggleRow(row, originalEvent);
  }

  protected handleRowContextMenu(
    row: AerisTableData,
    rowIndex: number,
    originalEvent: MouseEvent,
  ): void {
    const menu = this.contextMenu();
    if (!menu || this.contextMenuRowDisabled(row, rowIndex)) return;

    const key = this.rowKey(row);
    this.contextMenuRow.set(row);
    this.contextMenuRowKey.set(key);
    this.contextMenuOpened.emit({ originalEvent, row, rowIndex, key });
    menu.show(originalEvent);
  }

  protected toggleVisibleRows(originalEvent: Event): void {
    const visibleKeys = this.pageRows().map((row) => this.rowKey(row));
    const visibleKeySet = new Set(visibleKeys);
    const selected = this.selectedKeys();
    const next = this.allVisibleRowsSelected()
      ? selected.filter((key) => !visibleKeySet.has(key))
      : Array.from(new Set([...selected, ...visibleKeys]));
    const checked = !this.allVisibleRowsSelected();
    this.selectedKeys.set(next);
    this.selectionChanged.emit({
      originalEvent,
      keys: next,
      row: this.pageRows()[0] ?? {},
    });
    this.visibleRowsToggled.emit({
      originalEvent,
      keys: next,
      rows: this.pageRows(),
      checked,
    });
  }

  protected toggleExpanded(row: AerisTableData): void {
    const key = this.rowKey(row);
    if (this.isExpanded(row)) {
      this.expandedKeys.set(this.expandedKeys().filter((item) => item !== key));
      this.rowCollapsed.emit(row);
    } else {
      this.expandedKeys.set([...this.expandedKeys(), key]);
      this.rowExpanded.emit(row);
    }
  }

  protected handleRowKeydown(event: KeyboardEvent, row: AerisTableData): void {
    if (event.target !== event.currentTarget || event.defaultPrevented) return;
    if (event.key === 'Enter' && this.expandableRows()) {
      event.preventDefault();
      this.toggleExpanded(row);
    }
    if (event.key === ' ' && this.selectionMode()) {
      event.preventDefault();
      this.toggleRow(row, event);
    }
  }

  protected handleFilterInput(event: Event): void {
    this.filterValue.set((event.target as HTMLInputElement).value);
    this.first.set(0);
    this.emitFilterEvent(event);
    this.emitLazyLoad();
  }

  protected handleColumnFilterInput(field: string, event: Event): void {
    const value = (event.target as HTMLInputElement).value;
    this.columnFilters.set({
      ...this.columnFilters(),
      [field]: value,
    });
    this.first.set(0);
    this.emitFilterEvent(event);
    this.emitLazyLoad();
  }

  protected columnFilterValue(field: string): string {
    return this.columnFilters()[field] ?? '';
  }

  protected columnFilterPlaceholderText(column: AerisTableColumn): string {
    const placeholder = this.columnFilterPlaceholder();
    if (typeof placeholder === 'function') return placeholder(column);
    if (typeof placeholder === 'string') return placeholder;
    return placeholder[column.field] ?? '';
  }

  protected handlePage(event: AerisPaginatorPageEvent): void {
    this.pageChanged.emit(event);
    this.emitLazyLoad();
  }

  protected expandedRowFallback(row: AerisTableData): string {
    return JSON.stringify(row);
  }

  reset(): void {
    this.first.set(0);
    this.sort.set(null);
    this.filterValue.set('');
    this.columnFilters.set({});
    this.selectedKeys.set([]);
    this.expandedKeys.set([]);
    this.emitFilterEvent(null);
    this.emitLazyLoad();
  }

  clearSort(): void {
    this.sort.set(null);
    this.sorted.emit({ originalEvent: new Event('clear'), sort: null });
    this.emitLazyLoad();
  }

  clearFilters(): void {
    this.filterValue.set('');
    this.columnFilters.set({});
    this.first.set(0);
    this.emitFilterEvent(null);
    this.emitLazyLoad();
  }

  clearSelection(): void {
    this.selectedKeys.set([]);
  }

  clearContextMenuRow(): void {
    this.contextMenuRow.set(null);
    this.contextMenuRowKey.set('');
  }

  clearExpandedRows(): void {
    this.expandedKeys.set([]);
  }

  selectRows(keys: readonly string[]): void {
    const availableKeys = new Set(this.data().map((row) => this.rowKey(row)));
    this.selectedKeys.set(keys.filter((key) => availableKeys.has(key)));
  }

  expandRow(rowOrKey: AerisTableData | string): void {
    const key = typeof rowOrKey === 'string' ? rowOrKey : this.rowKey(rowOrKey);
    if (!this.expandedKeys().includes(key)) {
      this.expandedKeys.set([...this.expandedKeys(), key]);
    }
  }

  collapseRow(rowOrKey: AerisTableData | string): void {
    const key = typeof rowOrKey === 'string' ? rowOrKey : this.rowKey(rowOrKey);
    this.expandedKeys.set(this.expandedKeys().filter((item) => item !== key));
  }

  filter(value: string): void {
    this.filterValue.set(value);
    this.first.set(0);
    this.emitFilterEvent(null);
    this.emitLazyLoad();
  }

  filterColumn(field: string, value: string): void {
    this.columnFilters.set({ ...this.columnFilters(), [field]: value });
    this.first.set(0);
    this.emitFilterEvent(null);
    this.emitLazyLoad();
  }

  saveState(): AerisTableState {
    const state = this.currentState();
    this.stateSaved.emit(state);
    return state;
  }

  restoreState(state: AerisTableState): void {
    this.first.set(state.first);
    this.rows.set(state.rows);
    this.sort.set(state.sort);
    this.filterValue.set(state.filterValue);
    this.columnFilters.set(state.columnFilters);
    this.selectedKeys.set(state.selectedKeys);
    this.expandedKeys.set(state.expandedKeys);
    this.stateRestored.emit(state);
    this.emitLazyLoad();
  }

  exportCSV(options: AerisTableCsvExportOptions = {}): string {
    const normalized = this.normalizeCsvOptions(options);
    const rows = this.csvRows(normalized.rows);
    const columns = this.renderedColumns();
    const lines = rows.map((row) =>
      columns
        .map((column) => this.escapeCsvValue(this.displayValue(row, column.field)))
        .join(normalized.separator),
    );
    if (normalized.includeHeaders) {
      lines.unshift(
        columns.map((column) => this.escapeCsvValue(column.header)).join(normalized.separator),
      );
    }
    const csv = lines.join('\r\n');
    if (normalized.download) {
      this.downloadCsv(csv, normalized.filename);
    }
    this.csvExported.emit({ csv, rows, options: normalized });
    return csv;
  }

  private setColumnPairWidths(
    field: string,
    adjacentField: string,
    width: number,
    adjacentWidth: number,
  ): void {
    this.columns.set(
      aerisInternalSetColumnPairWidths(this.columns(), field, adjacentField, width, adjacentWidth),
    );
  }

  private clampResizeDelta(delta: number, width: number, adjacentWidth: number): number {
    return aerisInternalClampColumnResizeDelta(delta, width, adjacentWidth, this.minColumnWidth());
  }

  private lockMeasuredColumnWidths(header: HTMLElement | null): ReadonlyMap<string, number> {
    const measuredWidths = aerisInternalMeasureColumnWidths(header);
    if (!measuredWidths.size) return measuredWidths;
    this.columns.set(aerisInternalApplyMeasuredColumnWidths(this.columns(), measuredWidths));
    return measuredWidths;
  }

  private startResizeListeners(): void {
    this.stopResizeListeners();
    const move = (event: PointerEvent) => this.handleResizeMove(event);
    const end = (event: PointerEvent) => this.handleResizeEnd(event);
    const removeListeners = aerisInternalListenForColumnResize(this.document, move, end);
    this.resizeListenersCleanup = () => {
      removeListeners();
      this.resizeListenersCleanup = null;
    };
  }

  private stopResizeListeners(): void {
    this.resizeListenersCleanup?.();
  }

  private reorderColumn(sourceField: string, targetField: string, originalEvent: Event): void {
    const reorder = aerisInternalReorderColumns(this.columns(), sourceField, targetField);
    if (!reorder) return;
    this.columns.set(reorder.columns);
    this.columnReordered.emit({ originalEvent, field: sourceField, ...reorder });
  }

  private applyFilter(rows: readonly AerisTableData[]): readonly AerisTableData[] {
    const query = this.filterValue().trim().toLocaleLowerCase(this.i18n.locale());
    const columnFilters = Object.entries(this.columnFilters())
      .map(([field, value]) => [field, value.trim().toLocaleLowerCase(this.i18n.locale())] as const)
      .filter(([, value]) => value);
    const fields = this.columns()
      .filter((column) => column.filterable !== false)
      .map((column) => column.field);
    return rows.filter((row) => {
      const matchesGlobal =
        !this.globalFilter() ||
        !query ||
        fields.some((field) =>
          String(row[field] ?? '')
            .toLocaleLowerCase(this.i18n.locale())
            .includes(query),
        );
      const matchesColumns = columnFilters.every(([field, value]) =>
        String(row[field] ?? '')
          .toLocaleLowerCase(this.i18n.locale())
          .includes(value),
      );
      return matchesGlobal && matchesColumns;
    });
  }

  protected startCellEdit(
    row: AerisTableData,
    column: AerisTableColumn,
    originalEvent: Event,
  ): void {
    if (
      !this.editableCells().get(this.rowKey(row))?.has(column.field) ||
      this.isEditing(row, column.field)
    )
      return;
    if (
      originalEvent.target instanceof Element &&
      originalEvent.target.closest('button,input,a,select,textarea,[contenteditable="true"]')
    )
      return;
    originalEvent.stopPropagation();
    const key = this.rowKey(row);
    const previous = this.editorContext();
    if (previous) {
      previous.editor.commit(originalEvent);
      if (this.editorContext() === previous) previous.editor.cancel(originalEvent);
    }
    row = this.pageRows().find((candidate) => this.rowKey(candidate) === key) ?? row;
    this.returnCell = originalEvent.currentTarget as HTMLElement | null;
    const editor: AerisCellEditor = {
      valid: signal(true),
      originalValue: row[column.field],
      ariaLabel: this.i18n.format('editColumn', { column: column.header }),
      value: signal(
        this.editorTemplate() ? row[column.field] : this.displayValue(row, column.field),
      ),
      commit: (event = originalEvent) => {
        const context = this.editorContext();
        if (context?.editor === editor) this.commitCellEdit(event, context.row, column.field);
      },
      cancel: (event = originalEvent) => {
        const context = this.editorContext();
        if (context?.editor === editor) this.cancelCellEdit(event, context.row, column.field);
      },
    };
    this.editorContext.set({
      $implicit: editor,
      editor,
      row,
      column,
      rowIndex: this.pageStart() + this.pageRows().indexOf(row),
    });
    this.editStarted.emit({
      originalEvent,
      row,
      field: column.field,
      value: this.editValue(),
    });
  }

  protected isEditing(row: AerisTableData, field: string): boolean {
    return this.editingCell() === `${this.rowKey(row)}:${field}`;
  }

  protected handleEditKeydown(event: KeyboardEvent, row: AerisTableData, field: string): void {
    if (event.defaultPrevented || event.isComposing) return;
    if (event.key === 'Enter') {
      event.preventDefault();
      event.stopPropagation();
      this.commitCellEdit(event, row, field);
    }
  }

  protected handleCellKeydown(
    row: AerisTableData,
    column: AerisTableColumn,
    event: KeyboardEvent,
  ): void {
    if (event.target !== event.currentTarget || event.defaultPrevented || event.isComposing) return;
    if (!this.editableCells().get(this.rowKey(row))?.has(column.field)) return;
    if (event.key !== 'Enter' && event.key !== 'F2') return;
    event.preventDefault();
    this.startCellEdit(row, column, event);
  }

  protected cancelCellEdit(originalEvent: Event, row: AerisTableData, field: string): void {
    if (!this.isEditing(row, field)) return;
    const value = this.editValue();
    this.finishCellEdit(
      !['blur', 'focusout', 'focusin', 'pointerdown', 'dblclick'].includes(originalEvent.type),
    );
    this.editCancelled.emit({ originalEvent, row, field, value });
  }

  private finishCellEdit(restoreFocus = true): void {
    const cell = this.returnCell;
    this.returnCell = null;
    this.editorContext.set(null);
    if (restoreFocus)
      afterNextRender(
        () => {
          if (cell?.isConnected) cell.focus({ preventScroll: true });
        },
        { injector: this.injector },
      );
  }

  protected commitCellEdit(originalEvent: Event, row: AerisTableData, field: string): void {
    if (
      !this.isEditing(row, field) ||
      !this.editorContext()?.editor.valid() ||
      !this.editableCells().get(this.rowKey(row))?.has(field)
    )
      return;
    const event = {
      originalEvent,
      row,
      field,
      value: this.editValue(),
    };
    this.finishCellEdit(
      !['blur', 'focusout', 'focusin', 'pointerdown', 'dblclick'].includes(originalEvent.type),
    );
    this.cellEdited.emit(event);
    this.editCompleted.emit(event);
  }

  protected handleRowDoubleClick(event: MouseEvent): void {
    if (event.target instanceof Element && event.target.closest('[data-editable="true"]')) {
      event.stopPropagation();
    }
  }

  private compareValues(left: unknown, right: unknown, direction: AerisTableSortDirection): number {
    const modifier = direction === 'asc' ? 1 : -1;
    if (typeof left === 'number' && typeof right === 'number') {
      return (left - right) * modifier;
    }
    return String(left ?? '').localeCompare(String(right ?? ''), this.i18n.locale()) * modifier;
  }

  private emitFilterEvent(originalEvent: Event | null): void {
    this.filtered.emit({
      originalEvent,
      filterValue: this.filterValue(),
      columnFilters: this.columnFilters(),
      rows: this.filteredSortedRows(),
    });
  }

  private emitLazyLoad(): void {
    if (!this.lazy()) return;
    this.lazyLoad.emit({
      first: this.first(),
      rows: this.rows(),
      sort: this.sort(),
      filterValue: this.filterValue(),
      columnFilters: this.columnFilters(),
    });
  }

  private currentState(): AerisTableState {
    return {
      first: this.first(),
      rows: this.rows(),
      sort: this.sort(),
      filterValue: this.filterValue(),
      columnFilters: this.columnFilters(),
      selectedKeys: this.selectedKeys(),
      expandedKeys: this.expandedKeys(),
    };
  }

  private normalizeCsvOptions(
    options: AerisTableCsvExportOptions,
  ): Required<AerisTableCsvExportOptions> {
    return {
      filename: options.filename ?? this.exportFilename(),
      separator: this.normalizeCsvSeparator(options.separator ?? this.csvSeparator()),
      includeHeaders: options.includeHeaders ?? true,
      rows: options.rows ?? 'filtered',
      download: options.download ?? true,
    };
  }

  private csvRows(rows: AerisTableCsvRows): readonly AerisTableData[] {
    if (rows === 'all') return this.data();
    if (rows === 'page') return this.pageRows();
    return this.filteredSortedRows();
  }

  private escapeCsvValue(value: string): string {
    const textValue = this.neutralizeCsvFormula(value);
    return `"${textValue.replace(/"/g, '""')}"`;
  }

  private downloadCsv(csv: string, filename: string): void {
    if (typeof Blob === 'undefined' || typeof globalThis.URL === 'undefined') return;
    const url = globalThis.URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' }));
    const link = this.document.createElement('a');
    link.href = url;
    link.download = this.safeDownloadFilename(filename);
    link.click();
    globalThis.URL.revokeObjectURL(url);
  }

  private neutralizeCsvFormula(value: string): string {
    const formulaPrefix = /^[\u0000-\u0020]*[=+\-@\uFF1D\uFF0B\uFF0D\uFF20]/u;
    return formulaPrefix.test(value) ? `'${value}` : value;
  }

  private normalizeCsvSeparator(separator: string): string {
    return separator.length === 1 && !/[\r\n"']/u.test(separator) ? separator : ',';
  }

  private safeDownloadFilename(filename: string): string {
    const normalized = filename
      .replace(/[\u0000-\u001f\u007f<>:"/\\|?*]/gu, '_')
      .replace(/^\.+|\.+$/gu, '')
      .trim()
      .slice(0, 180);
    return normalized || 'aeris-table.csv';
  }
}

export const AerisTableModule = [
  AerisTable,
  AerisTableHeaderTemplate,
  AerisTableCellTemplate,
  AerisTableEditorTemplate,
  AerisTableExpansionTemplate,
  AerisTableEmptyTemplate,
  AerisTableLoadingTemplate,
] as const;

/** One-import convenience array for Table integrations that render an Aeris ContextMenu. */
export const AerisTableContextMenuModule = [
  AerisTable,
  AerisTableHeaderTemplate,
  AerisTableCellTemplate,
  AerisTableEditorTemplate,
  AerisTableExpansionTemplate,
  AerisTableEmptyTemplate,
  AerisTableLoadingTemplate,
  AerisContextMenu,
  AerisContextMenuItemTemplate,
] as const;
