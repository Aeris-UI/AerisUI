# InputNumber

> Accessible inputnumber component for Angular.

Aeris 22.0.0-beta.2 is beta software for Angular >=22.0.6 <23.0.0. It is not production ready.

- Package entry point: `@aeris-ui/core/input-number`
- Human-readable documentation: [https://aeris-ui.dev/components/input-number](https://aeris-ui.dev/components/input-number)
- Icons: Aeris accepts consumer-provided icons from any icon library; documentation examples use Lucide.

## Global styles

Load these styles once in the application global stylesheet:

```css
@import '@aeris-ui/core/styles/aeris.css';
@import '@aeris-ui/core/styles/controls.css';
```

## Import

```ts
import { AerisInputNumber } from '@aeris-ui/core/input-number';
```

## API

### Inputs

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| `clearIconTemplate` | `TemplateRef&lt;void&gt; &#124; undefined` | `undefined` | Replaces only the clear icon artwork. Keep the icon decorative and non-interactive; Aeris retains the control behavior. |
| `incrementIconTemplate` | `TemplateRef&lt;void&gt; &#124; undefined` | `undefined` | Replaces only the increment icon artwork. Keep the icon decorative and non-interactive; Aeris retains the control behavior. |
| `decrementIconTemplate` | `TemplateRef&lt;void&gt; &#124; undefined` | `undefined` | Replaces only the decrement icon artwork. Keep the icon decorative and non-interactive; Aeris retains the control behavior. |
| `value` | `number &#124; null (model)` | `null` | Numeric value with two-way binding and Signal Forms compatibility. |
| `inputId` | `string` | `generated` | ID assigned to the internal native input. |
| `name` | `string` | `''` | Native input name. |
| `placeholder` | `string` | `''` | Native placeholder text. |
| `autocomplete` | `string` | `'off'` | Native autocomplete hint. |
| `ariaLabel` | `string &#124; undefined` | `undefined` | Accessible name when a visible label cannot be associated. |
| `ariaLabelledBy` | `string &#124; undefined` | `undefined` | IDs of elements that label the input. |
| `ariaDescribedBy` | `string &#124; undefined` | `undefined` | IDs of help and validation messages. |
| `locale` | `string` | `Aeris locale` | BCP 47 locale used for formatting and accepted decimal, grouping, minus, and digit symbols. Defaults to the Aeris locale, then Angular’s LOCALE_ID. |
| `mode` | `'decimal' &#124; 'currency'` | `'decimal'` | Number formatting mode. |
| `currency` | `string` | `'USD'` | ISO 4217 currency code used in currency mode. |
| `currencyDisplay` | `AerisInputNumberCurrencyDisplay` | `'symbol'` | Currency label style. Options: 'symbol', 'narrowSymbol', 'code', 'name'. |
| `prefix` | `string` | `''` | Text displayed before the editable value. |
| `suffix` | `string` | `''` | Text displayed after the editable value. |
| `min` | `number &#124; undefined` | `undefined` | Minimum committed and stepped value. |
| `max` | `number &#124; undefined` | `undefined` | Maximum committed and stepped value. |
| `step` | `number` | `1` | Increment used by buttons and arrow keys. |
| `minFractionDigits` | `number &#124; undefined` | `undefined` | Minimum displayed fraction digits. |
| `maxFractionDigits` | `number &#124; undefined` | `undefined` | Maximum displayed fraction digits. |
| `useGrouping` | `boolean` | `true` | Displays locale grouping separators. |
| `allowEmpty` | `boolean` | `true` | Allows the model to become null when cleared. |
| `clearable` | `boolean` | `false` | Shows an inline suffix button while a value is present. |
| `clearButtonAriaLabel` | `string` | `'Clear value'` | Accessible name for the clear button. |
| `showButtons` | `boolean` | `false` | Shows increment and decrement controls. |
| `buttonLayout` | `AerisInputNumberButtonLayout` | `'stacked'` | Positions the step controls. Options: 'stacked', 'horizontal', 'vertical'. |
| `buttonTabIndex` | `number` | `-1` | Tab index for step buttons; the input remains the primary tab stop. |
| `incrementButtonAriaLabel` | `string` | `'Increase value'` | Accessible name for increment. |
| `decrementButtonAriaLabel` | `string` | `'Decrease value'` | Accessible name for decrement. |
| `size` | `AerisInputNumberSize` | `'md'` | Control height and typography size. Options: 'xs', 'sm', 'md', 'lg'. |
| `appearance` | `AerisInputNumberAppearance` | `'outline'` | Outlined or filled visual treatment. Options: 'outline', 'filled'. |
| `disabled` | `boolean` | `false` | Disables all interaction. |
| `readonly` | `boolean` | `false` | Allows focus and selection without editing. |
| `required` | `boolean` | `false` | Exposes required semantics. |
| `invalid` | `boolean` | `false` | Applies invalid styling and aria-invalid. |
| `touched` | `boolean &#124; null` | `null` | Controls when invalid presentation is shown. Null preserves immediate manual invalid state; false defers it; true displays it. |
| `fluid` | `boolean` | `false` | Fills the available inline width. |

### InputNumber outputs

| Name | Type | Description |
| --- | --- | --- |
| valueChange | number &#124; null | Emitted automatically by the value model for two-way binding. |
| valueChange | number &#124; null | Emitted when user interaction changes the parsed numeric value. |
| focused | FocusEvent | Emitted when the internal input receives focus. |
| blurred | FocusEvent | Emitted after blur normalization and constraint handling. |
| touch | void | Emitted on blur for Angular Signal Forms integration. |

### InputNumber methods

| Name | Signature | Description |
| --- | --- | --- |
| focus | (options?: FocusOptions) =&gt; void | Moves focus to the internal input. |
| reset | () =&gt; void | Clears the model and editable text. |
| clear | () =&gt; void | Clears an enabled, editable value and restores input focus. |

## Interfaces and types

### Interfaces

```ts
type AerisInputNumberSize = 'xs' | 'sm' | 'md' | 'lg';
type AerisInputNumberAppearance = 'outline' | 'filled';
type AerisInputNumberMode = 'decimal' | 'currency';
type AerisInputNumberButtonLayout =
  | 'stacked'
  | 'horizontal'
  | 'vertical';
type AerisInputNumberCurrencyDisplay =
  | 'symbol'
  | 'narrowSymbol'
  | 'code'
  | 'name';
```

## Design tokens

| Token | Type | Default | Description |
| --- | --- | --- | --- |
| `--aeris-control-height` | `CSS custom property` | — | Medium field and button height. |
| `--aeris-radius-sm` | `CSS custom property` | — | Field and connected button radius. |
| `--aeris-surface` | `CSS custom property` | — | Outlined field background. |
| `--aeris-surface-2` | `CSS custom property` | — | Filled field and button background. |
| `--aeris-border` | `CSS custom property` | — | Field and button border. |
| `--aeris-focus` | `CSS custom property` | — | Visible keyboard focus ring. |
| `--aeris-danger` | `CSS custom property` | — | Invalid border and focus ring. |

## Examples

### Basic

Bind the numeric value through the signal model and associate a visible label with inputId.

#### TS

```ts
import { Component, signal } from '@angular/core';
import { AerisInputNumber } from '@aeris-ui/core/input-number';

@Component({
  selector: 'app-number-basic-demo',
  imports: [AerisInputNumber],
  template: `
    <div class="field">
      <label for="quantity">Quantity</label>
      <aeris-input-number inputId="quantity" [(value)]="quantity" />
      <small class="number-result" aria-live="polite">
        Value: {{ quantity() ?? 'Empty' }}
      </small>
    </div>
  `,
  styles: `
    .field {
      min-width: 0;
      display: grid;
      align-content: start;
      grid-auto-rows: max-content;
      gap: 0.45rem;
    }

    .field > label,
    .field > span:first-child {
      color: var(--aeris-text);
      font-size: 0.875rem;
      font-weight: 600;
      line-height: 1.4;
    }

    .field small {
      color: var(--aeris-text-2);
      font-size: 0.8125rem;
      line-height: 1.5;
    }

    .field small.error {
      color: var(--aeris-danger);
    }

    .number-button-layouts .field {
      justify-items: center;
    }

    .number-button-layouts .field > span {
      justify-self: start;
    }

    .number-result {
      color: var(--aeris-text-2);
      font-size: 0.8125rem;
    }

    @media (max-width: 48rem) {
      .number-button-layouts .field {
          justify-items: stretch;
        }
    }
  `
})
export class NumberBasicDemo {
  protected readonly quantity = signal<number | null>(4);
}
```

### Decimals

Control grouping and the minimum and maximum number of fraction digits.

#### TS

```ts
import { Component } from '@angular/core';
import { AerisInputNumber } from '@aeris-ui/core/input-number';

@Component({
  selector: 'app-number-decimals-demo',
  imports: [AerisInputNumber],
  templateUrl: './number-decimals.demo.html',
  styleUrl: './number-decimals.demo.scss'
})
export class NumberDecimalsDemo {
}
```

#### HTML

```html
<div class="field-grid">
  <div class="field">
    <label for="decimal-grouped">Grouped decimal</label>
    <aeris-input-number
      inputId="decimal-grouped"
      [value]="1234567.5"
      [minFractionDigits]="2"
      [maxFractionDigits]="2"
      fluid
    />
  </div>
  <div class="field">
    <label for="decimal-plain">Without grouping</label>
    <aeris-input-number
      inputId="decimal-plain"
      [value]="1234567.5"
      [useGrouping]="false"
      [maxFractionDigits]="3"
      fluid
    />
  </div>
</div>
```

#### CSS

```css
.field-grid {
  width: 100%;
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(min(100%, 16rem), 1fr));
  gap: 1.25rem;
}

.field {
  min-width: 0;
  display: grid;
  align-content: start;
  grid-auto-rows: max-content;
  gap: 0.45rem;
}

.field > label,
.field > span:first-child {
  color: var(--aeris-text);
  font-size: 0.875rem;
  font-weight: 600;
  line-height: 1.4;
}

.field small {
  color: var(--aeris-text-2);
  font-size: 0.8125rem;
  line-height: 1.5;
}

.field small.error {
  color: var(--aeris-danger);
}

@media (max-width: 42rem) {
  .field-grid {
    grid-template-columns: 1fr;
  }
}

.number-button-layouts .field {
  justify-items: center;
}

.number-button-layouts .field > span {
  justify-self: start;
}

@media (max-width: 48rem) {
  .number-button-layouts .field {
      justify-items: stretch;
    }
}
```

### Currency

Currency mode uses Intl.NumberFormat and an ISO 4217 currency code.

#### TS

```ts
import { Component, signal } from '@angular/core';
import { AerisInputNumber } from '@aeris-ui/core/input-number';

@Component({
  selector: 'app-number-currency-demo',
  imports: [AerisInputNumber],
  templateUrl: './number-currency.demo.html',
  styleUrl: './number-currency.demo.scss'
})
export class NumberCurrencyDemo {
  protected readonly price = signal<number | null>(1299.5);
}
```

#### HTML

```html
<div class="field-grid">
  <div class="field">
    <label for="currency-usd">Price in USD</label>
    <aeris-input-number
      inputId="currency-usd"
      mode="currency"
      currency="USD"
      [(value)]="price"
      fluid
    />
  </div>
  <div class="field">
    <label for="currency-eur">Price in EUR</label>
    <aeris-input-number
      inputId="currency-eur"
      mode="currency"
      currency="EUR"
      locale="de-DE"
      [value]="1299.5"
      fluid
    />
  </div>
</div>
```

#### CSS

```css
.field-grid {
  width: 100%;
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(min(100%, 16rem), 1fr));
  gap: 1.25rem;
}

.field {
  min-width: 0;
  display: grid;
  align-content: start;
  grid-auto-rows: max-content;
  gap: 0.45rem;
}

.field > label,
.field > span:first-child {
  color: var(--aeris-text);
  font-size: 0.875rem;
  font-weight: 600;
  line-height: 1.4;
}

.field small {
  color: var(--aeris-text-2);
  font-size: 0.8125rem;
  line-height: 1.5;
}

.field small.error {
  color: var(--aeris-danger);
}

@media (max-width: 42rem) {
  .field-grid {
    grid-template-columns: 1fr;
  }
}

.number-button-layouts .field {
  justify-items: center;
}

.number-button-layouts .field > span {
  justify-self: start;
}

@media (max-width: 48rem) {
  .number-button-layouts .field {
      justify-items: stretch;
    }
}
```

### Locales

Locale controls decimal, grouping, currency placement, and localized formatting.

#### TS

```ts
import { Component } from '@angular/core';
import { AerisInputNumber } from '@aeris-ui/core/input-number';

@Component({
  selector: 'app-number-locale-demo',
  imports: [AerisInputNumber],
  templateUrl: './number-locale.demo.html',
  styleUrl: './number-locale.demo.scss'
})
export class NumberLocaleDemo {
}
```

#### HTML

```html
<div class="field-grid">
  <div class="field">
    <label for="locale-en">English, United States</label>
    <aeris-input-number inputId="locale-en" locale="en-US" [value]="9876543.21" fluid />
  </div>
  <div class="field">
    <label for="locale-de">German, Germany</label>
    <aeris-input-number inputId="locale-de" locale="de-DE" [value]="9876543.21" fluid />
  </div>
  <div class="field">
    <label for="locale-fr">French, France</label>
    <aeris-input-number inputId="locale-fr" locale="fr-FR" [value]="9876543.21" fluid />
  </div>
  <div class="field">
    <label for="locale-sr">Serbian, Serbia</label>
    <aeris-input-number inputId="locale-sr" locale="sr-RS" [value]="9876543.21" fluid />
  </div>
</div>
```

#### CSS

```css
.field-grid {
  width: 100%;
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(min(100%, 16rem), 1fr));
  gap: 1.25rem;
}

.field {
  min-width: 0;
  display: grid;
  align-content: start;
  grid-auto-rows: max-content;
  gap: 0.45rem;
}

.field > label,
.field > span:first-child {
  color: var(--aeris-text);
  font-size: 0.875rem;
  font-weight: 600;
  line-height: 1.4;
}

.field small {
  color: var(--aeris-text-2);
  font-size: 0.8125rem;
  line-height: 1.5;
}

.field small.error {
  color: var(--aeris-danger);
}

@media (max-width: 42rem) {
  .field-grid {
    grid-template-columns: 1fr;
  }
}

.number-button-layouts .field {
  justify-items: center;
}

.number-button-layouts .field > span {
  justify-self: start;
}

@media (max-width: 48rem) {
  .number-button-layouts .field {
      justify-items: stretch;
    }
}
```

### Prefix and suffix

Add visible context without including affix text in the numeric model.

#### TS

```ts
import { Component, signal } from '@angular/core';
import { AerisInputNumber } from '@aeris-ui/core/input-number';

@Component({
  selector: 'app-number-affixes-demo',
  imports: [AerisInputNumber],
  templateUrl: './number-affixes.demo.html',
  styleUrl: './number-affixes.demo.scss'
})
export class NumberAffixesDemo {
  protected readonly percentage = signal<number | null>(72);
}
```

#### HTML

```html
<div class="field-grid">
  <div class="field">
    <label for="number-prefix">Invoice</label>
    <aeris-input-number
      inputId="number-prefix"
      prefix="INV-"
      [value]="1042"
      [useGrouping]="false"
      fluid
    />
  </div>
  <div class="field">
    <label for="number-suffix">Completion</label>
    <aeris-input-number
      inputId="number-suffix"
      suffix="%"
      [(value)]="percentage"
      [min]="0"
      [max]="100"
      fluid
    />
  </div>
</div>
```

#### CSS

```css
.field-grid {
  width: 100%;
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(min(100%, 16rem), 1fr));
  gap: 1.25rem;
}

.field {
  min-width: 0;
  display: grid;
  align-content: start;
  grid-auto-rows: max-content;
  gap: 0.45rem;
}

.field > label,
.field > span:first-child {
  color: var(--aeris-text);
  font-size: 0.875rem;
  font-weight: 600;
  line-height: 1.4;
}

.field small {
  color: var(--aeris-text-2);
  font-size: 0.8125rem;
  line-height: 1.5;
}

.field small.error {
  color: var(--aeris-danger);
}

@media (max-width: 42rem) {
  .field-grid {
    grid-template-columns: 1fr;
  }
}

.number-button-layouts .field {
  justify-items: center;
}

.number-button-layouts .field > span {
  justify-self: start;
}

@media (max-width: 48rem) {
  .number-button-layouts .field {
      justify-items: stretch;
    }
}
```

### Button layouts

Optional icon controls can be stacked, horizontal, or vertical. Arrow keys remain available in every layout.

#### TS

```ts
import { Component } from '@angular/core';
import { AerisInputNumber } from '@aeris-ui/core/input-number';

@Component({
  selector: 'app-number-buttons-demo',
  imports: [AerisInputNumber],
  templateUrl: './number-buttons.demo.html',
  styleUrl: './number-buttons.demo.scss'
})
export class NumberButtonsDemo {
}
```

#### HTML

```html
<div class="number-button-layouts">
  <div class="field">
    <span>Stacked</span>
    <aeris-input-number ariaLabel="Stacked quantity" [value]="4" showButtons />
  </div>
  <div class="field">
    <span>Horizontal</span>
    <aeris-input-number
      ariaLabel="Horizontal quantity"
      [value]="4"
      showButtons
      buttonLayout="horizontal"
    />
  </div>
  <div class="field">
    <span>Vertical</span>
    <aeris-input-number
      ariaLabel="Vertical quantity"
      [value]="4"
      showButtons
      buttonLayout="vertical"
    />
  </div>
</div>
```

#### CSS

```css
.field {
  min-width: 0;
  display: grid;
  align-content: start;
  grid-auto-rows: max-content;
  gap: 0.45rem;
}

.field > label,
.field > span:first-child {
  color: var(--aeris-text);
  font-size: 0.875rem;
  font-weight: 600;
  line-height: 1.4;
}

.field small {
  color: var(--aeris-text-2);
  font-size: 0.8125rem;
  line-height: 1.5;
}

.field small.error {
  color: var(--aeris-danger);
}

.number-button-layouts {
  width: 100%;
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 1.5rem;
  align-items: start;
}

.number-button-layouts .field {
  justify-items: center;
}

.number-button-layouts .field > span {
  justify-self: start;
}

@media (max-width: 48rem) {
  .number-button-layouts {
      grid-template-columns: 1fr;
    }

  .number-button-layouts .field {
      justify-items: stretch;
    }
}
```

### Clear button

An optional suffix button clears the numeric model to null and returns focus to the input.

#### TS

```ts
import { Component, signal } from '@angular/core';
import { AerisInputNumber } from '@aeris-ui/core/input-number';

@Component({
  selector: 'app-number-clearable-demo',
  imports: [AerisInputNumber],
  template: `
    <div class="field">
      <label for="clearable-price">Project budget</label>
      <aeris-input-number
        inputId="clearable-price"
        mode="currency"
        currency="USD"
        clearable
        fluid
        [(value)]="price"
      />
      <small aria-live="polite">Numeric value: {{ price() ?? 'Empty' }}</small>
    </div>
  `,
  styles: `
    .field {
      min-width: 0;
      display: grid;
      align-content: start;
      grid-auto-rows: max-content;
      gap: 0.45rem;
    }

    .field > label,
    .field > span:first-child {
      color: var(--aeris-text);
      font-size: 0.875rem;
      font-weight: 600;
      line-height: 1.4;
    }

    .field small {
      color: var(--aeris-text-2);
      font-size: 0.8125rem;
      line-height: 1.5;
    }

    .field small.error {
      color: var(--aeris-danger);
    }

    .number-button-layouts .field {
      justify-items: center;
    }

    .number-button-layouts .field > span {
      justify-self: start;
    }

    @media (max-width: 48rem) {
      .number-button-layouts .field {
          justify-items: stretch;
        }
    }
  `
})
export class NumberClearableDemo {
  protected readonly price = signal<number | null>(1299.5);
}
```

### Min, max, and step

Committed and stepped values are clamped to bounds; Home and End jump to defined limits.

#### TS

```ts
import { Component } from '@angular/core';
import { AerisInputNumber } from '@aeris-ui/core/input-number';

@Component({
  selector: 'app-number-bounds-demo',
  imports: [AerisInputNumber],
  template: `
    <div class="field">
      <label for="bounded-number">Team size</label>
      <aeris-input-number
        inputId="bounded-number"
        [value]="5"
        [min]="1"
        [max]="20"
        [step]="1"
        showButtons
        fluid
      />
      <small>Choose between 1 and 20 members.</small>
    </div>
  `,
  styles: `
    .field {
      min-width: 0;
      display: grid;
      align-content: start;
      grid-auto-rows: max-content;
      gap: 0.45rem;
    }

    .field > label,
    .field > span:first-child {
      color: var(--aeris-text);
      font-size: 0.875rem;
      font-weight: 600;
      line-height: 1.4;
    }

    .field small {
      color: var(--aeris-text-2);
      font-size: 0.8125rem;
      line-height: 1.5;
    }

    .field small.error {
      color: var(--aeris-danger);
    }

    .number-button-layouts .field {
      justify-items: center;
    }

    .number-button-layouts .field > span {
      justify-self: start;
    }

    @media (max-width: 48rem) {
      .number-button-layouts .field {
          justify-items: stretch;
        }
    }
  `
})
export class NumberBoundsDemo {
}
```

### Sizes

Four sizes align with the Aeris control density scale.

#### TS

```ts
import { Component } from '@angular/core';
import { AerisInputNumber } from '@aeris-ui/core/input-number';

@Component({
  selector: 'app-number-sizes-demo',
  imports: [AerisInputNumber],
  templateUrl: './number-sizes.demo.html',
  styleUrl: './number-sizes.demo.scss'
})
export class NumberSizesDemo {
}
```

#### HTML

```html
<div class="field-row">
  <label class="size-sample">
    <span>Extra small</span>
    <aeris-input-number ariaLabel="Extra small number" size="xs" [value]="12" />
  </label>
  <label class="size-sample">
    <span>Small</span>
    <aeris-input-number ariaLabel="Small number" size="sm" [value]="12" />
  </label>
  <label class="size-sample">
    <span>Medium</span>
    <aeris-input-number ariaLabel="Medium number" [value]="12" />
  </label>
  <label class="size-sample">
    <span>Large</span>
    <aeris-input-number ariaLabel="Large number" size="lg" [value]="12" />
  </label>
</div>
```

#### CSS

```css
.field-row {
  width: 100%;
  display: flex;
  flex-wrap: wrap;
  align-items: end;
  gap: 1rem;
}

.size-sample {
  display: grid;
  gap: 0.4rem;
}

.size-sample span {
  color: var(--aeris-text-2);
  font-size: 0.75rem;
}

@media (max-width: 42rem) {
  .field-row {
    align-items: stretch;
  }

  .field-row > input {
    width: 100%;
  }

  .size-sample {
    width: 100%;
  }
}
```

### Appearances and states

Filled, invalid, read-only, and disabled states preserve clear semantics and contrast.

#### TS

```ts
import { Component } from '@angular/core';
import { AerisInputNumber } from '@aeris-ui/core/input-number';

@Component({
  selector: 'app-number-states-demo',
  imports: [AerisInputNumber],
  templateUrl: './number-states.demo.html',
  styleUrl: './number-states.demo.scss'
})
export class NumberStatesDemo {
}
```

#### HTML

```html
<div class="field-grid">
  <div class="field">
    <label for="number-filled">Filled</label>
    <aeris-input-number inputId="number-filled" appearance="filled" [value]="42" fluid />
  </div>
  <div class="field">
    <label for="number-invalid">Invalid</label>
    <aeris-input-number
      inputId="number-invalid"
      [value]="150"
      invalid
      ariaDescribedBy="number-error"
      fluid
    />
    <small id="number-error" class="error">Value must be 100 or less.</small>
  </div>
  <div class="field">
    <label for="number-readonly">Read-only</label>
    <aeris-input-number inputId="number-readonly" [value]="2026" readonly fluid />
  </div>
  <div class="field">
    <label for="number-disabled">Disabled</label>
    <aeris-input-number
      inputId="number-disabled"
      [value]="8"
      disabled
      showButtons
      fluid
    />
  </div>
</div>
```

#### CSS

```css
.field-grid {
  width: 100%;
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(min(100%, 16rem), 1fr));
  gap: 1.25rem;
}

.field {
  min-width: 0;
  display: grid;
  align-content: start;
  grid-auto-rows: max-content;
  gap: 0.45rem;
}

.field > label,
.field > span:first-child {
  color: var(--aeris-text);
  font-size: 0.875rem;
  font-weight: 600;
  line-height: 1.4;
}

.field small {
  color: var(--aeris-text-2);
  font-size: 0.8125rem;
  line-height: 1.5;
}

.field small.error {
  color: var(--aeris-danger);
}

@media (max-width: 42rem) {
  .field-grid {
    grid-template-columns: 1fr;
  }
}

.number-button-layouts .field {
  justify-items: center;
}

.number-button-layouts .field > span {
  justify-self: start;
}

@media (max-width: 48rem) {
  .number-button-layouts .field {
      justify-items: stretch;
    }
}
```

### Fluid layout

Fluid InputNumber controls fill their parent and adapt to narrow screens.

#### TS

```ts
import { Component } from '@angular/core';
import { AerisInputNumber } from '@aeris-ui/core/input-number';

@Component({
  selector: 'app-number-fluid-demo',
  imports: [AerisInputNumber],
  template: `
    <div class="field">
      <label for="number-fluid-example">Monthly budget</label>
      <aeris-input-number
        inputId="number-fluid-example"
        mode="currency"
        currency="USD"
        [value]="5000"
        fluid
      />
    </div>
  `,
  styles: `
    .field {
      min-width: 0;
      display: grid;
      align-content: start;
      grid-auto-rows: max-content;
      gap: 0.45rem;
    }

    .field > label,
    .field > span:first-child {
      color: var(--aeris-text);
      font-size: 0.875rem;
      font-weight: 600;
      line-height: 1.4;
    }

    .field small {
      color: var(--aeris-text-2);
      font-size: 0.8125rem;
      line-height: 1.5;
    }

    .field small.error {
      color: var(--aeris-danger);
    }

    .number-button-layouts .field {
      justify-items: center;
    }

    .number-button-layouts .field > span {
      justify-self: start;
    }

    @media (max-width: 48rem) {
      .number-button-layouts .field {
          justify-items: stretch;
        }
    }
  `
})
export class NumberFluidDemo {
}
```

### Signal Forms

Bind with FormField to synchronize the numeric model and interaction state. Define min and max in the form schema; Angular forwards those bounds to InputNumber automatically.

#### TS

```ts
import { Component, signal } from '@angular/core';
import { AerisInputNumber } from '@aeris-ui/core/input-number';
import { FormField, form, max, min } from '@angular/forms/signals';

@Component({
  selector: 'app-number-signals-demo',
  imports: [AerisInputNumber, FormField],
  template: `
    <div class="field">
      <label for="number-signal">Value (1–5)</label>
      <aeris-input-number
        inputId="number-signal"
        [formField]="numberForm.amount"
        [allowEmpty]="false"
        [maxFractionDigits]="0"
        showButtons
        buttonLayout="horizontal"
        [buttonTabIndex]="0"
      />
      <small aria-live="polite">Current value: {{ numberModel().amount ?? 'Empty' }}</small>
    </div>
  `,
  styles: `
    .field {
      min-width: 0;
      display: grid;
      align-content: start;
      grid-auto-rows: max-content;
      gap: 0.45rem;
    }

    .field > label,
    .field > span:first-child {
      color: var(--aeris-text);
      font-size: 0.875rem;
      font-weight: 600;
      line-height: 1.4;
    }

    .field small {
      color: var(--aeris-text-2);
      font-size: 0.8125rem;
      line-height: 1.5;
    }

    .field small.error {
      color: var(--aeris-danger);
    }

    .number-button-layouts .field {
      justify-items: center;
    }

    .number-button-layouts .field > span {
      justify-self: start;
    }

    @media (max-width: 48rem) {
      .number-button-layouts .field {
          justify-items: stretch;
        }
    }
  `
})
export class NumberSignalsDemo {
  protected readonly numberModel = signal<{ amount: number | null }>({ amount: 3 });
  protected readonly numberForm = form(this.numberModel, (path) => {
    min(path.amount, 1);
    max(path.amount, 5);
  });
}
```

### Reactive and template-driven forms

InputNumber implements ControlValueAccessor while retaining its signal model and Signal Forms contract.

#### TS

```ts
import { Component } from '@angular/core';
import { FormControl, FormsModule, ReactiveFormsModule } from '@angular/forms';
import { AerisInputNumber } from '@aeris-ui/core/input-number';

@Component({
  selector: 'app-number-angular-forms-demo',
  imports: [AerisInputNumber, FormsModule, ReactiveFormsModule],
  templateUrl: './number-angular-forms.demo.html',
  styleUrl: './number-angular-forms.demo.scss'
})
export class NumberAngularFormsDemo {
  protected readonly reactiveNumber =
    new FormControl<number | null>(24);

  protected templateNumber: number | null = 12;
}
```

#### HTML

```html
<div class="field-grid">
  <div class="field">
    <label for="reactive-number">Reactive Forms</label>
    <aeris-input-number inputId="reactive-number" [formControl]="reactiveNumber" fluid />
    <small>Value: {{ reactiveNumber.value ?? 'Empty' }}</small>
  </div>
  <div class="field">
    <label for="template-number">Template-driven forms</label>
    <aeris-input-number
      inputId="template-number"
      name="templateNumber"
      [(ngModel)]="templateNumber"
      fluid
    />
    <small>Value: {{ templateNumber ?? 'Empty' }}</small>
  </div>
</div>
```

#### CSS

```css
.field-grid {
  width: 100%;
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(min(100%, 16rem), 1fr));
  gap: 1.25rem;
}

.field {
  min-width: 0;
  display: grid;
  align-content: start;
  grid-auto-rows: max-content;
  gap: 0.45rem;
}

.field > label,
.field > span:first-child {
  color: var(--aeris-text);
  font-size: 0.875rem;
  font-weight: 600;
  line-height: 1.4;
}

.field small {
  color: var(--aeris-text-2);
  font-size: 0.8125rem;
  line-height: 1.5;
}

.field small.error {
  color: var(--aeris-danger);
}

@media (max-width: 42rem) {
  .field-grid {
    grid-template-columns: 1fr;
  }
}

.number-button-layouts .field {
  justify-items: center;
}

.number-button-layouts .field > span {
  justify-self: start;
}

@media (max-width: 48rem) {
  .number-button-layouts .field {
      justify-items: stretch;
    }
}
```

## Accessibility

- The editable control exposes native text input behavior with role="spinbutton".
- aria-valuenow, aria-valuemin, aria-valuemax, and localized aria-valuetext describe numeric state.
- Arrow Up and Arrow Down step the value. Home and End use configured bounds.
- Associate a visible label through inputId, or provide ariaLabel when no visible label exists.
- Connect help and error messages through ariaDescribedBy. The invalid input synchronizes aria-invalid.
- Unsupported characters, duplicate decimal separators, and misplaced signs are removed consistently. A sign, the locale decimal separator, or their combination remains available while the user continues typing.
- Increment and decrement controls use SVG icons with configurable accessible names and are excluded from the default tab order. Set buttonTabIndex="0" to include them. Horizontal and vertical steppers retain touch-sized buttons on coarse-pointer devices even with a compact size.
- Click or tap anywhere in the field, including a prefix or suffix, to focus the numeric input. The clear and stepper buttons keep their own actions.
- The clear button has a configurable accessible name, appears only when usable, and restores focus after clearing.
- ControlValueAccessor support synchronizes values, touched state, and disabled state with Reactive Forms and template-driven forms.
- Disabled and read-only behavior are exposed on the internal input; motion transitions respect reduced-motion preferences.

### Keyboard support

| Key | Function |
| --- | --- |
| `Tab / Shift + Tab` | Moves focus to or away from the numeric input and clear action, plus stepper buttons when buttonTabIndex="0". |
| `Arrow Up` | Increases the value by the configured step. |
| `Arrow Down` | Decreases the value by the configured step. |
| `Home` | Sets the configured minimum value when min is present. |
| `End` | Sets the configured maximum value when max is present. |
| `Enter / Space` | Activates a focused clear or stepper button. |
