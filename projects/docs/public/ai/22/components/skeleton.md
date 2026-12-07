# Skeleton

> Compose responsive loading placeholders with text, rectangle, and circle shapes plus motion-safe animations.

Aeris 22.0.0-alpha.15 is alpha software for Angular >=22.0.6 <23.0.0. It is not production ready.

- Package entry point: `@aeris-ui/core/skeleton`
- Human-readable documentation: [https://aeris-ui.dev/components/skeleton](https://aeris-ui.dev/components/skeleton)
- Icons: Aeris accepts consumer-provided icons from any icon library; documentation examples use Lucide.

## Global styles

Load these styles once in the application global stylesheet:

```css
@import '@aeris-ui/core/styles/aeris.css';
@import '@aeris-ui/core/styles/controls.css';
```

## Import

```ts
import { AerisSkeletonModule } from '@aeris-ui/core/skeleton';
```

## API

### Inputs

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| `preset` | `AerisSkeletonPreset &#124; undefined` | `undefined` | Uses a composite layout instead of shape. Options: 'bar-chart', 'line-chart', 'area-chart', 'donut-chart', 'pie-chart', 'gauge', 'kpi', 'table', 'list', 'media-card', 'calendar'. Chart presets other than KPI default to 20rem and do not require Chart.js. |
| `rows` | `number` | `0` | Table, list, or calendar rows, up to 12. Zero uses the preset default: three for lists and tables, five for calendars. |
| `columns` | `number` | `0` | Table columns, up to eight. Zero uses four columns. Calendars always use seven. |
| `showHeader` | `boolean` | `true` | Shows a header row for table and calendar presets. |
| `showAvatar` | `boolean` | `false` | Shows a circular avatar placeholder in list rows and media cards. |
| `mediaAspectRatio` | `string` | `'16 / 9'` | CSS aspect ratio for the media area of the media-card preset. |
| `shape` | `AerisSkeletonShape` | `'text'` | Sets text, rectangular, or circular geometry. Options: 'text', 'rectangle', 'circle'. |
| `animation` | `AerisSkeletonAnimation` | `'wave'` | Sets wave, pulse, or static presentation. Options: 'wave', 'pulse', 'none'. |
| `width` | `string` | `'100%'` | Sets CSS inline size while remaining container-safe. |
| `height` | `string` | `''` | Overrides the shape-aware default block size. |
| `radius` | `string` | `''` | Overrides the theme-aware border radius. |

## Interfaces and types

### Interfaces

```ts
type AerisSkeletonShape = 'text' | 'rectangle' | 'circle';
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
type AerisSkeletonAnimation = 'wave' | 'pulse' | 'none';
```

## Design tokens

| Token | Type | Default | Description |
| --- | --- | --- | --- |
| `--aeris-skeleton-background` | `CSS custom property` | `16% --aeris-text mixed with --aeris-surface-2` | Placeholder base color. |
| `--aeris-skeleton-highlight` | `CSS custom property` | `12% --aeris-text mixed with transparent` | Wave highlight color. |
| `--aeris-skeleton-radius` | `CSS custom property` | `--aeris-radius-pill` | Text placeholder radius. |
| `--aeris-skeleton-rectangle-radius` | `CSS custom property` | `--aeris-radius-md` | Rectangle placeholder radius. |
| `--aeris-skeleton-duration` | `CSS custom property` | `1.45s` | Wave and pulse animation duration. |
| `--aeris-skeleton-pulse-opacity` | `CSS custom property` | `0.48` | Lowest pulse opacity. |

## Examples

### Basic

Combine decorative placeholders and put loading semantics on their shared content container.

#### TS

```ts
import { Component } from '@angular/core';
import { AerisSkeletonModule } from '@aeris-ui/core/skeleton';

@Component({
  selector: 'app-skeleton-basic-demo',
  imports: [AerisSkeletonModule],
  template: `
    <div>
      <section class="skeleton-profile" aria-busy="true" aria-labelledby="profile-loading">
        <span id="profile-loading" class="skeleton-status" role="status">
          Loading profile
        </span>
        <aeris-skeleton shape="circle" width="3rem" />
        <div class="skeleton-profile__lines">
          <aeris-skeleton width="65%" />
          <aeris-skeleton width="42%" height="0.625rem" />
        </div>
      </section>
    </div>
  `,
  styles: `
    .skeleton-profile {
      max-width: 32rem;
      display: grid;
      grid-template-columns: auto minmax(0, 1fr);
      gap: 1rem;
      align-items: center;
    }

    .skeleton-profile__lines,
    .skeleton-card__lines,
    .skeleton-card__body,
    .skeleton-list__lines {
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
    }
  `
})
export class SkeletonBasicDemo {
}
```

### Shapes

Use text, rectangle, and circle geometry with CSS-compatible dimensions.

#### TS

```ts
import { Component } from '@angular/core';
import { AerisSkeletonModule } from '@aeris-ui/core/skeleton';

@Component({
  selector: 'app-skeleton-shapes-demo',
  imports: [AerisSkeletonModule],
  templateUrl: './skeleton-shapes.demo.html',
  styleUrl: './skeleton-shapes.demo.scss'
})
export class SkeletonShapesDemo {
}
```

#### HTML

```html
<div>
  <div class="skeleton-shapes">
    <div class="skeleton-shape">
      <span>Text</span>
      <aeris-skeleton width="10rem" />
    </div>
    <div class="skeleton-shape">
      <span>Rectangle</span>
      <aeris-skeleton shape="rectangle" width="8rem" height="5rem" />
    </div>
    <div class="skeleton-shape">
      <span>Circle</span>
      <aeris-skeleton shape="circle" width="4rem" />
    </div>
    <div class="skeleton-shape">
      <span>Custom radius</span>
      <aeris-skeleton shape="rectangle" width="8rem" height="5rem" radius="1.5rem" />
    </div>
  </div>
</div>
```

#### CSS

```css
.skeleton-shapes {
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

.skeleton-shape span,
.skeleton-animation-grid span {
  color: var(--aeris-text-2);
  font-size: 0.8125rem;
}
```

### Animation

Choose a directional wave, subtle pulse, or static placeholder.

#### TS

```ts
import { Component } from '@angular/core';
import { AerisSkeletonModule } from '@aeris-ui/core/skeleton';

@Component({
  selector: 'app-skeleton-animation-demo',
  imports: [AerisSkeletonModule],
  templateUrl: './skeleton-animation.demo.html',
  styleUrl: './skeleton-animation.demo.scss'
})
export class SkeletonAnimationDemo {
}
```

#### HTML

```html
<div>
  <div class="skeleton-animation-grid">
    <div>
      <span>Wave</span>
      <aeris-skeleton animation="wave" />
    </div>
    <div>
      <span>Pulse</span>
      <aeris-skeleton animation="pulse" />
    </div>
    <div>
      <span>None</span>
      <aeris-skeleton animation="none" />
    </div>
  </div>
</div>
```

#### CSS

```css
.skeleton-shape span,
.skeleton-animation-grid span {
  color: var(--aeris-text-2);
  font-size: 0.8125rem;
}

.skeleton-animation-grid {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 1rem;
}

.skeleton-animation-grid div {
  min-width: 0;
  display: grid;
  gap: 0.625rem;
}

@media (max-width: 36rem) {
  .skeleton-animation-grid {
      grid-template-columns: 1fr;
    }
}
```

### Chart presets

Compare loading silhouettes without importing Chart.js. Match height to the final chart.

#### TS

```ts
import { Component } from '@angular/core';
import { AerisSkeletonModule } from '@aeris-ui/core/skeleton';

@Component({
  selector: 'app-skeleton-charts-demo',
  imports: [AerisSkeletonModule],
  templateUrl: './skeleton-charts.demo.html',
  styleUrl: './skeleton-charts.demo.scss'
})
export class SkeletonChartsDemo {
}
```

#### HTML

```html
<div>
  <div>
    <p role="status">Loading charts…</p>
    <div class="skeleton-presets" aria-busy="true">
      <div>
        <p>Bar</p>
        <aeris-skeleton preset="bar-chart" height="12rem" />
      </div>
      <div>
        <p>Line</p>
        <aeris-skeleton preset="line-chart" height="12rem" />
      </div>
      <div>
        <p>Area</p>
        <aeris-skeleton preset="area-chart" height="12rem" />
      </div>
      <div>
        <p>Donut</p>
        <aeris-skeleton preset="donut-chart" height="12rem" />
      </div>
      <div>
        <p>Pie</p>
        <aeris-skeleton preset="pie-chart" height="12rem" />
      </div>
      <div>
        <p>Gauge</p>
        <aeris-skeleton preset="gauge" height="12rem" />
      </div>
    </div>
  </div>
</div>
```

#### CSS

```css
.skeleton-presets {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(min(100%, 13rem), 1fr));
  align-items: start;
  gap: 1.25rem;
}

.skeleton-presets p {
  margin-block: 0 0.75rem;
}
```

### Layout presets

Set the row and column counts, add avatars, or choose the media aspect ratio.

#### TS

```ts
import { Component } from '@angular/core';
import { AerisSkeletonModule } from '@aeris-ui/core/skeleton';

@Component({
  selector: 'app-skeleton-layouts-demo',
  imports: [AerisSkeletonModule],
  templateUrl: './skeleton-layouts.demo.html',
  styleUrl: './skeleton-layouts.demo.scss'
})
export class SkeletonLayoutsDemo {
}
```

#### HTML

```html
<div>
  <div>
    <p role="status">Loading content previews…</p>
    <div class="skeleton-presets" aria-busy="true">
      <div>
        <p>Table</p>
        <aeris-skeleton preset="table" rows="4" columns="3" />
      </div>
      <div>
        <p>List</p>
        <aeris-skeleton preset="list" rows="3" showAvatar />
      </div>
      <div>
        <p>Media card</p>
        <aeris-skeleton preset="media-card" mediaAspectRatio="4 / 3" showAvatar />
      </div>
    </div>
  </div>
</div>
```

#### CSS

```css
.skeleton-presets {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(min(100%, 13rem), 1fr));
  align-items: start;
  gap: 1.25rem;
}

.skeleton-presets p {
  margin-block: 0 0.75rem;
}
```

### KPI and calendar

Reserve room for a metric with a sparkline or a month grid.

#### TS

```ts
import { Component } from '@angular/core';
import { AerisSkeletonModule } from '@aeris-ui/core/skeleton';

@Component({
  selector: 'app-skeleton-compact-presets-demo',
  imports: [AerisSkeletonModule],
  templateUrl: './skeleton-compact-presets.demo.html',
  styleUrl: './skeleton-compact-presets.demo.scss'
})
export class SkeletonCompactPresetsDemo {
}
```

#### HTML

```html
<div>
  <div>
    <p role="status">Loading the metric and calendar…</p>
    <div class="skeleton-presets" aria-busy="true">
      <div>
        <p>KPI</p>
        <aeris-skeleton preset="kpi" />
      </div>
      <div>
        <p>Calendar</p>
        <aeris-skeleton preset="calendar" rows="5" />
      </div>
    </div>
  </div>
</div>
```

#### CSS

```css
.skeleton-presets {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(min(100%, 13rem), 1fr));
  align-items: start;
  gap: 1.25rem;
}

.skeleton-presets p {
  margin-block: 0 0.75rem;
}
```

### Card

Mirror the final card hierarchy to minimize layout movement when content arrives.

#### TS

```ts
import { Component } from '@angular/core';
import { AerisCardModule } from '@aeris-ui/core/card';
import { AerisSkeletonModule } from '@aeris-ui/core/skeleton';

@Component({
  selector: 'app-skeleton-card-demo',
  imports: [AerisCardModule, AerisSkeletonModule],
  templateUrl: './skeleton-card.demo.html',
  styleUrl: './skeleton-card.demo.scss'
})
export class SkeletonCardDemo {
}
```

#### HTML

```html
<div>
  <aeris-card
    class="skeleton-card"
    role="article"
    aria-busy="true"
    ariaLabel="Loading article card"
  >
    <div class="skeleton-card__body">
      <aeris-skeleton shape="rectangle" height="10rem" />
      <div class="skeleton-card__header">
        <aeris-skeleton shape="circle" width="2.5rem" />
        <div class="skeleton-card__lines">
          <aeris-skeleton width="55%" />
          <aeris-skeleton width="35%" height="0.625rem" />
        </div>
      </div>
      <div class="skeleton-card__body">
        <aeris-skeleton />
        <aeris-skeleton width="92%" />
        <aeris-skeleton width="68%" />
      </div>
    </div>
  </aeris-card>
</div>
```

#### CSS

```css
.skeleton-profile__lines,
.skeleton-card__lines,
.skeleton-card__body,
.skeleton-list__lines {
  min-width: 0;
  display: grid;
  gap: 0.625rem;
}

.skeleton-card {
  max-width: 24rem;
}

.skeleton-card__header {
  display: grid;
  grid-template-columns: auto minmax(0, 1fr);
  gap: 0.75rem;
  align-items: center;
}
```

### Grid

Responsive grid cells retain their intended dimensions at narrow widths.

#### TS

```ts
import { Component } from '@angular/core';
import { AerisCardModule } from '@aeris-ui/core/card';
import { AerisSkeletonModule } from '@aeris-ui/core/skeleton';

@Component({
  selector: 'app-skeleton-grid-demo',
  imports: [AerisCardModule, AerisSkeletonModule],
  templateUrl: './skeleton-grid.demo.html',
  styleUrl: './skeleton-grid.demo.scss'
})
export class SkeletonGridDemo {
}
```

#### HTML

```html
<div>
  <div
    class="skeleton-grid"
    role="group"
    aria-busy="true"
    aria-label="Loading project grid"
  >
    @for (item of [1, 2, 3]; track item) {
      <aeris-card>
        <div class="skeleton-grid__content">
          <aeris-skeleton shape="rectangle" height="7rem" />
          <aeris-skeleton width="72%" />
          <aeris-skeleton width="48%" height="0.625rem" />
        </div>
      </aeris-card>
    }
  </div>
</div>
```

#### CSS

```css
.skeleton-grid__content {
  display: grid;
  gap: 0.75rem;
}

.skeleton-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(min(100%, 12rem), 1fr));
  gap: 1rem;
}
```

### List

Repeat compact rows while keeping each placeholder contained.

#### TS

```ts
import { Component } from '@angular/core';
import { AerisSkeletonModule } from '@aeris-ui/core/skeleton';

@Component({
  selector: 'app-skeleton-list-demo',
  imports: [AerisSkeletonModule],
  template: `
    <div>
      <ul class="skeleton-list" aria-busy="true" aria-label="Loading conversations">
        @for (item of [1, 2, 3, 4]; track item) {
          <li>
            <aeris-skeleton shape="circle" width="2.75rem" />
            <div class="skeleton-list__lines">
              <aeris-skeleton width="45%" />
              <aeris-skeleton width="72%" height="0.625rem" />
            </div>
            <aeris-skeleton width="2.5rem" height="0.625rem" />
          </li>
        }
      </ul>
    </div>
  `,
  styles: `
    .skeleton-profile__lines,
    .skeleton-card__lines,
    .skeleton-card__body,
    .skeleton-list__lines {
      min-width: 0;
      display: grid;
      gap: 0.625rem;
    }

    .skeleton-list {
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
      gap: 0.5rem;
    }
  `
})
export class SkeletonListDemo {
}
```

### Table

Preserve real table semantics and contain dense layouts on mobile.

#### TS

```ts
import { Component } from '@angular/core';
import { AerisSkeletonModule } from '@aeris-ui/core/skeleton';
import { AerisTableModule, type AerisTableColumn, type AerisTableData } from '@aeris-ui/core/table';

@Component({
  selector: 'app-skeleton-table-demo',
  imports: [AerisSkeletonModule, AerisTableModule],
  template: `
    <div>
      <aeris-table
        caption="Loading product inventory"
        aria-busy="true"
        [data]="tableRows"
        [columns]="tableColumns"
        [hoverable]="false"
        [rowNavigation]="false"
      >
        <ng-template aerisTableCell let-column="column">
          <aeris-skeleton [width]="tableWidths[column.field]" />
        </ng-template>
      </aeris-table>
    </div>
  `
})
export class SkeletonTableDemo {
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
}
```

### Token customization

Create a clearly branded loading treatment with scoped color, radius, and timing tokens.

#### TS

```ts
import { Component } from '@angular/core';
import { AerisSkeletonModule } from '@aeris-ui/core/skeleton';

@Component({
  selector: 'app-skeleton-tokens-demo',
  imports: [AerisSkeletonModule],
  template: `
    <div>
      <aeris-skeleton class="custom-skeleton" shape="rectangle" height="7rem" />
    </div>
  `,
  styles: `
    .custom-skeleton {
      --aeris-skeleton-background: color-mix(in srgb, var(--aeris-primary) 16%, var(--aeris-surface));
      --aeris-skeleton-highlight: color-mix(in srgb, var(--aeris-primary) 36%, var(--aeris-surface));
      --aeris-skeleton-rectangle-radius: 1.25rem;
      --aeris-skeleton-duration: 900ms;
    }
  `
})
export class SkeletonTokensDemo {
}
```

## Accessibility

- Every Skeleton is permanently hidden from assistive technology because its shape is decorative.
- Set aria-busy="true" on the content container being loaded, not on each placeholder.
- Provide concise loading status text when users need an announcement, then replace or remove it when loading finishes.
- Mirror the final content dimensions to reduce layout shifts without implying unavailable controls are interactive.
- Wave and pulse animations stop when reduced motion is requested.
- Width is constrained to the parent, preventing page overflow on narrow screens.

### Keyboard support

| Key | Function |
| --- | --- |
| `Any key` | Skeleton handles no keyboard input and never enters the tab order. |
