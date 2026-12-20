# SplitButton

> Pair a primary action with an accessible popup of related commands.

Aeris 22.0.0-beta.2 is beta software for Angular >=22.0.6 <23.0.0. It is not production ready.

- Package entry point: `@aeris-ui/core/split-button`
- Human-readable documentation: [https://aeris-ui.dev/components/split-button](https://aeris-ui.dev/components/split-button)
- Icons: Aeris accepts consumer-provided icons from any icon library; documentation examples use Lucide.

## Global styles

Load these styles once in the application global stylesheet:

```css
@import '@aeris-ui/core/styles/aeris.css';
@import '@aeris-ui/core/styles/controls.css';
```

## Import

```ts
import { AerisSplitButton, type AerisSplitButtonItem }
from '@aeris-ui/core/split-button';
```

## API

### Inputs

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| `appendTo` | `'self' &#124; 'body' &#124; HTMLElement &#124; ElementRef&lt;HTMLElement&gt; &#124; TemplateRef&lt;unknown&gt; &#124; null &#124; undefined` | `global config or 'self'` | Mounts the action menu locally by default and automatically moves it to document.body when a clipping ancestor is detected. Set 'self', 'body', or a DOM/template target explicitly to override detection. |
| `viewportMargin` | `number &#124; AerisOverlayCollisionPadding` | `8` | Keeps the action menu inside the visual viewport. Per-edge values reserve fixed interface regions. |
| `navigationHandler` | `AerisSplitButtonNavigationHandler &#124; undefined` | `undefined` | Optional framework-routing bridge for routerLink items. Native href navigation is used otherwise. |
| `id` | `string` | `generated` | Stable base ID for the popup relationship and menu items. |
| `label` | `string` | `''` | Primary action label. |
| `icon` | `string` | `''` | Optional primary action glyph when no icon template is supplied. |
| `model` | `readonly AerisSplitButtonItem&lt;T&gt;[]` | `[]` | Popup menu commands, links, separators, and item states. |
| `open` | `boolean (model)` | `false` | Controls popup visibility and supports two-way binding. |
| `type` | `'button' &#124; 'submit' &#124; 'reset'` | `'button'` | Native primary button type. |
| `variant` | `AerisSplitButtonVariant` | `'solid'` | Presentation treatment shared by both segments and independent of color. Options: 'solid', 'outline', 'ghost', 'link'. |
| `severity` | `AerisSplitButtonSeverity` | `'primary'` | Semantic color shared by both segments. Options: 'primary', 'secondary', 'success', 'info', 'warning', 'danger', 'neutral', 'contrast'. |
| `size` | `AerisSplitButtonSize` | `'md'` | Control height and typography size. Options: 'xs', 'sm', 'md', 'lg'. |
| `disabled` | `boolean` | `false` | Disables the primary action and popup trigger. |
| `loading` | `boolean` | `false` | Shows primary progress and disables both segments. |
| `showSpinner` | `boolean` | `true` | Controls the built-in loading spinner without changing loading semantics. |
| `raised` | `boolean` | `false` | Adds elevation. |
| `rounded` | `boolean` | `false` | Uses connected pill-shaped corners. |
| `fluid` | `boolean` | `false` | Fills the available inline width. |
| `closeOnOutsideClick` | `boolean` | `true` | Closes when a pointer clicks outside the component. |
| `menuAriaLabel` | `string` | `'Additional actions'` | Accessible name for the popup menu. |
| `menuStyleClass` | `string` | `''` | Additional popup menu class. |
| `buttonProps` | `AerisSplitButtonProps` | `undefined` | Primary button ARIA label, title, and tabindex. |
| `menuButtonProps` | `AerisSplitButtonProps` | `undefined` | Popup trigger ARIA label, title, and tabindex. |
| `contentTemplate` | `TemplateRef` | `undefined` | Replaces primary action content. |
| `iconTemplate` | `TemplateRef` | `undefined` | Replaces the primary action icon. |
| `loadingIconTemplate` | `TemplateRef` | `undefined` | Replaces the loading indicator. |
| `dropdownIconTemplate` | `TemplateRef` | `undefined` | Replaces the popup trigger icon. |
| `itemTemplate` | `TemplateRef` | `undefined` | Replaces popup item content. |

### Split Button outputs

| Name | Type | Description |
| --- | --- | --- |
| openChange | boolean | Emitted by the open model whenever popup state changes. |
| clicked | MouseEvent | Emitted by the primary action. |
| dropdownClicked | MouseEvent | Emitted when the popup trigger is activated. |
| opened | Event | Emitted after the popup opens. |
| closed | Event | Emitted after the popup closes. |
| itemSelected | AerisSplitButtonCommandEvent | Emitted when an enabled menu item is selected. |

## Interfaces and types

### Interfaces

```ts
interface AerisSplitButtonItem<T = unknown> {
  readonly id?: string;
  readonly label?: string;
  readonly ariaLabel?: string;
  readonly icon?: string;
  readonly disabled?: boolean;
  readonly visible?: boolean;
  readonly separator?: boolean;
  readonly url?: string;
  readonly routerLink?: string | readonly (string | number)[];
  readonly target?: '_blank' | '_self' | '_parent' | '_top';
  readonly rel?: string;
  readonly data?: T;
  readonly command?: (event: AerisSplitButtonCommandEvent<T>) => void;
}

type AerisSplitButtonNavigationHandler = (
  link: string | readonly (string | number)[],
  event: MouseEvent | KeyboardEvent,
) => void;

interface AerisSplitButtonCommandEvent<T = unknown> {
  readonly originalEvent: MouseEvent | KeyboardEvent;
  readonly item: AerisSplitButtonItem<T>;
}

interface AerisSplitButtonProps {
  readonly ariaLabel?: string;
  readonly title?: string;
  readonly tabIndex?: number;
}

type AerisSplitButtonVariant = 'solid' | 'outline' | 'ghost' | 'link';

type AerisSplitButtonSeverity =
  | 'primary' | 'secondary' | 'success' | 'info'
  | 'warning' | 'danger' | 'neutral' | 'contrast';
```

## Design tokens

| Token | Type | Default | Description |
| --- | --- | --- | --- |
| `--aeris-radius-sm` | `CSS custom property` | — | Connected segment corner radius. |
| `--aeris-radius-overlay` | `CSS custom property` | — | Popup menu radius. |
| `--aeris-border` | `CSS custom property` | — | Popup border and connected divider. |
| `--aeris-primary` | `CSS custom property` | — | Primary segments and selected menu feedback. |
| `--aeris-focus` | `CSS custom property` | — | Visible segment and menu focus rings. |

## Examples

### Basic

The main segment runs the default action while the toggle exposes alternatives.

#### TS

```ts
import { Component, signal } from '@angular/core';
import { AerisSplitButton, type AerisSplitButtonItem } from '@aeris-ui/core/split-button';
import { LucideCode, LucideCopy, LucideDownload, LucideDynamicIcon, LucideEdit, LucideSave, LucideTrash2 } from '@lucide/angular';

@Component({
  selector: 'app-split-basic-demo',
  imports: [AerisSplitButton, LucideDynamicIcon],
  templateUrl: './split-basic.demo.html',
  styleUrl: './split-basic.demo.scss'
})
export class SplitBasicDemo {

  protected readonly icons = { Copy: LucideCopy, Download: LucideDownload, Edit: LucideEdit, Github: LucideCode, Save: LucideSave, Trash2: LucideTrash2 };

  protected readonly lastAction = signal('None');
  protected readonly items: readonly AerisSplitButtonItem[] = [
    { label: 'Save draft', icon: 'save', command: () => this.lastAction.set('Save draft') },
    { label: 'Save a copy', icon: 'copy', command: () => this.lastAction.set('Save a copy') },
    { separator: true },
    { label: 'Export', icon: 'export', command: () => this.lastAction.set('Export') },
  ];

  protected save(): void {
    this.lastAction.set('Save');
  }
}
```

#### HTML

```html
<ng-template #primaryIcon>
  <svg class="split-template-icon" [lucideIcon]="icons.Save"></svg>
</ng-template>

<ng-template #itemIcon let-action>
  @switch (action.icon) {
    @case ('save') {
      <svg class="split-template-icon" [lucideIcon]="icons.Save"></svg>
      <span>{{ action.label }}</span>
    }
    @case ('copy') {
      <svg class="split-template-icon" [lucideIcon]="icons.Copy"></svg>
      <span>{{ action.label }}</span>
    }
    @case ('export') {
      <svg class="split-template-icon" [lucideIcon]="icons.Download"></svg>
      <span>{{ action.label }}</span>
    }
    @case ('edit') {
      <svg class="split-template-icon" [lucideIcon]="icons.Edit"></svg>
      <span>{{ action.label }}</span>
    }
    @case ('delete') {
      <svg class="split-template-icon" [lucideIcon]="icons.Trash2"></svg>
      <span>{{ action.label }}</span>
    }
    @case ('github') {
      <svg class="split-template-icon" [lucideIcon]="icons.Github"></svg>
      <span>{{ action.label }}</span>
    }
    @default {
      <span>{{ action.label }}</span>
    }
  }
</ng-template>

<div class="split-stage split-stage--status aeris-example-row">
  <aeris-split-button
    label="Save"
    [model]="items"
    [iconTemplate]="primaryIcon"
    [itemTemplate]="itemIcon"
    (clicked)="save()"
  />
  <span class="split-result" role="status" aria-live="polite">
    Last action: {{ lastAction() }}
  </span>
</div>
```

#### CSS

```css
.aeris-example-row {
  display: flex;
  gap: 0.5625rem;
  min-width: 0;
  flex-wrap: wrap;
  align-items: center;
}

svg:where([lucideIcon]) {
  width: var(--aeris-icon-size, 1rem);
  height: var(--aeris-icon-size, 1rem);
  flex-shrink: 0;
  stroke-width: 2;
}

@media (max-width: 42rem) {
  .aeris-example-row {
    max-width: 100%;
    flex-wrap: wrap;
  }
}

.split-stage {
  width: 100%;
  min-height: 13rem;
  display: flex;
  align-items: flex-start;
  justify-content: center;
  gap: 0.75rem;
  padding: 1rem;
}

.split-stage--status {
  flex-direction: column;
  align-items: center;
  justify-content: flex-start;
}

.split-result {
  color: var(--aeris-text-2);
  font-size: 0.8125rem;
  text-align: center;
}

.split-template-icon {
  width: var(--aeris-icon-size, 1rem);
  height: var(--aeris-icon-size, 1rem);
  fill: none;
  stroke: currentColor;
  stroke-width: 1.8;
  stroke-linecap: round;
  stroke-linejoin: round;
}

@media (max-width: 40rem) {
  .split-stage {
      min-height: 14rem;
      padding-inline: 0;
      flex-wrap: wrap;
    }
}
```

### Severity

Semantic severities apply consistently to both connected segments.

#### TS

```ts
import { Component, signal } from '@angular/core';
import { AerisSplitButton, type AerisSplitButtonItem } from '@aeris-ui/core/split-button';
import { LucideCode, LucideCopy, LucideDownload, LucideDynamicIcon, LucideEdit, LucideSave, LucideTrash2 } from '@lucide/angular';

@Component({
  selector: 'app-split-severity-demo',
  imports: [AerisSplitButton, LucideDynamicIcon],
  templateUrl: './split-severity.demo.html',
  styleUrl: './split-severity.demo.scss'
})
export class SplitSeverityDemo {

  protected readonly icons = { Copy: LucideCopy, Download: LucideDownload, Edit: LucideEdit, Github: LucideCode, Save: LucideSave, Trash2: LucideTrash2 };

  protected readonly lastAction = signal('None');

  protected readonly items: readonly AerisSplitButtonItem[] = [
      { label: 'Save draft', icon: 'save', command: () => this.lastAction.set('Save draft') },
      { label: 'Save a copy', icon: 'copy', command: () => this.lastAction.set('Save a copy') },
      { separator: true },
      { label: 'Export', icon: 'export', command: () => this.lastAction.set('Export') },
    ];

  protected save(): void {
      this.lastAction.set('Save');
    }
}
```

#### HTML

```html
<ng-template #primaryIcon>
  <svg class="split-template-icon" [lucideIcon]="icons.Save"></svg>
</ng-template>

<ng-template #itemIcon let-action>
  @switch (action.icon) {
    @case ('save') {
      <svg class="split-template-icon" [lucideIcon]="icons.Save"></svg>
      <span>{{ action.label }}</span>
    }
    @case ('copy') {
      <svg class="split-template-icon" [lucideIcon]="icons.Copy"></svg>
      <span>{{ action.label }}</span>
    }
    @case ('export') {
      <svg class="split-template-icon" [lucideIcon]="icons.Download"></svg>
      <span>{{ action.label }}</span>
    }
    @case ('edit') {
      <svg class="split-template-icon" [lucideIcon]="icons.Edit"></svg>
      <span>{{ action.label }}</span>
    }
    @case ('delete') {
      <svg class="split-template-icon" [lucideIcon]="icons.Trash2"></svg>
      <span>{{ action.label }}</span>
    }
    @case ('github') {
      <svg class="split-template-icon" [lucideIcon]="icons.Github"></svg>
      <span>{{ action.label }}</span>
    }
    @default {
      <span>{{ action.label }}</span>
    }
  }
</ng-template>

<div class="split-stage wrap aeris-example-row">
  <aeris-split-button
    label="Success"
    severity="success"
    [model]="items"
    [iconTemplate]="primaryIcon"
    [itemTemplate]="itemIcon"
  />
  <aeris-split-button
    label="Info"
    severity="info"
    [model]="items"
    [iconTemplate]="primaryIcon"
    [itemTemplate]="itemIcon"
  />
  <aeris-split-button
    label="Warning"
    severity="warning"
    [model]="items"
    [iconTemplate]="primaryIcon"
    [itemTemplate]="itemIcon"
  />
  <aeris-split-button
    label="Danger"
    severity="danger"
    [model]="items"
    [iconTemplate]="primaryIcon"
    [itemTemplate]="itemIcon"
  />
  <aeris-split-button
    label="Contrast"
    severity="contrast"
    [model]="items"
    [iconTemplate]="primaryIcon"
    [itemTemplate]="itemIcon"
  />
</div>
```

#### CSS

```css
.aeris-example-row {
  display: flex;
  gap: 0.5625rem;
  min-width: 0;
  flex-wrap: wrap;
  align-items: center;
}

.wrap {
  display: flex;
  gap: 0.5625rem;
  flex-wrap: wrap;
}

svg:where([lucideIcon]) {
  width: var(--aeris-icon-size, 1rem);
  height: var(--aeris-icon-size, 1rem);
  flex-shrink: 0;
  stroke-width: 2;
}

@media (max-width: 42rem) {
  .aeris-example-row {
    max-width: 100%;
    flex-wrap: wrap;
  }
}

.split-stage {
  width: 100%;
  min-height: 13rem;
  display: flex;
  align-items: flex-start;
  justify-content: center;
  gap: 0.75rem;
  padding: 1rem;
}

.split-template-icon {
  width: var(--aeris-icon-size, 1rem);
  height: var(--aeris-icon-size, 1rem);
  fill: none;
  stroke: currentColor;
  stroke-width: 1.8;
  stroke-linecap: round;
  stroke-linejoin: round;
}

@media (max-width: 40rem) {
  .split-stage {
      min-height: 14rem;
      padding-inline: 0;
      flex-wrap: wrap;
    }
}
```

### Variants

Solid, outline, ghost, and link treatments reuse the Button presentation contract independently of severity color.

#### TS

```ts
import { Component, signal } from '@angular/core';
import { AerisSplitButton, type AerisSplitButtonItem } from '@aeris-ui/core/split-button';
import { LucideCode, LucideCopy, LucideDownload, LucideDynamicIcon, LucideEdit, LucideSave, LucideTrash2 } from '@lucide/angular';

@Component({
  selector: 'app-split-variants-demo',
  imports: [AerisSplitButton, LucideDynamicIcon],
  templateUrl: './split-variants.demo.html',
  styleUrl: './split-variants.demo.scss'
})
export class SplitVariantsDemo {

  protected readonly icons = { Copy: LucideCopy, Download: LucideDownload, Edit: LucideEdit, Github: LucideCode, Save: LucideSave, Trash2: LucideTrash2 };

  protected readonly lastAction = signal('None');

  protected readonly items: readonly AerisSplitButtonItem[] = [
      { label: 'Save draft', icon: 'save', command: () => this.lastAction.set('Save draft') },
      { label: 'Save a copy', icon: 'copy', command: () => this.lastAction.set('Save a copy') },
      { separator: true },
      { label: 'Export', icon: 'export', command: () => this.lastAction.set('Export') },
    ];

  protected save(): void {
      this.lastAction.set('Save');
    }
}
```

#### HTML

```html
<ng-template #primaryIcon>
  <svg class="split-template-icon" [lucideIcon]="icons.Save"></svg>
</ng-template>

<ng-template #itemIcon let-action>
  @switch (action.icon) {
    @case ('save') {
      <svg class="split-template-icon" [lucideIcon]="icons.Save"></svg>
      <span>{{ action.label }}</span>
    }
    @case ('copy') {
      <svg class="split-template-icon" [lucideIcon]="icons.Copy"></svg>
      <span>{{ action.label }}</span>
    }
    @case ('export') {
      <svg class="split-template-icon" [lucideIcon]="icons.Download"></svg>
      <span>{{ action.label }}</span>
    }
    @case ('edit') {
      <svg class="split-template-icon" [lucideIcon]="icons.Edit"></svg>
      <span>{{ action.label }}</span>
    }
    @case ('delete') {
      <svg class="split-template-icon" [lucideIcon]="icons.Trash2"></svg>
      <span>{{ action.label }}</span>
    }
    @case ('github') {
      <svg class="split-template-icon" [lucideIcon]="icons.Github"></svg>
      <span>{{ action.label }}</span>
    }
    @default {
      <span>{{ action.label }}</span>
    }
  }
</ng-template>

<div class="split-stage wrap aeris-example-row">
  <aeris-split-button
    label="Default"
    [model]="items"
    [iconTemplate]="primaryIcon"
    [itemTemplate]="itemIcon"
  />
  <aeris-split-button
    variant="outline"
    label="Outlined"
    [model]="items"
    [iconTemplate]="primaryIcon"
    [itemTemplate]="itemIcon"
  />
  <aeris-split-button
    variant="ghost"
    label="Text"
    [model]="items"
    [iconTemplate]="primaryIcon"
    [itemTemplate]="itemIcon"
  />
  <aeris-split-button
    severity="neutral"
    label="Plain"
    [model]="items"
    [iconTemplate]="primaryIcon"
    [itemTemplate]="itemIcon"
  />
</div>
```

#### CSS

```css
.aeris-example-row {
  display: flex;
  gap: 0.5625rem;
  min-width: 0;
  flex-wrap: wrap;
  align-items: center;
}

.wrap {
  display: flex;
  gap: 0.5625rem;
  flex-wrap: wrap;
}

svg:where([lucideIcon]) {
  width: var(--aeris-icon-size, 1rem);
  height: var(--aeris-icon-size, 1rem);
  flex-shrink: 0;
  stroke-width: 2;
}

@media (max-width: 42rem) {
  .aeris-example-row {
    max-width: 100%;
    flex-wrap: wrap;
  }
}

.split-stage {
  width: 100%;
  min-height: 13rem;
  display: flex;
  align-items: flex-start;
  justify-content: center;
  gap: 0.75rem;
  padding: 1rem;
}

.split-template-icon {
  width: var(--aeris-icon-size, 1rem);
  height: var(--aeris-icon-size, 1rem);
  fill: none;
  stroke: currentColor;
  stroke-width: 1.8;
  stroke-linecap: round;
  stroke-linejoin: round;
}

@media (max-width: 40rem) {
  .split-stage {
      min-height: 14rem;
      padding-inline: 0;
      flex-wrap: wrap;
    }
}
```

### Sizes

All Button sizes are available without changing popup interaction.

#### TS

```ts
import { Component, signal } from '@angular/core';
import { AerisSplitButton, type AerisSplitButtonItem } from '@aeris-ui/core/split-button';
import { LucideCode, LucideCopy, LucideDownload, LucideDynamicIcon, LucideEdit, LucideSave, LucideTrash2 } from '@lucide/angular';

@Component({
  selector: 'app-split-sizes-demo',
  imports: [AerisSplitButton, LucideDynamicIcon],
  templateUrl: './split-sizes.demo.html',
  styleUrl: './split-sizes.demo.scss'
})
export class SplitSizesDemo {

  protected readonly icons = { Copy: LucideCopy, Download: LucideDownload, Edit: LucideEdit, Github: LucideCode, Save: LucideSave, Trash2: LucideTrash2 };

  protected readonly lastAction = signal('None');

  protected readonly items: readonly AerisSplitButtonItem[] = [
      { label: 'Save draft', icon: 'save', command: () => this.lastAction.set('Save draft') },
      { label: 'Save a copy', icon: 'copy', command: () => this.lastAction.set('Save a copy') },
      { separator: true },
      { label: 'Export', icon: 'export', command: () => this.lastAction.set('Export') },
    ];

  protected save(): void {
      this.lastAction.set('Save');
    }
}
```

#### HTML

```html
<ng-template #primaryIcon>
  <svg class="split-template-icon" [lucideIcon]="icons.Save"></svg>
</ng-template>

<ng-template #itemIcon let-action>
  @switch (action.icon) {
    @case ('save') {
      <svg class="split-template-icon" [lucideIcon]="icons.Save"></svg>
      <span>{{ action.label }}</span>
    }
    @case ('copy') {
      <svg class="split-template-icon" [lucideIcon]="icons.Copy"></svg>
      <span>{{ action.label }}</span>
    }
    @case ('export') {
      <svg class="split-template-icon" [lucideIcon]="icons.Download"></svg>
      <span>{{ action.label }}</span>
    }
    @case ('edit') {
      <svg class="split-template-icon" [lucideIcon]="icons.Edit"></svg>
      <span>{{ action.label }}</span>
    }
    @case ('delete') {
      <svg class="split-template-icon" [lucideIcon]="icons.Trash2"></svg>
      <span>{{ action.label }}</span>
    }
    @case ('github') {
      <svg class="split-template-icon" [lucideIcon]="icons.Github"></svg>
      <span>{{ action.label }}</span>
    }
    @default {
      <span>{{ action.label }}</span>
    }
  }
</ng-template>

<div class="split-stage wrap aeris-example-row">
  <aeris-split-button
    label="Extra small"
    size="xs"
    [model]="items"
    [iconTemplate]="primaryIcon"
    [itemTemplate]="itemIcon"
  />
  <aeris-split-button
    label="Small"
    size="sm"
    [model]="items"
    [iconTemplate]="primaryIcon"
    [itemTemplate]="itemIcon"
  />
  <aeris-split-button
    label="Medium"
    [model]="items"
    [iconTemplate]="primaryIcon"
    [itemTemplate]="itemIcon"
  />
  <aeris-split-button
    label="Large"
    size="lg"
    [model]="items"
    [iconTemplate]="primaryIcon"
    [itemTemplate]="itemIcon"
  />
</div>
```

#### CSS

```css
.aeris-example-row {
  display: flex;
  gap: 0.5625rem;
  min-width: 0;
  flex-wrap: wrap;
  align-items: center;
}

.wrap {
  display: flex;
  gap: 0.5625rem;
  flex-wrap: wrap;
}

svg:where([lucideIcon]) {
  width: var(--aeris-icon-size, 1rem);
  height: var(--aeris-icon-size, 1rem);
  flex-shrink: 0;
  stroke-width: 2;
}

@media (max-width: 42rem) {
  .aeris-example-row {
    max-width: 100%;
    flex-wrap: wrap;
  }
}

.split-stage {
  width: 100%;
  min-height: 13rem;
  display: flex;
  align-items: flex-start;
  justify-content: center;
  gap: 0.75rem;
  padding: 1rem;
}

.split-template-icon {
  width: var(--aeris-icon-size, 1rem);
  height: var(--aeris-icon-size, 1rem);
  fill: none;
  stroke: currentColor;
  stroke-width: 1.8;
  stroke-linecap: round;
  stroke-linejoin: round;
}

@media (max-width: 40rem) {
  .split-stage {
      min-height: 14rem;
      padding-inline: 0;
      flex-wrap: wrap;
    }
}
```

### Raised, rounded, and fluid

Shape and layout modifiers preserve the connected control geometry.

#### TS

```ts
import { Component, signal } from '@angular/core';
import { AerisSplitButton, type AerisSplitButtonItem } from '@aeris-ui/core/split-button';
import { LucideCode, LucideCopy, LucideDownload, LucideDynamicIcon, LucideEdit, LucideSave, LucideTrash2 } from '@lucide/angular';

@Component({
  selector: 'app-split-shape-demo',
  imports: [AerisSplitButton, LucideDynamicIcon],
  templateUrl: './split-shape.demo.html',
  styleUrl: './split-shape.demo.scss'
})
export class SplitShapeDemo {

  protected readonly icons = { Copy: LucideCopy, Download: LucideDownload, Edit: LucideEdit, Github: LucideCode, Save: LucideSave, Trash2: LucideTrash2 };

  protected readonly lastAction = signal('None');

  protected readonly items: readonly AerisSplitButtonItem[] = [
      { label: 'Save draft', icon: 'save', command: () => this.lastAction.set('Save draft') },
      { label: 'Save a copy', icon: 'copy', command: () => this.lastAction.set('Save a copy') },
      { separator: true },
      { label: 'Export', icon: 'export', command: () => this.lastAction.set('Export') },
    ];

  protected save(): void {
      this.lastAction.set('Save');
    }
}
```

#### HTML

```html
<ng-template #primaryIcon>
  <svg class="split-template-icon" [lucideIcon]="icons.Save"></svg>
</ng-template>

<ng-template #itemIcon let-action>
  @switch (action.icon) {
    @case ('save') {
      <svg class="split-template-icon" [lucideIcon]="icons.Save"></svg>
      <span>{{ action.label }}</span>
    }
    @case ('copy') {
      <svg class="split-template-icon" [lucideIcon]="icons.Copy"></svg>
      <span>{{ action.label }}</span>
    }
    @case ('export') {
      <svg class="split-template-icon" [lucideIcon]="icons.Download"></svg>
      <span>{{ action.label }}</span>
    }
    @case ('edit') {
      <svg class="split-template-icon" [lucideIcon]="icons.Edit"></svg>
      <span>{{ action.label }}</span>
    }
    @case ('delete') {
      <svg class="split-template-icon" [lucideIcon]="icons.Trash2"></svg>
      <span>{{ action.label }}</span>
    }
    @case ('github') {
      <svg class="split-template-icon" [lucideIcon]="icons.Github"></svg>
      <span>{{ action.label }}</span>
    }
    @default {
      <span>{{ action.label }}</span>
    }
  }
</ng-template>

<div class="split-stage split-stage--fluid aeris-example-row">
  <div class="wrap">
    <aeris-split-button
      label="Raised"
      raised
      [model]="items"
      [iconTemplate]="primaryIcon"
      [itemTemplate]="itemIcon"
    />
    <aeris-split-button
      label="Rounded"
      rounded
      [model]="items"
      [iconTemplate]="primaryIcon"
      [itemTemplate]="itemIcon"
    />
  </div>
  <aeris-split-button
    label="Full width"
    fluid
    [model]="items"
    [iconTemplate]="primaryIcon"
    [itemTemplate]="itemIcon"
  />
</div>
```

#### CSS

```css
.aeris-example-row {
  display: flex;
  gap: 0.5625rem;
  min-width: 0;
  flex-wrap: wrap;
  align-items: center;
}

.wrap {
  display: flex;
  gap: 0.5625rem;
  flex-wrap: wrap;
}

svg:where([lucideIcon]) {
  width: var(--aeris-icon-size, 1rem);
  height: var(--aeris-icon-size, 1rem);
  flex-shrink: 0;
  stroke-width: 2;
}

@media (max-width: 42rem) {
  .aeris-example-row {
    max-width: 100%;
    flex-wrap: wrap;
  }
}

.split-stage {
  width: 100%;
  min-height: 13rem;
  display: flex;
  align-items: flex-start;
  justify-content: center;
  gap: 0.75rem;
  padding: 1rem;
}

.split-stage--fluid {
  display: block;
  justify-content: initial;
}

.split-template-icon {
  width: var(--aeris-icon-size, 1rem);
  height: var(--aeris-icon-size, 1rem);
  fill: none;
  stroke: currentColor;
  stroke-width: 1.8;
  stroke-linecap: round;
  stroke-linejoin: round;
}

@media (max-width: 40rem) {
  .split-stage {
      min-height: 14rem;
      padding-inline: 0;
      flex-wrap: wrap;
    }
}
```

### Loading and disabled

Loading disables both segments to prevent duplicate primary or menu actions.

#### TS

```ts
import { Component, signal } from '@angular/core';
import { AerisSplitButton, type AerisSplitButtonItem } from '@aeris-ui/core/split-button';
import { LucideCode, LucideCopy, LucideDownload, LucideDynamicIcon, LucideEdit, LucideSave, LucideTrash2 } from '@lucide/angular';

@Component({
  selector: 'app-split-states-demo',
  imports: [AerisSplitButton, LucideDynamicIcon],
  templateUrl: './split-states.demo.html',
  styleUrl: './split-states.demo.scss'
})
export class SplitStatesDemo {

  protected readonly icons = { Copy: LucideCopy, Download: LucideDownload, Edit: LucideEdit, Github: LucideCode, Save: LucideSave, Trash2: LucideTrash2 };

  protected readonly loading = signal(false);

  protected readonly lastAction = signal('None');

  protected readonly items: readonly AerisSplitButtonItem[] = [
      { label: 'Save draft', icon: 'save', command: () => this.lastAction.set('Save draft') },
      { label: 'Save a copy', icon: 'copy', command: () => this.lastAction.set('Save a copy') },
      { separator: true },
      { label: 'Export', icon: 'export', command: () => this.lastAction.set('Export') },
    ];

  protected save(): void {
      this.lastAction.set('Save');
    }

  protected simulateLoading(): void {
      this.loading.set(true);
      globalThis.setTimeout(() => this.loading.set(false), 1400);
    }
}
```

#### HTML

```html
<ng-template #primaryIcon>
  <svg class="split-template-icon" [lucideIcon]="icons.Save"></svg>
</ng-template>

<ng-template #itemIcon let-action>
  @switch (action.icon) {
    @case ('save') {
      <svg class="split-template-icon" [lucideIcon]="icons.Save"></svg>
      <span>{{ action.label }}</span>
    }
    @case ('copy') {
      <svg class="split-template-icon" [lucideIcon]="icons.Copy"></svg>
      <span>{{ action.label }}</span>
    }
    @case ('export') {
      <svg class="split-template-icon" [lucideIcon]="icons.Download"></svg>
      <span>{{ action.label }}</span>
    }
    @case ('edit') {
      <svg class="split-template-icon" [lucideIcon]="icons.Edit"></svg>
      <span>{{ action.label }}</span>
    }
    @case ('delete') {
      <svg class="split-template-icon" [lucideIcon]="icons.Trash2"></svg>
      <span>{{ action.label }}</span>
    }
    @case ('github') {
      <svg class="split-template-icon" [lucideIcon]="icons.Github"></svg>
      <span>{{ action.label }}</span>
    }
    @default {
      <span>{{ action.label }}</span>
    }
  }
</ng-template>

<div class="split-stage aeris-example-row">
  <aeris-split-button
    label="Save"
    [model]="items"
    [iconTemplate]="primaryIcon"
    [itemTemplate]="itemIcon"
    [loading]="loading()"
    (clicked)="simulateLoading()"
  />
  <aeris-split-button
    label="Unavailable"
    [model]="items"
    [iconTemplate]="primaryIcon"
    [itemTemplate]="itemIcon"
    disabled
  />
</div>
```

#### CSS

```css
.aeris-example-row {
  display: flex;
  gap: 0.5625rem;
  min-width: 0;
  flex-wrap: wrap;
  align-items: center;
}

svg:where([lucideIcon]) {
  width: var(--aeris-icon-size, 1rem);
  height: var(--aeris-icon-size, 1rem);
  flex-shrink: 0;
  stroke-width: 2;
}

@media (max-width: 42rem) {
  .aeris-example-row {
    max-width: 100%;
    flex-wrap: wrap;
  }
}

.split-stage {
  width: 100%;
  min-height: 13rem;
  display: flex;
  align-items: flex-start;
  justify-content: center;
  gap: 0.75rem;
  padding: 1rem;
}

.split-template-icon {
  width: var(--aeris-icon-size, 1rem);
  height: var(--aeris-icon-size, 1rem);
  fill: none;
  stroke: currentColor;
  stroke-width: 1.8;
  stroke-linecap: round;
  stroke-linejoin: round;
}

@media (max-width: 40rem) {
  .split-stage {
      min-height: 14rem;
      padding-inline: 0;
      flex-wrap: wrap;
    }
}
```

### Controlled popup

Use two-way binding when application state owns popup visibility.

#### TS

```ts
import { Component, signal } from '@angular/core';
import { AerisSplitButton, type AerisSplitButtonItem } from '@aeris-ui/core/split-button';
import { LucideCode, LucideCopy, LucideDownload, LucideDynamicIcon, LucideEdit, LucideSave, LucideTrash2 } from '@lucide/angular';

@Component({
  selector: 'app-split-controlled-demo',
  imports: [AerisSplitButton, LucideDynamicIcon],
  templateUrl: './split-controlled.demo.html',
  styleUrl: './split-controlled.demo.scss'
})
export class SplitControlledDemo {

  protected readonly icons = { Copy: LucideCopy, Download: LucideDownload, Edit: LucideEdit, Github: LucideCode, Save: LucideSave, Trash2: LucideTrash2 };

  protected readonly lastAction = signal('None');

  protected readonly items: readonly AerisSplitButtonItem[] = [
      { label: 'Save draft', icon: 'save', command: () => this.lastAction.set('Save draft') },
      { label: 'Save a copy', icon: 'copy', command: () => this.lastAction.set('Save a copy') },
      { separator: true },
      { label: 'Export', icon: 'export', command: () => this.lastAction.set('Export') },
    ];

  protected save(): void {
      this.lastAction.set('Save');
    }

  protected readonly open = signal(false);

  protected closeMenu(): void {
    this.open.set(false);
  }
}
```

#### HTML

```html
<ng-template #primaryIcon>
  <svg class="split-template-icon" [lucideIcon]="icons.Save"></svg>
</ng-template>

<ng-template #itemIcon let-action>
  @switch (action.icon) {
    @case ('save') {
      <svg class="split-template-icon" [lucideIcon]="icons.Save"></svg>
      <span>{{ action.label }}</span>
    }
    @case ('copy') {
      <svg class="split-template-icon" [lucideIcon]="icons.Copy"></svg>
      <span>{{ action.label }}</span>
    }
    @case ('export') {
      <svg class="split-template-icon" [lucideIcon]="icons.Download"></svg>
      <span>{{ action.label }}</span>
    }
    @case ('edit') {
      <svg class="split-template-icon" [lucideIcon]="icons.Edit"></svg>
      <span>{{ action.label }}</span>
    }
    @case ('delete') {
      <svg class="split-template-icon" [lucideIcon]="icons.Trash2"></svg>
      <span>{{ action.label }}</span>
    }
    @case ('github') {
      <svg class="split-template-icon" [lucideIcon]="icons.Github"></svg>
      <span>{{ action.label }}</span>
    }
    @default {
      <span>{{ action.label }}</span>
    }
  }
</ng-template>

<div class="split-stage aeris-example-row">
  <aeris-split-button
    label="Controlled"
    [model]="items"
    [iconTemplate]="primaryIcon"
    [itemTemplate]="itemIcon"
    [(open)]="open"
  />
  <span class="split-result">Open: {{ open() }}</span>
</div>
```

#### CSS

```css
.aeris-example-row {
  display: flex;
  gap: 0.5625rem;
  min-width: 0;
  flex-wrap: wrap;
  align-items: center;
}

svg:where([lucideIcon]) {
  width: var(--aeris-icon-size, 1rem);
  height: var(--aeris-icon-size, 1rem);
  flex-shrink: 0;
  stroke-width: 2;
}

@media (max-width: 42rem) {
  .aeris-example-row {
    max-width: 100%;
    flex-wrap: wrap;
  }
}

.split-stage {
  width: 100%;
  min-height: 13rem;
  display: flex;
  align-items: flex-start;
  justify-content: center;
  gap: 0.75rem;
  padding: 1rem;
}

.split-result {
  color: var(--aeris-text-2);
  font-size: 0.8125rem;
  text-align: center;
}

.split-template-icon {
  width: var(--aeris-icon-size, 1rem);
  height: var(--aeris-icon-size, 1rem);
  fill: none;
  stroke: currentColor;
  stroke-width: 1.8;
  stroke-linecap: round;
  stroke-linejoin: round;
}

@media (max-width: 40rem) {
  .split-stage {
      min-height: 14rem;
      padding-inline: 0;
      flex-wrap: wrap;
    }
}
```

### Menu item states

Items support commands, separators, disabled and hidden states, external URLs, and router links.

#### TS

```ts
import { Component } from '@angular/core';
import { AerisSplitButton, type AerisSplitButtonItem } from '@aeris-ui/core/split-button';
import { LucideCode, LucideCopy, LucideDownload, LucideDynamicIcon, LucideEdit, LucideSave, LucideTrash2 } from '@lucide/angular';

@Component({
  selector: 'app-split-menu-items-demo',
  imports: [AerisSplitButton, LucideDynamicIcon],
  templateUrl: './split-menu-items.demo.html',
  styleUrl: './split-menu-items.demo.scss'
})
export class SplitMenuItemsDemo {

  protected readonly icons = { Copy: LucideCopy, Download: LucideDownload, Edit: LucideEdit, Github: LucideCode, Save: LucideSave, Trash2: LucideTrash2 };

  protected readonly stateItems:
    readonly AerisSplitButtonItem[] = [
      { label: 'Edit', icon: 'edit' },
      { label: 'Delete', icon: 'delete', disabled: true },
      { label: 'Hidden', visible: false },
      { separator: true },
      {
        label: 'Open GitHub',
        icon: 'github',
        url: 'https://github.com',
        target: '_blank',
        rel: 'noopener noreferrer',
      },
    ];
}
```

#### HTML

```html
<ng-template #primaryIcon>
  <svg class="split-template-icon" [lucideIcon]="icons.Save"></svg>
</ng-template>

<ng-template #itemIcon let-action>
  @switch (action.icon) {
    @case ('save') {
      <svg class="split-template-icon" [lucideIcon]="icons.Save"></svg>
      <span>{{ action.label }}</span>
    }
    @case ('copy') {
      <svg class="split-template-icon" [lucideIcon]="icons.Copy"></svg>
      <span>{{ action.label }}</span>
    }
    @case ('export') {
      <svg class="split-template-icon" [lucideIcon]="icons.Download"></svg>
      <span>{{ action.label }}</span>
    }
    @case ('edit') {
      <svg class="split-template-icon" [lucideIcon]="icons.Edit"></svg>
      <span>{{ action.label }}</span>
    }
    @case ('delete') {
      <svg class="split-template-icon" [lucideIcon]="icons.Trash2"></svg>
      <span>{{ action.label }}</span>
    }
    @case ('github') {
      <svg class="split-template-icon" [lucideIcon]="icons.Github"></svg>
      <span>{{ action.label }}</span>
    }
    @default {
      <span>{{ action.label }}</span>
    }
  }
</ng-template>

<div class="split-stage aeris-example-row">
  <aeris-split-button
    label="Manage"
    [model]="stateItems"
    [iconTemplate]="primaryIcon"
    [itemTemplate]="itemIcon"
  />
</div>
```

#### CSS

```css
.aeris-example-row {
  display: flex;
  gap: 0.5625rem;
  min-width: 0;
  flex-wrap: wrap;
  align-items: center;
}

svg:where([lucideIcon]) {
  width: var(--aeris-icon-size, 1rem);
  height: var(--aeris-icon-size, 1rem);
  flex-shrink: 0;
  stroke-width: 2;
}

@media (max-width: 42rem) {
  .aeris-example-row {
    max-width: 100%;
    flex-wrap: wrap;
  }
}

.split-stage {
  width: 100%;
  min-height: 13rem;
  display: flex;
  align-items: flex-start;
  justify-content: center;
  gap: 0.75rem;
  padding: 1rem;
}

.split-template-icon {
  width: var(--aeris-icon-size, 1rem);
  height: var(--aeris-icon-size, 1rem);
  fill: none;
  stroke: currentColor;
  stroke-width: 1.8;
  stroke-linecap: round;
  stroke-linejoin: round;
}

@media (max-width: 40rem) {
  .split-stage {
      min-height: 14rem;
      padding-inline: 0;
      flex-wrap: wrap;
    }
}
```

### Button properties

Forward accessible labels, titles, and tabindex values to either segment independently.

#### TS

```ts
import { Component, signal } from '@angular/core';
import { AerisSplitButton, type AerisSplitButtonItem } from '@aeris-ui/core/split-button';
import { LucideCode, LucideCopy, LucideDownload, LucideDynamicIcon, LucideEdit, LucideSave, LucideTrash2 } from '@lucide/angular';

@Component({
  selector: 'app-split-props-demo',
  imports: [AerisSplitButton, LucideDynamicIcon],
  templateUrl: './split-props.demo.html',
  styleUrl: './split-props.demo.scss'
})
export class SplitPropsDemo {

  protected readonly icons = { Copy: LucideCopy, Download: LucideDownload, Edit: LucideEdit, Github: LucideCode, Save: LucideSave, Trash2: LucideTrash2 };

  protected readonly lastAction = signal('None');

  protected readonly items: readonly AerisSplitButtonItem[] = [
      { label: 'Save draft', icon: 'save', command: () => this.lastAction.set('Save draft') },
      { label: 'Save a copy', icon: 'copy', command: () => this.lastAction.set('Save a copy') },
      { separator: true },
      { label: 'Export', icon: 'export', command: () => this.lastAction.set('Export') },
    ];

  protected save(): void {
      this.lastAction.set('Save');
    }
}
```

#### HTML

```html
<ng-template #primaryIcon>
  <svg class="split-template-icon" [lucideIcon]="icons.Save"></svg>
</ng-template>

<ng-template #itemIcon let-action>
  @switch (action.icon) {
    @case ('save') {
      <svg class="split-template-icon" [lucideIcon]="icons.Save"></svg>
      <span>{{ action.label }}</span>
    }
    @case ('copy') {
      <svg class="split-template-icon" [lucideIcon]="icons.Copy"></svg>
      <span>{{ action.label }}</span>
    }
    @case ('export') {
      <svg class="split-template-icon" [lucideIcon]="icons.Download"></svg>
      <span>{{ action.label }}</span>
    }
    @case ('edit') {
      <svg class="split-template-icon" [lucideIcon]="icons.Edit"></svg>
      <span>{{ action.label }}</span>
    }
    @case ('delete') {
      <svg class="split-template-icon" [lucideIcon]="icons.Trash2"></svg>
      <span>{{ action.label }}</span>
    }
    @case ('github') {
      <svg class="split-template-icon" [lucideIcon]="icons.Github"></svg>
      <span>{{ action.label }}</span>
    }
    @default {
      <span>{{ action.label }}</span>
    }
  }
</ng-template>

<div class="split-stage aeris-example-row">
  <aeris-split-button
    label="Deploy"
    [model]="items"
    [iconTemplate]="primaryIcon"
    [itemTemplate]="itemIcon"
    [buttonProps]="{ title: 'Deploy current build' }"
    [menuButtonProps]="{
      ariaLabel: 'Choose deployment action',
      title: 'More deployment actions',
    }"
  />
</div>
```

#### CSS

```css
.aeris-example-row {
  display: flex;
  gap: 0.5625rem;
  min-width: 0;
  flex-wrap: wrap;
  align-items: center;
}

svg:where([lucideIcon]) {
  width: var(--aeris-icon-size, 1rem);
  height: var(--aeris-icon-size, 1rem);
  flex-shrink: 0;
  stroke-width: 2;
}

@media (max-width: 42rem) {
  .aeris-example-row {
    max-width: 100%;
    flex-wrap: wrap;
  }
}

.split-stage {
  width: 100%;
  min-height: 13rem;
  display: flex;
  align-items: flex-start;
  justify-content: center;
  gap: 0.75rem;
  padding: 1rem;
}

.split-template-icon {
  width: var(--aeris-icon-size, 1rem);
  height: var(--aeris-icon-size, 1rem);
  fill: none;
  stroke: currentColor;
  stroke-width: 1.8;
  stroke-linecap: round;
  stroke-linejoin: round;
}

@media (max-width: 40rem) {
  .split-stage {
      min-height: 14rem;
      padding-inline: 0;
      flex-wrap: wrap;
    }
}
```

### Templates

Typed templates customize primary content, icons, loading, dropdown, and menu item content.

#### TS

```ts
import { Component, signal } from '@angular/core';
import { AerisSplitButton, type AerisSplitButtonItem } from '@aeris-ui/core/split-button';
import { LucideCode, LucideCopy, LucideDownload, LucideDynamicIcon, LucideEdit, LucideMenu, LucideSave, LucideTrash2 } from '@lucide/angular';

@Component({
  selector: 'app-split-templates-demo',
  imports: [AerisSplitButton, LucideDynamicIcon],
  templateUrl: './split-templates.demo.html',
  styleUrl: './split-templates.demo.scss'
})
export class SplitTemplatesDemo {

  protected readonly icons = { Copy: LucideCopy, Download: LucideDownload, Edit: LucideEdit, Github: LucideCode, Menu: LucideMenu, Save: LucideSave, Trash2: LucideTrash2 };

  protected readonly lastAction = signal('None');

  protected readonly items: readonly AerisSplitButtonItem[] = [
      { label: 'Save draft', icon: 'save', command: () => this.lastAction.set('Save draft') },
      { label: 'Save a copy', icon: 'copy', command: () => this.lastAction.set('Save a copy') },
      { separator: true },
      { label: 'Export', icon: 'export', command: () => this.lastAction.set('Export') },
    ];

  protected save(): void {
      this.lastAction.set('Save');
    }
}
```

#### HTML

```html
<ng-template #itemIcon let-action>
  @switch (action.icon) {
    @case ('save') {
      <svg class="split-template-icon" [lucideIcon]="icons.Save"></svg>
      <span>{{ action.label }}</span>
    }
    @case ('copy') {
      <svg class="split-template-icon" [lucideIcon]="icons.Copy"></svg>
      <span>{{ action.label }}</span>
    }
    @case ('export') {
      <svg class="split-template-icon" [lucideIcon]="icons.Download"></svg>
      <span>{{ action.label }}</span>
    }
    @case ('edit') {
      <svg class="split-template-icon" [lucideIcon]="icons.Edit"></svg>
      <span>{{ action.label }}</span>
    }
    @case ('delete') {
      <svg class="split-template-icon" [lucideIcon]="icons.Trash2"></svg>
      <span>{{ action.label }}</span>
    }
    @case ('github') {
      <svg class="split-template-icon" [lucideIcon]="icons.Github"></svg>
      <span>{{ action.label }}</span>
    }
    @default {
      <span>{{ action.label }}</span>
    }
  }
</ng-template>

<div class="split-stage aeris-example-row">
  <ng-template #saveIcon>
    <svg class="split-template-icon" [lucideIcon]="icons.Save"></svg>
  </ng-template>
  <ng-template #dropdownIcon>
    <svg class="split-template-icon" [lucideIcon]="icons.Menu"></svg>
  </ng-template>
  <aeris-split-button
    label="Save"
    [model]="items"
    [iconTemplate]="saveIcon"
    [dropdownIconTemplate]="dropdownIcon"
    [itemTemplate]="itemIcon"
  />
</div>
```

#### CSS

```css
.aeris-example-row {
  display: flex;
  gap: 0.5625rem;
  min-width: 0;
  flex-wrap: wrap;
  align-items: center;
}

svg:where([lucideIcon]) {
  width: var(--aeris-icon-size, 1rem);
  height: var(--aeris-icon-size, 1rem);
  flex-shrink: 0;
  stroke-width: 2;
}

@media (max-width: 42rem) {
  .aeris-example-row {
    max-width: 100%;
    flex-wrap: wrap;
  }
}

.split-stage {
  width: 100%;
  min-height: 13rem;
  display: flex;
  align-items: flex-start;
  justify-content: center;
  gap: 0.75rem;
  padding: 1rem;
}

.split-template-icon {
  width: var(--aeris-icon-size, 1rem);
  height: var(--aeris-icon-size, 1rem);
  fill: none;
  stroke: currentColor;
  stroke-width: 1.8;
  stroke-linecap: round;
  stroke-linejoin: round;
}

@media (max-width: 40rem) {
  .split-stage {
      min-height: 14rem;
      padding-inline: 0;
      flex-wrap: wrap;
    }
}
```

## Accessibility

- The primary segment is an independent native button and does not open the popup.
- The menu trigger exposes aria-haspopup="menu", aria-expanded, and aria-controls.
- Arrow Down and Arrow Up open the menu and focus the first or last enabled item.
- Arrow keys, Home, and End navigate enabled items while skipping separators and disabled entries.
- Escape closes the popup and restores focus to its trigger. Tab closes without trapping focus.
- Menu commands render as native buttons; URL and router entries preserve native link semantics.
- Use menuButtonProps.ariaLabel when “More actions” does not describe the popup clearly enough.

### Keyboard support

| Key | Function |
| --- | --- |
| `Enter / Space` | Activates the focused primary action, menu trigger, or menu item. |
| `Arrow Down` | Opens the menu at the first enabled item, or moves to the next enabled item. |
| `Arrow Up` | Opens the menu at the last enabled item, or moves to the previous enabled item. |
| `Home` | Moves focus to the first enabled menu item. |
| `End` | Moves focus to the last enabled menu item. |
| `Escape` | Closes the menu and restores focus to its trigger. |
| `Tab` | Closes the menu and continues normal document navigation. |
