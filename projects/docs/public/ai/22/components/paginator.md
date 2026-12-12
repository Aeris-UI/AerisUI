# Paginator

> Responsive page links, localized reports, row count selection, and controlled pagination.

Aeris 22.0.0-alpha.15 is alpha software for Angular >=22.0.6 <23.0.0. It is not production ready.

- Package entry point: `@aeris-ui/core/paginator`
- Human-readable documentation: [https://aeris-ui.dev/components/paginator](https://aeris-ui.dev/components/paginator)
- Icons: Aeris accepts consumer-provided icons from any icon library; documentation examples use Lucide.

## Global styles

Load these styles once in the application global stylesheet:

```css
@import '@aeris-ui/core/styles/aeris.css';
@import '@aeris-ui/core/styles/controls.css';
```

## Import

```ts
import { AerisPaginator } from '@aeris-ui/core/paginator';
```

## API

### Inputs

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| `firstIconTemplate` | `TemplateRef&lt;void&gt; &#124; undefined` | `undefined` | Replaces only the first icon artwork. Keep the icon decorative and non-interactive; Aeris retains the control behavior. |
| `previousIconTemplate` | `TemplateRef&lt;void&gt; &#124; undefined` | `undefined` | Replaces only the previous icon artwork. Keep the icon decorative and non-interactive; Aeris retains the control behavior. |
| `nextIconTemplate` | `TemplateRef&lt;void&gt; &#124; undefined` | `undefined` | Replaces only the next icon artwork. Keep the icon decorative and non-interactive; Aeris retains the control behavior. |
| `lastIconTemplate` | `TemplateRef&lt;void&gt; &#124; undefined` | `undefined` | Replaces only the last icon artwork. Keep the icon decorative and non-interactive; Aeris retains the control behavior. |
| `dropdownIconTemplate` | `TemplateRef&lt;void&gt; &#124; undefined` | `undefined` | Replaces only the dropdown icon artwork. Keep the icon decorative and non-interactive; Aeris retains the control behavior. |
| `checkIconTemplate` | `TemplateRef&lt;void&gt; &#124; undefined` | `undefined` | Replaces only the check icon artwork. Keep the icon decorative and non-interactive; Aeris retains the control behavior. |
| `appendTo` | `'self' &#124; 'body' &#124; HTMLElement &#124; ElementRef&lt;HTMLElement&gt; &#124; TemplateRef&lt;unknown&gt; &#124; null &#124; undefined` | `global config or 'self'` | Mounts the rows-per-page menu locally by default and automatically moves it to document.body when a clipping ancestor is detected. Set 'self', 'body', or a DOM/template target explicitly to override detection. |
| `viewportMargin` | `number &#124; AerisOverlayCollisionPadding` | `8` | Keeps the rows menu inside the visual viewport. Per-edge values reserve fixed interface regions. |
| `first` | `number (model)` | `0` | Index of the first record in the current page. |
| `rows` | `number (model)` | `10` | Number of records shown per page. |
| `totalRecords` | `number` | `0` | Total number of records available for pagination. |
| `pageLinkSize` | `number` | `5` | Maximum number of page number buttons shown at once. |
| `responsive` | `boolean` | `true` | Fits page links to the available container width. Turn off to keep the configured link count and allow wrapping. |
| `showFirstLastButtons` | `boolean` | `true` | Offer first and last controls when space permits. Previous and next remain available. |
| `showCurrentPageReport` | `boolean` | `true` | Display the live record range. |
| `currentPageReportTemplate` | `string` | `{first}–{last} of {totalRecords}` | Report placeholders: {first}, {last}, {totalRecords}, {currentPage} and {totalPages}. Page numbers start at 1. |
| `rowsPerPageLabelVisibility` | `'auto' &#124; 'always' &#124; 'never'` | `'auto'` | Show the label when it fits, always show it or hide it visually. The accessible name remains. |
| `firstAriaLabel` | `string` | `'First page'` | Accessible name of the first page button. |
| `previousAriaLabel` | `string` | `'Previous page'` | Accessible name of the previous page button. |
| `nextAriaLabel` | `string` | `'Next page'` | Accessible name of the next page button. |
| `lastAriaLabel` | `string` | `'Last page'` | Accessible name of the last page button. |
| `pageAriaLabel` | `string` | `'Page {page}'` | Accessible name for each page button. Include {page} for its one-based page number. |
| `rowsPerPageOptions` | `readonly number[]` | `[]` | Rows-per-page options. When empty, the menu is hidden. |
| `ariaLabel` | `string` | `'Pagination'` | Accessible name for the paginator navigation landmark. |
| `rowsPerPageLabel` | `string` | `'Rows per page'` | Visible and accessible label for the rows menu. |

### Outputs

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| `firstChange` | `number` | `-` | Emitted when the starting record index changes. |
| `rowsChange` | `number` | `-` | Emitted when the selected page size changes. |
| `page` | `AerisPaginatorPageEvent` | `-` | Emitted when the user changes page or row count. |

## Interfaces and types

### Interfaces

```ts
interface AerisPaginatorPageEvent {
  readonly first: number;
  readonly rows: number;
  readonly page: number;
  readonly pageCount: number;
}
```

## Design tokens

| Token | Type | Default | Description |
| --- | --- | --- | --- |
| `--aeris-surface` | `CSS custom property` | — | Buttons and rows menu surface. |
| `--aeris-border` | `CSS custom property` | — | Button and popup borders. |
| `--aeris-primary` | `CSS custom property` | — | Current page and selected row option. |
| `--aeris-focus` | `CSS custom property` | — | Visible keyboard focus ring. |

## Examples

### Basic

Paginator shows first, previous, page number, next, and last controls with the current page highlighted.

#### TS

```ts
import { Component } from '@angular/core';
import { AerisPaginator } from '@aeris-ui/core/paginator';

@Component({
  selector: 'app-paginator-basic-demo',
  imports: [AerisPaginator],
  template: `
    <div class="paginator-demo">
      <aeris-paginator ariaLabel="Basic records pagination" [totalRecords]="92" />
    </div>
  `,
  styles: `
    .paginator-demo {
      width: 100%;
      min-width: 0;
    }

    .paginator-demo small {
      color: var(--aeris-text-2);
      font-weight: 600;
    }
  `
})
export class PaginatorBasicDemo {
}
```

### Rows per page

The selector fits the widest option and returns to the first page when the page size changes.

#### TS

```ts
import { Component } from '@angular/core';
import { AerisPaginator } from '@aeris-ui/core/paginator';

@Component({
  selector: 'app-paginator-rows-demo',
  imports: [AerisPaginator],
  template: `
    <div class="paginator-demo">
      <aeris-paginator
        ariaLabel="Rows menu pagination"
        [totalRecords]="2500"
        [rowsPerPageOptions]="[10, 25, 50, 100, 1000]"
      />
    </div>
  `,
  styles: `
    .paginator-demo {
      width: 100%;
      min-width: 0;
    }

    .paginator-demo small {
      color: var(--aeris-text-2);
      font-weight: 600;
    }
  `
})
export class PaginatorRowsDemo {
}
```

### Controlled state

Bind first and rows with models when application state, URL state, or server requests need to track pagination.

#### TS

```ts
import { Component, signal } from '@angular/core';
import { AerisPaginator, type AerisPaginatorPageEvent } from '@aeris-ui/core/paginator';

@Component({
  selector: 'app-paginator-controlled-demo',
  imports: [AerisPaginator],
  template: `
    <div class="paginator-demo paginator-demo--stack">
      <aeris-paginator
        ariaLabel="Controlled pagination"
        [(first)]="first"
        [(rows)]="rows"
        [totalRecords]="92"
        [rowsPerPageOptions]="[5, 10, 20]"
        (page)="handlePage($event)"
      />
      <small aria-live="polite">{{ eventText() }}</small>
    </div>
  `,
  styles: `
    .paginator-demo {
      width: 100%;
      min-width: 0;
    }

    .paginator-demo--stack {
      display: grid;
      grid-template-columns: minmax(0, 1fr);
      gap: 0.75rem;
    }

    .paginator-demo small {
      color: var(--aeris-text-2);
      font-weight: 600;
    }
  `
})
export class PaginatorControlledDemo {
  protected readonly first = signal(0);
  protected readonly rows = signal(10);
  protected readonly eventText = signal('No page change yet');

  protected handlePage(event: AerisPaginatorPageEvent): void {
    this.eventText.set(`Page ${event.page + 1} of ${event.pageCount}`);
  }
}
```

### Page link count

Set pageLinkSize to cap the number of links. The current page stays visible even when fewer links fit.

#### TS

```ts
import { Component } from '@angular/core';
import { AerisPaginator } from '@aeris-ui/core/paginator';

@Component({
  selector: 'app-paginator-links-demo',
  imports: [AerisPaginator],
  template: `
    <div class="paginator-demo">
      <aeris-paginator
        ariaLabel="Compact pagination"
        [totalRecords]="260"
        [rows]="10"
        [pageLinkSize]="3"
      />
    </div>
  `,
  styles: `
    .paginator-demo {
      width: 100%;
      min-width: 0;
    }

    .paginator-demo small {
      color: var(--aeris-text-2);
      font-weight: 600;
    }
  `
})
export class PaginatorLinksDemo {
}
```

### Responsive layout

Resize the container with the slider. Paginator hides the rows label, moves the report above the controls and reduces the link count as space runs out. The preview stops at the available width.

#### TS

```ts
import { Component, signal } from '@angular/core';
import { AerisPaginator } from '@aeris-ui/core/paginator';
import { AerisSlider } from '@aeris-ui/core/slider';

@Component({
  selector: 'app-paginator-responsive-demo',
  imports: [AerisPaginator, AerisSlider],
  templateUrl: './paginator-responsive.demo.html',
  styleUrl: './paginator-responsive.demo.scss'
})
export class PaginatorResponsiveDemo {
  protected readonly width = signal(375);

  protected resize(value: number | readonly [number, number]): void {
    if (typeof value === 'number') this.width.set(value);
  }
}
```

#### HTML

```html
<div class="paginator-demo paginator-demo--stack">
  <aeris-slider
    ariaLabel="Container width in pixels"
    [min]="280"
    [max]="1024"
    [step]="5"
    [value]="width()"
    (valueChange)="resize($event)"
    showValue
    fluid
  />
  <div class="paginator-frame" [style.width.px]="width()">
    <aeris-paginator
      ariaLabel="Responsive pagination"
      [first]="735"
      [rows]="15"
      [totalRecords]="1500"
      [rowsPerPageOptions]="[15, 30, 60]"
    />
  </div>
</div>
```

#### CSS

```css
.paginator-demo {
  width: 100%;
  min-width: 0;
}

.paginator-demo--stack {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: 0.75rem;
}

.paginator-frame {
  max-width: 100%;
  margin-inline: auto;
}

.paginator-demo small {
  color: var(--aeris-text-2);
  font-weight: 600;
}
```

### Localization

Translate the report, control labels and page numbers. The rows label still names the selector when the visible text is hidden.

#### TS

```ts
import { Component } from '@angular/core';
import { AerisPaginator } from '@aeris-ui/core/paginator';

@Component({
  selector: 'app-paginator-localization-demo',
  imports: [AerisPaginator],
  template: `
    <div class="paginator-demo" lang="de">
      <aeris-paginator
        ariaLabel="Seitennavigation"
        [totalRecords]="250"
        [rowsPerPageOptions]="[10, 25, 50]"
        currentPageReportTemplate="Seite {currentPage} von {totalPages}"
        firstAriaLabel="Erste Seite"
        previousAriaLabel="Vorherige Seite"
        pageAriaLabel="Seite {page}"
        nextAriaLabel="Nächste Seite"
        lastAriaLabel="Letzte Seite"
        rowsPerPageLabel="Zeilen pro Seite"
      />
    </div>
  `,
  styles: `
    .paginator-demo {
      width: 100%;
      min-width: 0;
    }

    .paginator-demo small {
      color: var(--aeris-text-2);
      font-weight: 600;
    }
  `
})
export class PaginatorLocalizationDemo {
}
```

## Accessibility

- Paginator is a native nav landmark with a configurable accessible label.
- Page buttons are native buttons and the active page uses aria-current="page".
- When visible, the report announces changes through a polite live region.
- The rows-per-page menu uses listbox semantics and closes when focus leaves the control.

### Keyboard support

| Key | Function |
| --- | --- |
| `Tab` | Moves through page controls and the rows menu. |
| `Enter / Space` | Activates a page button, opens the selector or chooses the focused option. |
| `ArrowDown / ArrowUp` | Opens the rows menu or moves between options. |
| `Home / End` | Moves to the first or last row count. |
| `Escape` | Closes the menu without changing the selection and restores trigger focus. |
