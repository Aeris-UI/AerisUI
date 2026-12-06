import { AerisTableModule, type AerisTableColumn, type AerisTableData } from '@aeris-ui/core/table';
import { AerisCardModule } from '@aeris-ui/core/card';
import { Component } from '@angular/core';
import { AerisSkeletonModule } from '@aeris-ui/core/skeleton';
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

interface TokenRow {
  readonly name: string;
  readonly purpose: string;
  readonly fallback: string;
}

@Component({
  selector: 'app-skeleton-page',
  imports: [
    AerisTableModule,
    AerisCardModule,
    ReferenceTableImports,
    AerisSkeletonModule,
    AerisTabsModule,
    CodeBlockComponent,
    ComponentPageHeaderComponent,
    FormDemoComponent,
    PageTocComponent,
    ProjectedCode,
  ],
  templateUrl: './skeleton.page.html',
  styleUrl: './skeleton.page.scss',
})
export class SkeletonPage {
  protected readonly tableRows: readonly AerisTableData[] = [{ id: 1 }, { id: 2 }, { id: 3 }];
  protected readonly tableColumns: readonly AerisTableColumn[] = [
    { field: 'code', header: 'Code' },
    { field: 'name', header: 'Name' },
    { field: 'category', header: 'Category' },
    { field: 'quantity', header: 'Quantity' },
  ];
  protected readonly tableWidths: Readonly<Record<string, string>> = {
    code: '5rem',
    name: '9rem',
    category: '7rem',
    quantity: '3rem',
  };
  protected readonly importCode = `import { AerisSkeletonModule } from '@aeris-ui/core/skeleton';`;
  protected readonly featureLinks: readonly PageTocLink[] = [
    { id: 'skeleton-import', label: 'Import' },
    { id: 'skeleton-basic', label: 'Basic' },
    { id: 'skeleton-shapes', label: 'Shapes' },
    { id: 'skeleton-animation', label: 'Animation' },
    { id: 'skeleton-charts', label: 'Chart presets' },
    { id: 'skeleton-layouts', label: 'Layout presets' },
    { id: 'skeleton-compact-presets', label: 'KPI and calendar' },
    { id: 'skeleton-card', label: 'Card' },
    { id: 'skeleton-grid', label: 'Grid' },
    { id: 'skeleton-list', label: 'List' },
    { id: 'skeleton-table', label: 'Table' },
    { id: 'skeleton-tokens', label: 'Tokens' },
  ];
  protected readonly apiLinks: readonly PageTocLink[] = [
    { id: 'skeleton-import', label: 'Import' },
    { id: 'skeleton-api-inputs', label: 'Inputs' },
  ];

  protected readonly basicCssCode = `.skeleton-profile {
  max-width: 32rem;
  display: grid;
  grid-template-columns: auto minmax(0, 1fr);
  gap: 1rem;
  align-items: center;
}

.skeleton-profile__lines {
  min-width: 0;
  display: grid;
  gap: 0.625rem;
}

.skeleton-status {
  position: absolute;
  width: 1px;
  height: 1px;
  overflow: hidden;
  clip-path: inset(50%);
  white-space: nowrap;
}`;

  protected readonly shapesCssCode = `.skeleton-shapes {
  display: flex;
  flex-wrap: wrap;
  align-items: end;
  gap: 1.5rem;
}

.skeleton-shape {
  display: grid;
  justify-items: start;
  gap: 0.5rem;
}

.skeleton-shape span {
  color: var(--aeris-text-2);
  font-size: 0.8125rem;
}`;

  protected readonly animationCssCode = `.skeleton-animation-grid {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 1rem;
}

.skeleton-animation-grid div {
  min-width: 0;
  display: grid;
  gap: 0.625rem;
}

.skeleton-animation-grid span {
  color: var(--aeris-text-2);
  font-size: 0.8125rem;
}

@media (max-width: 36rem) {
  .skeleton-animation-grid {
    grid-template-columns: 1fr;
  }
}`;

  protected readonly presetCssCode = `.skeleton-presets {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(min(100%, 13rem), 1fr));
  align-items: start;
  gap: 1.25rem;
}

.skeleton-presets p {
  margin-block: 0 0.75rem;
}`;

  protected readonly cardCssCode = `.skeleton-card {
  max-width: 24rem;
}

.skeleton-card__header {
  display: grid;
  grid-template-columns: auto minmax(0, 1fr);
  gap: 0.75rem;
  align-items: center;
}

.skeleton-card__lines,
.skeleton-card__body {
  min-width: 0;
  display: grid;
  gap: 0.625rem;
}`;

  protected readonly gridCssCode = `.skeleton-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(min(100%, 12rem), 1fr));
  gap: 1rem;
}


.skeleton-grid__content {
  display: grid;
  gap: 0.75rem;
}`;

  protected readonly listCssCode = `.skeleton-list {
  display: grid;
  gap: 0;
  margin: 0;
  padding: 0;
  list-style: none;
}

.skeleton-list li {
  min-width: 0;
  display: grid;
  grid-template-columns: auto minmax(0, 1fr) auto;
  gap: 0.875rem;
  align-items: center;
  padding: 0.875rem 0;
  border-bottom: 1px solid var(--aeris-border);
}

.skeleton-list__lines {
  min-width: 0;
  display: grid;
  gap: 0.5rem;
}`;

  protected readonly tokenCssCode = `.custom-skeleton {
  --aeris-skeleton-background: color-mix(
    in srgb,
    var(--aeris-primary) 16%,
    var(--aeris-surface)
  );
  --aeris-skeleton-highlight: color-mix(
    in srgb,
    var(--aeris-primary) 36%,
    var(--aeris-surface)
  );
  --aeris-skeleton-rectangle-radius: 1.25rem;
  --aeris-skeleton-duration: 900ms;
}`;

  protected readonly interfacesCode = `type AerisSkeletonShape = 'text' | 'rectangle' | 'circle';
type AerisSkeletonPreset =
  | 'bar-chart'
  | 'line-chart'
  | 'area-chart'
  | 'donut-chart'
  | 'pie-chart'
  | 'gauge'
  | 'kpi'
  | 'table'
  | 'list'
  | 'media-card'
  | 'calendar';
type AerisSkeletonAnimation = 'wave' | 'pulse' | 'none';`;

  protected readonly inputs: readonly ApiRow[] = [
    {
      name: 'preset',
      type: 'AerisSkeletonPreset | undefined',
      defaultValue: 'undefined',
      description:
        "Uses a composite layout instead of shape. Options: 'bar-chart', 'line-chart', 'area-chart', 'donut-chart', 'pie-chart', 'gauge', 'kpi', 'table', 'list', 'media-card', 'calendar'. Chart presets other than KPI default to 20rem and do not require Chart.js.",
    },
    {
      name: 'rows',
      type: 'number',
      defaultValue: '0',
      description:
        'Table, list, or calendar rows, up to 12. Zero uses the preset default: three for lists and tables, five for calendars.',
    },
    {
      name: 'columns',
      type: 'number',
      defaultValue: '0',
      description:
        'Table columns, up to eight. Zero uses four columns. Calendars always use seven.',
    },
    {
      name: 'showHeader',
      type: 'boolean',
      defaultValue: 'true',
      description: 'Shows a header row for table and calendar presets.',
    },
    {
      name: 'showAvatar',
      type: 'boolean',
      defaultValue: 'false',
      description: 'Shows a circular avatar placeholder in list rows and media cards.',
    },
    {
      name: 'mediaAspectRatio',
      type: 'string',
      defaultValue: "'16 / 9'",
      description: 'CSS aspect ratio for the media area of the media-card preset.',
    },
    {
      name: 'shape',
      type: 'AerisSkeletonShape',
      defaultValue: "'text'",
      description:
        "Sets text, rectangular, or circular geometry. Options: 'text', 'rectangle', 'circle'.",
    },
    {
      name: 'animation',
      type: 'AerisSkeletonAnimation',
      defaultValue: "'wave'",
      description: "Sets wave, pulse, or static presentation. Options: 'wave', 'pulse', 'none'.",
    },
    {
      name: 'width',
      type: 'string',
      defaultValue: "'100%'",
      description: 'Sets CSS inline size while remaining container-safe.',
    },
    {
      name: 'height',
      type: 'string',
      defaultValue: "''",
      description: 'Overrides the shape-aware default block size.',
    },
    {
      name: 'radius',
      type: 'string',
      defaultValue: "''",
      description: 'Overrides the theme-aware border radius.',
    },
  ];

  protected readonly tokens: readonly TokenRow[] = [
    {
      name: '--aeris-skeleton-background',
      purpose: 'Placeholder base color.',
      fallback: '16% --aeris-text mixed with --aeris-surface-2',
    },
    {
      name: '--aeris-skeleton-highlight',
      purpose: 'Wave highlight color.',
      fallback: '12% --aeris-text mixed with transparent',
    },
    {
      name: '--aeris-skeleton-radius',
      purpose: 'Text placeholder radius.',
      fallback: '--aeris-radius-pill',
    },
    {
      name: '--aeris-skeleton-rectangle-radius',
      purpose: 'Rectangle placeholder radius.',
      fallback: '--aeris-radius-md',
    },
    {
      name: '--aeris-skeleton-duration',
      purpose: 'Wave and pulse animation duration.',
      fallback: '1.45s',
    },
    { name: '--aeris-skeleton-pulse-opacity', purpose: 'Lowest pulse opacity.', fallback: '0.48' },
  ];
}
