import { Component, signal } from '@angular/core';
import { AerisPaginator, type AerisPaginatorPageEvent } from '@aeris-ui/core/paginator';
import { AerisSlider } from '@aeris-ui/core/slider';
import { AerisTabsModule } from '@aeris-ui/core/tabs';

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

@Component({
  selector: 'app-paginator-page',
  imports: [
    ReferenceTableImports,
    AerisPaginator,
    AerisSlider,
    AerisTabsModule,
    CodeBlockComponent,
    ComponentPageHeaderComponent,
    PageTocComponent,
    ProjectedCode,
    FormDemoComponent,
  ],
  templateUrl: './paginator.page.html',
  styleUrl: './paginator.page.scss',
})
export class PaginatorPage {
  protected readonly width = signal(375);

  protected resize(value: number | readonly [number, number]): void {
    if (typeof value === 'number') this.width.set(value);
  }
  protected readonly resizeCode = `protected readonly width = signal(375);

protected resize(value: number | readonly [number, number]): void {
  if (typeof value === 'number') this.width.set(value);
}`;
  protected readonly first = signal(0);
  protected readonly rows = signal(10);
  protected readonly eventText = signal('No page change yet');

  protected readonly featureLinks: readonly PageTocLink[] = [
    { id: 'paginator-basic', label: 'Basic' },
    { id: 'paginator-rows', label: 'Rows per page' },
    { id: 'paginator-controlled', label: 'Controlled state' },
    { id: 'paginator-links', label: 'Page link count' },
    { id: 'paginator-responsive', label: 'Responsive layout' },
    { id: 'paginator-localization', label: 'Localization' },
  ];

  protected readonly apiLinks: readonly PageTocLink[] = [
    { id: 'paginator-api-inputs', label: 'Inputs' },
    { id: 'paginator-api-outputs', label: 'Outputs' },
  ];

  protected readonly importCode = `import { AerisPaginator } from '@aeris-ui/core/paginator';`;

  protected readonly stateCode = `protected readonly first = signal(0);
protected readonly rows = signal(10);
protected readonly eventText = signal('No page change yet');

protected handlePage(event: AerisPaginatorPageEvent): void {
  this.eventText.set(\`Page \${event.page + 1} of \${event.pageCount}\`);
}`;

  protected readonly interfacesCode = `interface AerisPaginatorPageEvent {
  readonly first: number;
  readonly rows: number;
  readonly page: number;
  readonly pageCount: number;
}`;

  protected readonly inputs: readonly ApiRow[] = [
    {
      name: 'firstIconTemplate',
      type: 'TemplateRef<void> | undefined',
      defaultValue: 'undefined',
      description:
        'Replaces only the first icon artwork. Keep the icon decorative and non-interactive; Aeris retains the control behavior.',
    },
    {
      name: 'previousIconTemplate',
      type: 'TemplateRef<void> | undefined',
      defaultValue: 'undefined',
      description:
        'Replaces only the previous icon artwork. Keep the icon decorative and non-interactive; Aeris retains the control behavior.',
    },
    {
      name: 'nextIconTemplate',
      type: 'TemplateRef<void> | undefined',
      defaultValue: 'undefined',
      description:
        'Replaces only the next icon artwork. Keep the icon decorative and non-interactive; Aeris retains the control behavior.',
    },
    {
      name: 'lastIconTemplate',
      type: 'TemplateRef<void> | undefined',
      defaultValue: 'undefined',
      description:
        'Replaces only the last icon artwork. Keep the icon decorative and non-interactive; Aeris retains the control behavior.',
    },
    {
      name: 'dropdownIconTemplate',
      type: 'TemplateRef<void> | undefined',
      defaultValue: 'undefined',
      description:
        'Replaces only the dropdown icon artwork. Keep the icon decorative and non-interactive; Aeris retains the control behavior.',
    },
    {
      name: 'checkIconTemplate',
      type: 'TemplateRef<void> | undefined',
      defaultValue: 'undefined',
      description:
        'Replaces only the check icon artwork. Keep the icon decorative and non-interactive; Aeris retains the control behavior.',
    },
    {
      name: 'appendTo',
      type: "'self' | 'body' | HTMLElement | ElementRef<HTMLElement> | TemplateRef<unknown> | null | undefined",
      defaultValue: "global config or 'self'",
      description:
        "Mounts the rows-per-page menu locally by default and automatically moves it to document.body when a clipping ancestor is detected. Set 'self', 'body', or a DOM/template target explicitly to override detection.",
    },
    {
      name: 'viewportMargin',
      type: 'number | AerisOverlayCollisionPadding',
      defaultValue: '8',
      description:
        'Keeps the rows menu inside the visual viewport. Per-edge values reserve fixed interface regions.',
    },
    {
      name: 'first',
      type: 'number (model)',
      defaultValue: '0',
      description: 'Index of the first record in the current page.',
    },
    {
      name: 'rows',
      type: 'number (model)',
      defaultValue: '10',
      description: 'Number of records shown per page.',
    },
    {
      name: 'totalRecords',
      type: 'number',
      defaultValue: '0',
      description: 'Total number of records available for pagination.',
    },
    {
      name: 'pageLinkSize',
      type: 'number',
      defaultValue: '5',
      description: 'Maximum number of page number buttons shown at once.',
    },
    {
      name: 'responsive',
      type: 'boolean',
      defaultValue: 'true',
      description:
        'Fits page links to the available container width. Turn off to keep the configured link count and allow wrapping.',
    },
    {
      name: 'showFirstLastButtons',
      type: 'boolean',
      defaultValue: 'true',
      description:
        'Offer first and last controls when space permits. Previous and next remain available.',
    },
    {
      name: 'showCurrentPageReport',
      type: 'boolean',
      defaultValue: 'true',
      description: 'Display the live record range.',
    },
    {
      name: 'currentPageReportTemplate',
      type: 'string',
      defaultValue: '{first}–{last} of {totalRecords}',
      description:
        'Report placeholders: {first}, {last}, {totalRecords}, {currentPage} and {totalPages}. Page numbers start at 1.',
    },
    {
      name: 'rowsPerPageLabelVisibility',
      type: "'auto' | 'always' | 'never'",
      defaultValue: "'auto'",
      description:
        'Show the label when it fits, always show it or hide it visually. The accessible name remains.',
    },
    {
      name: 'firstAriaLabel',
      type: 'string',
      defaultValue: "'First page'",
      description: 'Accessible name of the first page button.',
    },
    {
      name: 'previousAriaLabel',
      type: 'string',
      defaultValue: "'Previous page'",
      description: 'Accessible name of the previous page button.',
    },
    {
      name: 'nextAriaLabel',
      type: 'string',
      defaultValue: "'Next page'",
      description: 'Accessible name of the next page button.',
    },
    {
      name: 'lastAriaLabel',
      type: 'string',
      defaultValue: "'Last page'",
      description: 'Accessible name of the last page button.',
    },
    {
      name: 'pageAriaLabel',
      type: 'string',
      defaultValue: "'Page {page}'",
      description:
        'Accessible name for each page button. Include {page} for its one-based page number.',
    },
    {
      name: 'rowsPerPageOptions',
      type: 'readonly number[]',
      defaultValue: '[]',
      description: 'Rows-per-page options. When empty, the menu is hidden.',
    },
    {
      name: 'ariaLabel',
      type: 'string',
      defaultValue: "'Pagination'",
      description: 'Accessible name for the paginator navigation landmark.',
    },
    {
      name: 'rowsPerPageLabel',
      type: 'string',
      defaultValue: "'Rows per page'",
      description: 'Visible and accessible label for the rows menu.',
    },
  ];

  protected readonly outputs: readonly ApiRow[] = [
    {
      name: 'firstChange',
      type: 'number',
      defaultValue: '-',
      description: 'Emitted when the starting record index changes.',
    },
    {
      name: 'rowsChange',
      type: 'number',
      defaultValue: '-',
      description: 'Emitted when the selected page size changes.',
    },
    {
      name: 'page',
      type: 'AerisPaginatorPageEvent',
      defaultValue: '-',
      description: 'Emitted when the user changes page or row count.',
    },
  ];

  protected handlePage(event: AerisPaginatorPageEvent): void {
    this.eventText.set(`Page ${event.page + 1} of ${event.pageCount}`);
  }
}
