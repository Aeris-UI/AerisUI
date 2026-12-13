import {
  Component,
  DestroyRef,
  ElementRef,
  computed,
  inject,
  signal,
  viewChild,
} from '@angular/core';
import { AerisButton } from '@aeris-ui/core/button';
import { AerisInputTextComponent } from '@aeris-ui/core/input-text';
import { AerisInputNumber } from '@aeris-ui/core/input-number';
import { AerisSelect } from '@aeris-ui/core/select';
import { AerisDatePicker } from '@aeris-ui/core/date-picker';
import { AerisMenuModule, type AerisMenuItem } from '@aeris-ui/core/menu';
import { AerisToolbarModule } from '@aeris-ui/core/toolbar';
import {
  AerisTable,
  AerisTableContextMenuModule,
  type AerisTableCellEditEvent,
  type AerisTableCellEditable,
  type AerisTablePinnedRows,
  type AerisTableColumn,
  type AerisTableContextMenuEvent,
  type AerisTableData,
  type AerisTableSelectionEvent,
  type AerisTableSortEvent,
  type AerisTableSort,
  type AerisTableRowReorderEvent,
} from '@aeris-ui/core/table';
import { AerisTabsModule } from '@aeris-ui/core/tabs';
import { type AerisContextMenuItemEvent } from '@aeris-ui/core/context-menu';

import { ReferenceTableImports } from '../../../../shared/documentation/reference-table.component';
import { CodeBlockComponent } from '../../../../shared/code-block.component';
import { ComponentPageHeaderComponent } from '../../../../shared/documentation/component-page-header/component-page-header.component';
import {
  PageTocComponent,
  type PageTocLink,
} from '../../../../shared/documentation/page-toc/page-toc.component';
import { ProjectedCode } from '../../../../shared/projected-code.directive';
import { FormDemoComponent } from '../../form/shared/form-demo.component';

interface ApiRow {
  readonly name: string;
  readonly type: string;
  readonly defaultValue: string;
  readonly description: string;
}

const SELECTION_MEMBERS: readonly AerisTableData[] = [
  { id: '1', name: 'Maya Chen', team: 'Design', status: 'Active' },
  { id: '2', name: 'Noah Williams', team: 'Engineering', status: 'Invited' },
  { id: '3', name: 'Sofia Rossi', team: 'Research', status: 'Offline' },
  { id: '4', name: 'Liam Novak', team: 'Quality', status: 'Active' },
  { id: '5', name: 'Ava Patel', team: 'Product', status: 'Active' },
];

@Component({
  selector: 'app-table-page',
  imports: [
    ReferenceTableImports,
    AerisButton,
    AerisInputTextComponent,
    AerisInputNumber,
    AerisSelect,
    AerisDatePicker,
    AerisMenuModule,
    AerisToolbarModule,
    AerisTableContextMenuModule,
    AerisTabsModule,
    CodeBlockComponent,
    ComponentPageHeaderComponent,
    PageTocComponent,
    ProjectedCode,
    FormDemoComponent,
  ],
  templateUrl: './table.page.html',
  styleUrl: './table.page.scss',
})
export class TablePage {
  protected readonly pinHeaders = signal(true);
  protected readonly defaultPinRows: AerisTablePinnedRows = { top: ['pin-3'], bottom: ['pin-18'] };
  protected readonly pinRows = signal<AerisTablePinnedRows>(this.defaultPinRows);
  protected readonly pinningRows = signal<readonly AerisTableData[]>(
    Array.from({ length: 24 }, (_, index) => ({
      id: `pin-${index + 1}`,
      name: `Record ${index + 1}`,
      team: index % 2 ? 'Engineering' : 'Design',
      details: `Milestone ${index + 1}: review the latest updates with the team.`,
      status: index % 3 ? 'Active' : 'Review',
    })),
  );
  protected readonly pinningPlainColumns: readonly AerisTableColumn[] = [
    { field: 'name', header: 'Name', width: '45%', sortable: true },
    { field: 'team', header: 'Team', width: '30%' },
    { field: 'status', header: 'Status', width: '25%' },
  ];
  protected readonly pinnedColumns = signal<readonly AerisTableColumn[]>([
    { field: 'name', header: 'Name', width: '12rem', pinned: 'start', sortable: true },
    { field: 'team', header: 'Team', width: '12rem' },
    { field: 'details', header: 'Details', width: '24rem' },
    { field: 'status', header: 'Status', width: '10rem', pinned: 'end' },
  ]);
  protected savePinnedEdit(event: AerisTableCellEditEvent): void {
    this.pinningRows.update((rows) =>
      rows.map((row) => (row === event.row ? { ...row, [event.field]: event.value } : row)),
    );
  }
  protected readonly permissionDefault = signal(true);
  protected readonly permissionColumns: readonly AerisTableColumn[] = [
    { field: 'name', header: 'Name', width: '40%' },
    { field: 'team', header: 'Team', editable: true, width: '30%' },
    { field: 'status', header: 'Status', editable: false, width: '30%' },
  ];
  protected readonly permissionRows = signal<readonly AerisTableData[]>([
    { id: 'one', name: 'Maya', team: 'Design', status: 'Active' },
    { id: 'two', name: 'Noah', team: 'Engineering', status: 'Archived' },
    { id: 'three', name: 'Sofia', team: 'Research', status: 'Active' },
  ]);
  protected readonly canEditCell: AerisTableCellEditable = (row, column) =>
    row['status'] === 'Archived' || (row['id'] === 'three' && column.field === 'team')
      ? false
      : undefined;
  protected savePermissionEdit(event: AerisTableCellEditEvent): void {
    this.permissionRows.update((rows) =>
      rows.map((row) => (row === event.row ? { ...row, [event.field]: event.value } : row)),
    );
  }
  protected readonly isDate = (value: unknown): value is Date => value instanceof Date;
  protected readonly customEditorColumns: readonly AerisTableColumn[] = [
    { field: 'name', header: 'Name', width: '30%' },
    { field: 'quantity', header: 'Quantity', width: '20%' },
    { field: 'status', header: 'Status', width: '25%' },
    { field: 'date', header: 'Date', width: '25%' },
  ];
  protected readonly customEditorRows = signal<readonly AerisTableData[]>([
    { id: 'one', name: 'Release notes', quantity: 3, status: 'draft', date: new Date(2026, 9, 21) },
    {
      id: 'two',
      name: 'API reference',
      quantity: 5,
      status: 'published',
      date: new Date(2026, 9, 22),
    },
  ]);
  protected readonly editorStatuses = [
    { label: 'Draft', value: 'draft' },
    { label: 'Published', value: 'published' },
  ];
  protected readonly editorResult = signal('Double-click a cell or focus it and press F2 to edit.');
  protected saveCustomEditor(event: AerisTableCellEditEvent): void {
    this.customEditorRows.update((rows) =>
      rows.map((row) => (row === event.row ? { ...row, [event.field]: event.value } : row)),
    );
    this.editorResult.set(`Saved ${event.field}.`);
  }
  protected readonly reorderColumns: readonly AerisTableColumn[] = [
    { field: 'name', header: 'Name', width: '60%' },
    { field: 'team', header: 'Team', width: '40%' },
  ];
  protected readonly reorderMembers = signal<readonly AerisTableData[]>([
    { id: '1', name: 'Maya Chen', team: 'Design' },
    { id: '2', name: 'Noah Williams', team: 'Engineering' },
    { id: '3', name: 'Sofia Rossi', team: 'Research' },
    { id: '4', name: 'Liam Novak', team: 'Quality' },
  ]);
  protected readonly pinnedMember = (row: AerisTableData): boolean => row['id'] === '4';
  protected readonly reorderStatus = signal('Liam is fixed in the last position.');
  protected readonly rowReorderCode = `protected readonly reorderMembers = signal<readonly AerisTableData[]>([
  { id: '1', name: 'Maya Chen', team: 'Design' },
  { id: '2', name: 'Noah Williams', team: 'Engineering' },
  { id: '3', name: 'Sofia Rossi', team: 'Research' },
  { id: '4', name: 'Liam Novak', team: 'Quality' },
]);
protected readonly reorderColumns: readonly AerisTableColumn[] = [
  { field: 'name', header: 'Name', width: '60%' },
  { field: 'team', header: 'Team', width: '40%' },
];
protected readonly pinnedMember = (row: AerisTableData): boolean => row['id'] === '4';
protected readonly reorderStatus = signal('Liam is fixed in the last position.');
protected handleRowReorder(event: AerisTableRowReorderEvent): void {
  this.reorderStatus.set(\`\${event.row['name']} moved to position \${event.toIndex + 1}.\`);
}`;

  protected handleRowReorder(event: AerisTableRowReorderEvent): void {
    this.reorderStatus.set(`${event.row['name']} moved to position ${event.toIndex + 1}.`);
  }
  private readonly destroyRef = inject(DestroyRef);
  protected readonly selectedMembers = signal<readonly string[]>(['1']);
  protected readonly singleSelectedMember = signal<readonly string[]>(['2']);
  protected readonly rowSelectedMembers = signal<readonly string[]>([]);
  protected readonly singleRowSelectedMember = signal<readonly string[]>(['3']);
  protected readonly contextMenuMember = signal<AerisTableData | null>(null);
  protected readonly contextMenuMemberKey = signal('');
  protected readonly contextMenuStatus = signal('Right-click a row to open member actions.');
  protected readonly expandedMembers = signal<readonly string[]>([]);
  protected readonly eventText = signal('No table event yet');
  protected readonly sortState = signal<{ field: string; direction: 'asc' | 'desc' } | null>(null);
  protected readonly filter = signal('');
  protected readonly columnFilters = signal<Readonly<Record<string, string>>>({});
  protected readonly columnFilterPlaceholders: Readonly<Record<string, string>> = {
    name: 'Search names',
    role: 'Search roles',
    team: 'Search teams',
    status: 'Search status',
    lastActive: 'Search activity',
  };
  protected readonly editableMembers = signal<readonly AerisTableData[]>([
    { id: '1', name: 'Maya Chen', team: 'Design', status: 'Active' },
    { id: '2', name: 'Noah Williams', team: 'Engineering', status: 'Invited' },
    { id: '3', name: 'Sofia Rossi', team: 'Research', status: 'Offline' },
  ]);

  protected readonly columns: readonly AerisTableColumn[] = [
    { field: 'name', header: 'Name', sortable: true, width: '22%' },
    { field: 'role', header: 'Role', sortable: true, width: '26%' },
    { field: 'team', header: 'Team', sortable: true, width: '20%' },
    { field: 'status', header: 'Status', align: 'center', width: '14%' },
    { field: 'lastActive', header: 'Last active', sortable: true, width: '18%' },
  ];

  protected readonly compactColumns: readonly AerisTableColumn[] = [
    { field: 'name', header: 'Name', sortable: true, width: '42%' },
    { field: 'team', header: 'Team', width: '34%' },
    { field: 'status', header: 'Status', align: 'end', width: '24%' },
  ];
  protected readonly adjustableColumns = signal<readonly AerisTableColumn[]>([
    ...this.compactColumns,
  ]);

  protected readonly members: readonly AerisTableData[] = [
    {
      id: '1',
      name: 'Maya Chen',
      role: 'Product designer',
      team: 'Design',
      status: 'Active',
      lastActive: 'Just now',
      notes: 'Owns the design system rollout.',
    },
    {
      id: '2',
      name: 'Noah Williams',
      role: 'Frontend engineer',
      team: 'Engineering',
      status: 'Invited',
      lastActive: '2 hours ago',
      notes: 'Works on Angular component architecture.',
    },
    {
      id: '3',
      name: 'Sofia Rossi',
      role: 'Researcher',
      team: 'Research',
      status: 'Offline',
      lastActive: 'Yesterday',
      notes: 'Runs usability research for forms.',
    },
    {
      id: '4',
      name: 'Liam Novak',
      role: 'QA engineer',
      team: 'Quality',
      status: 'Active',
      lastActive: 'Today',
      notes: 'Maintains accessibility test plans.',
    },
    {
      id: '5',
      name: 'Ava Patel',
      role: 'Product manager',
      team: 'Product',
      status: 'Active',
      lastActive: '1 day ago',
      notes: 'Coordinates roadmap decisions.',
    },
  ];

  protected readonly manyMembers: readonly AerisTableData[] = Array.from(
    { length: 24 },
    (_, index) => {
      const base = this.members[index % this.members.length];
      return {
        ...base,
        id: `member-${index + 1}`,
        name: `${String(base['name'])} ${index + 1}`,
      };
    },
  );

  protected readonly memberContextMenuItems = [
    { label: 'Open profile' },
    { label: 'Copy member link' },
    { separator: true },
    { label: 'Archive member' },
  ];

  protected readonly workflowMembers = signal(SELECTION_MEMBERS);
  protected readonly workflowFocusTarget = viewChild('workflowColumnsButton', {
    read: ElementRef<HTMLButtonElement>,
  });
  protected readonly workflowSelected = signal<readonly string[]>([]);
  protected readonly workflowFirst = signal(0);
  protected readonly workflowQuery = signal('');
  protected readonly workflowBusy = signal(false);
  protected readonly workflowStatus = signal('Select members on any page to remove them together.');
  protected readonly workflowSort = signal<AerisTableSort | null>(null);
  protected readonly workflowFilters = signal<Readonly<Record<string, string>>>({});
  protected readonly workflowHidden = signal<readonly string[]>([]);
  protected readonly workflowAllColumns = signal<readonly AerisTableColumn[]>([
    { field: 'name', header: 'Name', sortable: true },
    { field: 'team', header: 'Team', sortable: true },
    { field: 'status', header: 'Status', sortable: true },
  ]);
  protected readonly workflowColumns = computed(() =>
    this.workflowAllColumns().filter((column) => !this.workflowHidden().includes(column.field)),
  );
  protected readonly workflowColumnItems = computed<readonly AerisMenuItem[]>(() =>
    this.workflowAllColumns().map((column) => ({
      label:
        column.field === 'name'
          ? 'Name (required)'
          : `${this.workflowHidden().includes(column.field) ? 'Show' : 'Hide'} ${column.header}`,
      disabled: column.field === 'name' || this.workflowBusy(),
      command: () => this.toggleWorkflowColumn(column.field),
    })),
  );

  protected toggleWorkflowColumn(field: string): void {
    if (field === 'name' || this.workflowBusy()) return;
    this.workflowHidden.update((fields) =>
      fields.includes(field) ? fields.filter((item) => item !== field) : [...fields, field],
    );
    this.workflowFilters.update((filters) =>
      Object.fromEntries(Object.entries(filters).filter(([key]) => key !== field)),
    );
    if (this.workflowSort()?.field === field) this.workflowSort.set(null);
    this.workflowFirst.set(0);
  }

  protected orderWorkflowColumns(columns: readonly AerisTableColumn[]): void {
    let index = 0;
    this.workflowAllColumns.update((all) =>
      all.map((column) =>
        this.workflowHidden().includes(column.field) ? column : (columns[index++] ?? column),
      ),
    );
  }

  protected clearWorkflowSelection(fallback?: HTMLButtonElement): void {
    this.workflowSelected.set([]);
    this.workflowStatus.set('Selection cleared on every page, including filtered-out members.');
    fallback?.focus();
  }

  protected async removeWorkflowMembers(fallback?: HTMLButtonElement): Promise<void> {
    if (this.workflowBusy() || !this.workflowSelected().length) return;
    const keys = new Set(this.workflowSelected());
    this.workflowBusy.set(true);
    this.workflowStatus.set(`Removing ${keys.size} selected members…`);
    // Replace this delay with your application's API request; update rows only on success.
    await new Promise<void>((resolve) => setTimeout(resolve, 300));
    if (this.destroyRef.destroyed) return;
    this.workflowMembers.update((members) =>
      members.filter((member) => !keys.has(String(member['id']))),
    );
    this.workflowSelected.set([]);
    this.workflowFirst.set(0);
    this.workflowBusy.set(false);
    this.workflowStatus.set(
      `Removed ${keys.size} members. Selection cleared; focus returned to Columns.`,
    );
    fallback?.focus();
  }

  protected restoreWorkflowMembers(): void {
    if (this.workflowBusy()) return;
    this.workflowMembers.set(SELECTION_MEMBERS);
    this.workflowSelected.set([]);
    this.workflowFirst.set(0);
    this.workflowQuery.set('');
    this.workflowFilters.set({});
    this.workflowSort.set(null);
    this.workflowStatus.set('Example members restored.');
  }

  protected readonly featureLinks: readonly PageTocLink[] = [
    { id: 'table-basic', label: 'Basic' },
    { id: 'table-dynamic', label: 'Dynamic columns' },
    { id: 'table-sort', label: 'Sorting' },
    { id: 'table-filter', label: 'Global filtering' },
    { id: 'table-column-filter', label: 'Column filtering' },
    { id: 'table-pagination', label: 'Pagination' },
    { id: 'table-selection', label: 'Selection' },
    { id: 'table-selection-workflow', label: 'Selection workflow' },
    { id: 'table-context-menu', label: 'Context menu' },
    { id: 'table-appearance', label: 'Appearance' },
    { id: 'table-resizing', label: 'Column controls' },
    { id: 'table-row-reordering', label: 'Row reordering' },
    { id: 'table-expansion', label: 'Row expansion' },
    { id: 'table-editing', label: 'Cell editing' },
    { id: 'table-editing-permissions', label: 'Editing permissions' },
    { id: 'table-custom-editors', label: 'Custom editors' },
    { id: 'table-sticky-headers', label: 'Sticky headers' },
    { id: 'table-pinned-columns', label: 'Pinned columns' },
    { id: 'table-pinned-rows', label: 'Pinned rows' },
    { id: 'table-combined-pinning', label: 'Combined pinning' },
    { id: 'table-scrolling', label: 'Scrolling' },
    { id: 'table-templates', label: 'Templates' },
    { id: 'table-responsive', label: 'Responsive' },
    { id: 'table-csv', label: 'CSV export' },
    { id: 'table-states', label: 'States' },
    { id: 'table-events', label: 'Events' },
  ];

  protected readonly apiLinks: readonly PageTocLink[] = [
    { id: 'table-api-inputs', label: 'Inputs' },
    { id: 'table-api-outputs', label: 'Outputs' },
    { id: 'table-api-templates', label: 'Templates' },
    { id: 'table-api-methods', label: 'Methods' },
  ];

  protected readonly importCode = `import { AerisTableModule } from '@aeris-ui/core/table';`;

  protected readonly dataCode = `protected readonly columns: readonly AerisTableColumn[] = [
  { field: 'name', header: 'Name', sortable: true, width: '42%' },
  { field: 'team', header: 'Team', width: '34%' },
  { field: 'status', header: 'Status', align: 'end', width: '24%' },
];

protected readonly members: readonly AerisTableData[] = [
  { id: '1', name: 'Maya Chen', team: 'Design', status: 'Active' },
  { id: '2', name: 'Noah Williams', team: 'Engineering', status: 'Invited' },
];`;

  protected readonly stateCode = `protected readonly selectedMembers =
  signal<readonly string[]>(['1']);

protected readonly expandedMembers =
  signal<readonly string[]>([]);

protected readonly filter = signal('');`;

  protected readonly contextMenuCode = `protected readonly contextMenuMember =
  signal<AerisTableData | null>(null);

protected readonly contextMenuMemberKey =
  signal('');

protected readonly memberContextMenuItems = [
  { label: 'Open profile' },
  { label: 'Copy member link' },
  { separator: true },
  { label: 'Archive member' },
];

protected handleTableContextMenu(event: AerisTableContextMenuEvent): void {
  this.contextMenuStatus.set(\`Opened actions for \${event.row['name']}\`);
}
protected handleMemberMenuAction(event: AerisContextMenuItemEvent): void {
  const member = this.contextMenuMember();
  this.contextMenuStatus.set(
    \`\${event.item.label} for \${member?.['name'] ?? 'selected member'}\`,
  );
}`;

  protected readonly columnFilterCode = `protected readonly columnFilters =
  signal<Readonly<Record<string, string>>>({});

protected readonly columnFilterPlaceholders = {
  name: 'Search names',
  role: 'Search roles',
  team: 'Search teams',
  status: 'Search status',
  lastActive: 'Search activity',
};`;

  protected readonly resizingCode = `protected readonly adjustableColumns =
  signal<readonly AerisTableColumn[]>([
    { field: 'name', header: 'Name', sortable: true, width: '42%' },
    { field: 'team', header: 'Team', width: '34%' },
    { field: 'status', header: 'Status', align: 'end', width: '24%' },
  ]);

protected readonly members: readonly AerisTableData[] = [
  { id: '1', name: 'Maya Chen', team: 'Design', status: 'Active' },
  { id: '2', name: 'Noah Williams', team: 'Engineering', status: 'Invited' },
  { id: '3', name: 'Sofia Rossi', team: 'Research', status: 'Offline' },
];`;

  protected readonly editCode = `protected readonly editableMembers =
  signal<readonly AerisTableData[]>([
    { id: '1', name: 'Maya Chen', team: 'Design', status: 'Active' },
    { id: '2', name: 'Noah Williams', team: 'Engineering', status: 'Invited' },
    { id: '3', name: 'Sofia Rossi', team: 'Research', status: 'Offline' },
  ]);

protected handleCellEdit(event: AerisTableCellEditEvent): void {
  this.editableMembers.update((rows) =>
    rows.map((row) =>
      row['id'] === event.row['id']
        ? { ...row, [event.field]: event.value }
        : row,
    ),
  );
}`;

  protected readonly eventsCode = `protected handleSort(event: AerisTableSortEvent): void {
  this.eventText.set(event.sort ? \`Sorted by \${event.sort.field}\` : 'Sorting cleared');
}

protected handleSelection(event: AerisTableSelectionEvent): void {
  this.eventText.set(\`\${event.keys.length} selected\`);
}`;

  protected readonly csvCode = `protected exportCsv(table: AerisTable): void {
  table.exportCSV({
    filename: 'team-members.csv',
    rows: 'filtered',
  });
}`;

  protected readonly editorInterfacesCode = `import type { WritableSignal } from '@angular/core';

interface AerisCellEditor {
  readonly value: WritableSignal<unknown>;
  readonly valid: WritableSignal<boolean>;
  readonly originalValue: unknown;
  readonly ariaLabel: string;
  readonly commit: (event?: Event) => void;
  readonly cancel: (event?: Event) => void;
}

interface AerisTableEditorContext {
  readonly $implicit: AerisCellEditor;
  readonly editor: AerisCellEditor;
  readonly row: AerisTableData;
  readonly column: AerisTableColumn;
  readonly rowIndex: number;
}`;

  protected readonly interfacesCode = `type AerisTableSize = 'sm' | 'md' | 'lg';
type AerisTableSortDirection = 'asc' | 'desc';
type AerisTableSelectionMode = 'single' | 'multiple';
type AerisTableResponsiveMode = 'scroll' | 'stack';
type AerisTableData = Record<string, unknown>;
type AerisTableColumnPin = 'start' | 'end';
interface AerisPaginatorOptions {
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

interface AerisTablePinnedRows {
  readonly top: readonly string[];
  readonly bottom: readonly string[];
}
type AerisTableCellEditable = (
  row: AerisTableData, column: AerisTableColumn,
) => boolean | undefined;
type AerisTableContextMenuDisabled =
  | boolean
  | ((row: AerisTableData, rowIndex: number) => boolean);

interface AerisTableColumn {
  readonly field: string;
  readonly header: string;
  readonly sortable?: boolean;
  readonly filterable?: boolean;
  readonly editable?: boolean;
  readonly pinned?: AerisTableColumnPin;
  readonly width?: string;
  readonly align?: 'start' | 'center' | 'end';
}

interface AerisTableSortIconContext {
  readonly $implicit: AerisTableColumn;
  readonly direction: AerisTableSortDirection | null;
}

interface AerisTableSort {
  readonly field: string;
  readonly direction: AerisTableSortDirection;
}

interface AerisTableSortEvent {
  readonly originalEvent: Event;
  readonly sort: AerisTableSort | null;
}

interface AerisTablePageEvent {
  readonly first: number;
  readonly rows: number;
  readonly page: number;
  readonly pageCount: number;
}

interface AerisTableFilterEvent {
  readonly originalEvent: Event | null;
  readonly filterValue: string;
  readonly columnFilters: Readonly<Record<string, string>>;
  readonly rows: readonly AerisTableData[];
}

interface AerisTableSelectionEvent {
  readonly originalEvent: Event;
  readonly keys: readonly string[];
  readonly row: AerisTableData;
}

interface AerisTableContextMenuEvent {
  readonly originalEvent: MouseEvent;
  readonly row: AerisTableData;
  readonly rowIndex: number;
  readonly key: string;
}

interface AerisTableCellEditEvent {
  readonly originalEvent: Event;
  readonly row: AerisTableData;
  readonly field: string;
  readonly value: unknown;
}

interface AerisTableColumnResizeEvent {
  readonly originalEvent: Event;
  readonly field: string;
  readonly width: string;
  readonly columns: readonly AerisTableColumn[];
}

interface AerisTableColumnReorderEvent {
  readonly originalEvent: Event;
  readonly field: string;
  readonly fromIndex: number;
  readonly toIndex: number;
  readonly columns: readonly AerisTableColumn[];
}

type AerisTableRowReorderDisabled = boolean | ((row: AerisTableData, rowIndex: number) => boolean);

interface AerisTableRowReorderEvent {
  readonly originalEvent: Event | null;
  readonly row: AerisTableData;
  readonly key: string;
  readonly fromIndex: number;
  readonly toIndex: number;
  readonly data: readonly AerisTableData[];
}

interface AerisTableCsvExportOptions {
  readonly filename?: string;
  readonly separator?: string;
  readonly includeHeaders?: boolean;
  readonly rows?: 'all' | 'filtered' | 'page';
  readonly download?: boolean;
}`;

  protected readonly inputs: readonly ApiRow[] = [
    {
      name: 'stickyHeader',
      type: 'boolean',
      defaultValue: 'true',
      description:
        'Keeps header and filter rows at measured offsets while the table viewport scrolls vertically. False disables vertical header pinning. Oversized headers scroll normally to keep data accessible.',
    },
    {
      name: 'pinnedRows',
      type: 'AerisTablePinnedRows (model)',
      defaultValue: '{ top: [], bottom: [] }',
      description:
        'Stable unique row keys to pin at top/bottom of the current filtered page. Top wins duplicates; missing keys are ignored. Sorting order within each group is preserved. Oversized pinned regions revert to normal scrolling. Consumer-owned; not serialized by saveState(). Row reordering is disabled while rows are pinned.',
    },
    {
      name: 'reorderableRows',
      type: 'boolean',
      defaultValue: 'false',
      description:
        'Enables local row reordering with stable unique rowKeyField values. Disabled during sorting, active filters, pagination, lazy loading, loading, or cell editing.',
    },
    {
      name: 'showRowReorderHandle',
      type: 'boolean',
      defaultValue: 'true',
      description:
        'Shows dedicated drag/keyboard handles when reorderableRows is enabled. Hide when providing external controls through moveRow().',
    },
    {
      name: 'rowReorderDisabled',
      type: 'boolean | ((row: AerisTableData, rowIndex: number) => boolean)',
      defaultValue: 'false',
      description: 'Fixes rows in place. Other rows cannot move across a disabled row.',
    },
    {
      name: 'rowReorderAriaLabel',
      type: 'string',
      defaultValue: "'Reorder row'",
      description: 'Handle name prefix, followed by the one-based row position.',
    },
    {
      name: 'rowReorderInstructions',
      type: 'string',
      defaultValue:
        "'Drag, or activate this handle and then a destination handle. Alt plus Arrow Up or Arrow Down also moves the row. Escape cancels.'",
      description: 'Accessible instructions associated with each handle.',
    },
    {
      name: 'rowReorderIconTemplate',
      type: 'TemplateRef<void> | undefined',
      defaultValue: 'undefined',
      description: 'Decorative replacement for the default six-dot drag handle icon.',
    },
    {
      name: 'toggleIconTemplate',
      type: 'TemplateRef<void> | undefined',
      defaultValue: 'undefined',
      description:
        'Decorative row-expander artwork. Supply a down-pointing icon; Aeris rotates it for the collapsed state.',
    },
    {
      name: 'sortIconTemplate',
      type: 'TemplateRef<AerisTableSortIconContext> | undefined',
      defaultValue: 'undefined',
      description:
        'Artwork for sortable headers. Context: $implicit is the column; direction is asc, desc, or null. Header buttons retain sorting and aria-sort.',
    },
    {
      name: 'loadingIconTemplate',
      type: 'TemplateRef<void> | undefined',
      defaultValue: 'undefined',
      description:
        'Replaces only the loading icon artwork. Keep the icon decorative and non-interactive; Aeris retains the control behavior.',
    },
    {
      name: 'paginatorDropdownAppendTo',
      type: "'self' | 'body' | HTMLElement | ElementRef<HTMLElement> | TemplateRef<unknown> | null | undefined",
      defaultValue: "global config or 'self'",
      description: 'Forwards the mounting target to the paginator rows-per-page menu.',
    },
    {
      name: 'data',
      type: 'readonly AerisTableData[] (model)',
      defaultValue: '[]',
      description:
        'Rows rendered by the table. Bind [(data)] to retain row reorder changes in the parent.',
    },
    {
      name: 'columns',
      type: 'readonly AerisTableColumn[] (model)',
      defaultValue: '[]',
      description:
        'Column definitions used for headers, cells, sorting, filtering, and controlled resized widths.',
    },
    {
      name: 'rowKeyField',
      type: 'string',
      defaultValue: "'id'",
      description: 'Row field used for selection, expansion, and tracking.',
    },
    {
      name: 'caption',
      type: 'string',
      defaultValue: "''",
      description: 'Accessible table caption and optional visible description.',
    },
    {
      name: 'size',
      type: 'sm | md | lg',
      defaultValue: "'md'",
      description: 'Controls row density.',
    },
    {
      name: 'striped',
      type: 'boolean',
      defaultValue: 'false',
      description: 'Applies alternating row backgrounds.',
    },
    {
      name: 'gridlines',
      type: 'boolean',
      defaultValue: 'false',
      description: 'Adds vertical grid lines between cells.',
    },
    {
      name: 'hoverable',
      type: 'boolean',
      defaultValue: 'true',
      description: 'Highlights body rows on hover.',
    },
    {
      name: 'fluid',
      type: 'boolean',
      defaultValue: 'true',
      description: 'Fills the available inline space.',
    },
    {
      name: 'responsiveMode',
      type: 'scroll | stack',
      defaultValue: "'scroll'",
      description: 'Horizontal scrolling or stacked mobile rows.',
    },
    {
      name: 'loading',
      type: 'boolean',
      defaultValue: 'false',
      description: 'Shows the loading state inside the table body.',
    },
    {
      name: 'loadingMessage',
      type: 'string',
      defaultValue: "'Loading data'",
      description: 'Default text shown while loading.',
    },
    {
      name: 'emptyMessage',
      type: 'string',
      defaultValue: "'No records found'",
      description: 'Default text shown when no rows are available.',
    },
    {
      name: 'sort',
      type: 'AerisTableSort | null (model)',
      defaultValue: 'null',
      description: 'Controlled sort state.',
    },
    {
      name: 'globalFilter',
      type: 'boolean',
      defaultValue: 'false',
      description: 'Shows the built-in global search field.',
    },
    {
      name: 'filterLabel',
      type: 'string',
      defaultValue: "'Search'",
      description: 'Visible and accessible label of the built-in global search input.',
    },
    {
      name: 'filterPlaceholder',
      type: 'string',
      defaultValue: "'Search records'",
      description:
        'Placeholder of the built-in global search input; not a replacement for its label.',
    },
    {
      name: 'filterValue',
      type: 'string (model)',
      defaultValue: "''",
      description: 'Controlled global filter value.',
    },
    {
      name: 'columnFilter',
      type: 'boolean',
      defaultValue: 'false',
      description: 'Shows per-column filter inputs.',
    },
    {
      name: 'columnFilters',
      type: 'Record<string, string> (model)',
      defaultValue: '{}',
      description: 'Controlled per-column filter values.',
    },
    {
      name: 'columnFilterPlaceholder',
      type: 'string | Record<string, string> | function',
      defaultValue: "''",
      description:
        'Placeholder text for column filter inputs. Use a record or function for per-column text.',
    },
    {
      name: 'paginator',
      type: 'boolean',
      defaultValue: 'false',
      description: 'Shows the built-in paginator.',
    },
    {
      name: 'first',
      type: 'number (model)',
      defaultValue: '0',
      description: 'Index of the first visible row.',
    },
    {
      name: 'rows',
      type: 'number (model)',
      defaultValue: '10',
      description: 'Rows displayed per page.',
    },
    {
      name: 'lazy',
      type: 'boolean',
      defaultValue: 'false',
      description:
        'Emits lazyLoad request state on sort, filter, and page actions. Local processing of supplied data still applies; it does not select or represent unloaded server records.',
    },
    {
      name: 'paginatorOptions',
      type: 'AerisPaginatorOptions',
      defaultValue: '{}',
      description:
        'Optional Paginator labels, report template, visibility, responsive layout and viewport margins. Omitted settings use the standalone Paginator defaults.',
    },
    {
      name: 'pageLinkSize',
      type: 'number',
      defaultValue: '5',
      description: 'Maximum page links. The built-in Paginator adapts to the table width.',
    },
    {
      name: 'rowsPerPageOptions',
      type: 'readonly number[]',
      defaultValue: '[]',
      description: 'Rows-per-page menu options.',
    },
    {
      name: 'selectionMode',
      type: 'single | multiple | null',
      defaultValue: 'null',
      description: 'Enables single or multiple row selection.',
    },
    {
      name: 'selectionControl',
      type: 'row | control',
      defaultValue: "'control'",
      description: 'Uses row clicks or rendered checkbox/radio controls.',
    },
    {
      name: 'rowNavigation',
      type: 'boolean',
      defaultValue: 'true',
      description:
        'Makes data rows keyboard-focusable. Embedded controls retain their own focus behavior.',
    },
    {
      name: 'selectAllAriaLabel',
      type: 'string',
      defaultValue: "'Select all visible rows'",
      description: 'Accessible name of the header selection checkbox.',
    },
    {
      name: 'rowSelectionAriaLabel',
      type: 'string',
      defaultValue: "'Select row'",
      description: 'Accessible name of each row selection control and its selection column.',
    },
    {
      name: 'expandRowAriaLabel',
      type: 'string',
      defaultValue: "'Expand row'",
      description: 'Accessible name of a collapsed row expansion button and its expansion column.',
    },
    {
      name: 'collapseRowAriaLabel',
      type: 'string',
      defaultValue: "'Collapse row'",
      description: 'Accessible name of an expanded row expansion button.',
    },
    {
      name: 'paginatorAriaLabel',
      type: 'string',
      defaultValue: "'Table pagination'",
      description: 'Accessible name of the built-in paginator navigation.',
    },
    {
      name: 'selectedKeys',
      type: 'readonly string[] (model)',
      defaultValue: '[]',
      description:
        'Controlled selected row keys, retained across filters and pages. The header checkbox changes only the current filtered page; the key count can include off-page or unloaded records.',
    },
    {
      name: 'contextMenu',
      type: 'AerisContextMenu | null',
      defaultValue: 'null',
      description: 'ContextMenu instance opened from body rows on right-click.',
    },
    {
      name: 'contextMenuDisabled',
      type: 'boolean | function',
      defaultValue: 'false',
      description: 'Disables row context-menu handling globally or per row.',
    },
    {
      name: 'contextMenuRow',
      type: 'AerisTableData | null (model)',
      defaultValue: 'null',
      description: 'Controlled row currently associated with the context menu.',
    },
    {
      name: 'contextMenuRowKey',
      type: 'string (model)',
      defaultValue: "''",
      description: 'Controlled key for the row currently associated with the context menu.',
    },
    {
      name: 'expandableRows',
      type: 'boolean',
      defaultValue: 'false',
      description: 'Enables row detail expansion.',
    },
    {
      name: 'expandedKeys',
      type: 'readonly string[] (model)',
      defaultValue: '[]',
      description: 'Controlled expanded row keys.',
    },
    {
      name: 'editable',
      type: 'boolean',
      defaultValue: 'false',
      description:
        'Default editing permission. Columns override it; cellEditable has final priority. Not a master switch.',
    },
    {
      name: 'cellEditable',
      type: 'AerisTableCellEditable | undefined',
      defaultValue: 'undefined',
      description:
        'Pure (row, column) callback: true allows editing, false prevents it, undefined inherits column.editable then table editable. Supports row-wide and individual-cell rules. Permission revocation cancels the draft.',
    },
    {
      name: 'resizableColumns',
      type: 'boolean',
      defaultValue: 'false',
      description:
        'Adds pointer and keyboard resize separators that preserve the total table width.',
    },
    {
      name: 'reorderableColumns',
      type: 'boolean',
      defaultValue: 'false',
      description: 'Allows pointer dragging and Alt plus arrow keys to reorder columns.',
    },
    {
      name: 'minColumnWidth',
      type: 'number',
      defaultValue: '96',
      description: 'Minimum width in pixels for either column affected by resizing.',
    },
    {
      name: 'showOverflowTooltip',
      type: 'boolean',
      defaultValue: 'false',
      description:
        'Shows an Aeris Tooltip for truncated header and cell values only when ellipsis is active.',
    },
    {
      name: 'scrollable',
      type: 'boolean',
      defaultValue: 'false',
      description: 'Constrains the table viewport.',
    },
    {
      name: 'scrollHeight',
      type: 'string',
      defaultValue: "''",
      description: 'Maximum scroll viewport height.',
    },
    {
      name: 'csvSeparator',
      type: 'string',
      defaultValue: "','",
      description: 'Default CSV separator.',
    },
    {
      name: 'exportFilename',
      type: 'string',
      defaultValue: "'aeris-table.csv'",
      description: 'Default CSV download filename.',
    },
  ];

  protected readonly outputs: readonly ApiRow[] = [
    {
      name: 'pinnedRowsChange',
      type: 'AerisTablePinnedRows',
      defaultValue: '—',
      description:
        'Emits when the component model is changed programmatically. Bind [(pinnedRows)] for controlled pin state; normal view reordering never mutates it.',
    },
    {
      name: 'sorted',
      type: 'AerisTableSortEvent',
      defaultValue: '-',
      description: 'Emitted when a sortable header changes state.',
    },
    {
      name: 'filtered',
      type: 'AerisTableFilterEvent',
      defaultValue: '-',
      description: 'Emitted when global or column filters change.',
    },
    {
      name: 'pageChanged',
      type: 'AerisTablePageEvent',
      defaultValue: '-',
      description: 'Emitted when paginator buttons change the page.',
    },
    {
      name: 'lazyLoad',
      type: 'AerisTableLazyLoadEvent',
      defaultValue: '-',
      description: 'Emitted after sort, filter, or page changes when lazy is enabled.',
    },
    {
      name: 'selectionChanged',
      type: 'AerisTableSelectionEvent',
      defaultValue: '-',
      description: 'Emitted when row or visible-row selection changes.',
    },
    {
      name: 'rowSelected',
      type: 'AerisTableSelectionEvent',
      defaultValue: '-',
      description: 'Emitted when a row becomes selected.',
    },
    {
      name: 'rowUnselected',
      type: 'AerisTableSelectionEvent',
      defaultValue: '-',
      description: 'Emitted when a row becomes unselected.',
    },
    {
      name: 'contextMenuOpened',
      type: 'AerisTableContextMenuEvent',
      defaultValue: '-',
      description: 'Emitted when a body row opens the bound context menu.',
    },
    {
      name: 'visibleRowsToggled',
      type: 'AerisTableToggleRowsEvent',
      defaultValue: '-',
      description: 'Emitted when the visible-row checkbox selects or clears rows.',
    },
    {
      name: 'rowExpanded',
      type: 'AerisTableData',
      defaultValue: '-',
      description: 'Emitted when a detail row opens.',
    },
    {
      name: 'rowCollapsed',
      type: 'AerisTableData',
      defaultValue: '-',
      description: 'Emitted when a detail row closes.',
    },
    {
      name: 'editStarted',
      type: 'AerisTableCellEditStartEvent',
      defaultValue: '-',
      description: 'Emitted when cell editing starts.',
    },
    {
      name: 'editCancelled',
      type: 'AerisTableCellEditStartEvent',
      defaultValue: '-',
      description: 'Emitted when cell editing is cancelled.',
    },
    {
      name: 'cellEdited',
      type: 'AerisTableCellEditEvent',
      defaultValue: '-',
      description:
        'Emitted when an editable cell commits. Built-in editors produce strings; custom editors preserve the draft value type.',
    },
    {
      name: 'editCompleted',
      type: 'AerisTableCellEditEvent',
      defaultValue: '-',
      description: 'Emitted after an editable cell commits.',
    },
    {
      name: 'columnResized',
      type: 'AerisTableColumnResizeEvent',
      defaultValue: '-',
      description:
        'Emitted after pointer or keyboard resizing updates the controlled columns model.',
    },
    {
      name: 'columnReordered',
      type: 'AerisTableColumnReorderEvent',
      defaultValue: '-',
      description:
        'Emitted after pointer or keyboard column reordering updates the controlled columns model.',
    },
    {
      name: 'dataChange',
      type: 'readonly AerisTableData[]',
      defaultValue: '-',
      description: 'Emitted with a new immutable row array when a reorder updates the data model.',
    },
    {
      name: 'rowReordered',
      type: 'AerisTableRowReorderEvent',
      defaultValue: '-',
      description:
        'Emitted after an accepted pointer, keyboard, or moveRow request, with the stable key, zero-based indices, and updated data.',
    },
    {
      name: 'stateSaved',
      type: 'AerisTableState',
      defaultValue: '-',
      description: 'Emitted when saveState returns current table state.',
    },
    {
      name: 'stateRestored',
      type: 'AerisTableState',
      defaultValue: '-',
      description: 'Emitted when restoreState applies table state.',
    },
    {
      name: 'csvExported',
      type: 'AerisTableCsvExportEvent',
      defaultValue: '-',
      description: 'Emitted after exportCSV creates CSV text.',
    },
  ];

  protected handleSort(event: AerisTableSortEvent): void {
    this.eventText.set(event.sort ? `Sorted by ${event.sort.field}` : 'Sorting cleared');
  }

  protected handleSelection(event: AerisTableSelectionEvent): void {
    this.eventText.set(`${event.keys.length} selected`);
  }

  protected handleTableContextMenu(event: AerisTableContextMenuEvent): void {
    this.contextMenuStatus.set(`Opened actions for ${event.row['name']}`);
  }

  protected handleMemberMenuAction(event: AerisContextMenuItemEvent): void {
    const member = this.contextMenuMember();
    this.contextMenuStatus.set(`${event.item.label} for ${member?.['name'] ?? 'selected member'}`);
  }

  protected handleCellEdit(event: AerisTableCellEditEvent): void {
    this.editableMembers.update((rows) =>
      rows.map((row) =>
        row['id'] === event.row['id'] ? { ...row, [event.field]: event.value } : row,
      ),
    );
  }

  protected exportCsv(table: AerisTable): void {
    table.exportCSV({
      filename: 'team-members.csv',
      rows: 'filtered',
    });
  }
}
