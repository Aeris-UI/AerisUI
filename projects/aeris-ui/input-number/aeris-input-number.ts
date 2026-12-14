import { NgTemplateOutlet } from '@angular/common';
import {
  Component,
  ElementRef,
  booleanAttribute,
  computed,
  forwardRef,
  input,
  model,
  numberAttribute,
  output,
  linkedSignal,
  signal,
  viewChild,
  TemplateRef,
} from '@angular/core';
import { ControlValueAccessor, NG_VALUE_ACCESSOR } from '@angular/forms';
import { ɵaerisMessages, ɵAerisIcon, ɵaerisDisplayInvalid } from '@aeris-ui/core';
import { inputNumberMessages } from './aeris-input-number.messages';

export type AerisInputNumberSize = 'xs' | 'sm' | 'md' | 'lg';
export type AerisInputNumberAppearance = 'outline' | 'filled';
export type AerisInputNumberMode = 'decimal' | 'currency';
export type AerisInputNumberButtonLayout = 'stacked' | 'horizontal' | 'vertical';
export type AerisInputNumberCurrencyDisplay = 'symbol' | 'narrowSymbol' | 'code' | 'name';

interface AerisInputNumberSymbols {
  readonly decimal: string;
  readonly group: string | undefined;
  readonly minus: string;
  readonly digits: ReadonlyMap<string, string>;
}

let inputNumberId = 0;

@Component({
  imports: [ɵAerisIcon, NgTemplateOutlet],
  selector: 'aeris-input-number',
  template: `
    <div
      class="aeris-input-number"
      [attr.data-size]="size()"
      [attr.data-appearance]="appearance()"
      [attr.data-button-layout]="showButtons() ? buttonLayout() : null"
      [attr.data-disabled]="effectiveDisabled() || null"
      [attr.data-readonly]="readonly() || null"
      [attr.data-invalid]="displayInvalid() || null"
    >
      @if (showButtons() && buttonLayout() !== 'stacked') {
        <button
          type="button"
          class="aeris-input-number__button aeris-input-number__button--decrement"
          [disabled]="decrementDisabled()"
          [attr.aria-label]="decrementButtonAriaLabel()"
          [attr.tabindex]="buttonTabIndex()"
          (click)="stepBy(-1)"
        >
          @if (decrementIconTemplate(); as customIcon) {
            <span class="aeris-input-number__minus-mark" aria-hidden="true" data-aeris-custom-icon
              ><ng-container [ngTemplateOutlet]="customIcon"
            /></span>
          } @else {
            <span
              aerisInternalIcon="minus"
              class="aeris-input-number__minus-mark"
              aria-hidden="true"
            ></span>
          }
        </button>
      }

      <div
        class="aeris-input-number__field"
        (click)="$event.target === $event.currentTarget && numberInput.focus()"
      >
        @if (prefix()) {
          <span class="aeris-input-number__affix" aria-hidden="true">{{ prefix() }}</span>
        }
        <input
          #numberInput
          class="aeris-input-number__input"
          type="text"
          inputmode="decimal"
          role="spinbutton"
          [id]="resolvedInputId()"
          [name]="name()"
          [placeholder]="placeholder()"
          [autocomplete]="autocomplete()"
          [value]="displayValue()"
          [disabled]="effectiveDisabled()"
          [readOnly]="readonly()"
          [required]="required()"
          [attr.aria-label]="ariaLabel()"
          [attr.aria-labelledby]="ariaLabelledBy()"
          [attr.aria-describedby]="ariaDescribedBy()"
          [attr.aria-invalid]="displayInvalid() || null"
          [attr.aria-required]="required() || null"
          [attr.aria-valuemin]="min()"
          [attr.aria-valuemax]="max()"
          [attr.aria-valuenow]="value()"
          [attr.aria-valuetext]="formattedValue() || null"
          (input)="handleInput($event)"
          (focus)="handleFocus($event)"
          (blur)="handleBlur($event)"
          (keydown)="handleKeydown($event)"
        />
        @if (suffix()) {
          <span class="aeris-input-number__affix" aria-hidden="true">{{ suffix() }}</span>
        }
        @if (showClearButton()) {
          <button
            type="button"
            class="aeris-input-number__clear"
            [attr.aria-label]="clearButtonAriaLabel()"
            (click)="clear()"
          >
            @if (clearIconTemplate(); as customIcon) {
              <span class="aeris-input-number__clear-mark" aria-hidden="true" data-aeris-custom-icon
                ><ng-container [ngTemplateOutlet]="customIcon"
              /></span>
            } @else {
              <span
                aerisInternalIcon="close"
                class="aeris-input-number__clear-mark"
                aria-hidden="true"
              ></span>
            }
          </button>
        }
      </div>

      @if (showButtons() && buttonLayout() === 'stacked') {
        <span class="aeris-input-number__stack">
          <button
            type="button"
            class="aeris-input-number__button aeris-input-number__button--increment"
            [disabled]="incrementDisabled()"
            [attr.aria-label]="incrementButtonAriaLabel()"
            [attr.tabindex]="buttonTabIndex()"
            (click)="stepBy(1)"
          >
            @if (incrementIconTemplate(); as customIcon) {
              <span
                class="aeris-input-number__chevron aeris-input-number__chevron--up"
                aria-hidden="true"
                data-aeris-custom-icon
                ><ng-container [ngTemplateOutlet]="customIcon"
              /></span>
            } @else {
              <span
                aerisInternalIcon="chevron"
                class="aeris-input-number__chevron aeris-input-number__chevron--up"
                aria-hidden="true"
              ></span>
            }
          </button>
          <button
            type="button"
            class="aeris-input-number__button aeris-input-number__button--decrement"
            [disabled]="decrementDisabled()"
            [attr.aria-label]="decrementButtonAriaLabel()"
            [attr.tabindex]="buttonTabIndex()"
            (click)="stepBy(-1)"
          >
            @if (decrementIconTemplate(); as customIcon) {
              <span
                class="aeris-input-number__chevron aeris-input-number__chevron--down"
                aria-hidden="true"
                data-aeris-custom-icon
                ><ng-container [ngTemplateOutlet]="customIcon"
              /></span>
            } @else {
              <span
                class="aeris-input-number__chevron aeris-input-number__chevron--down"
                aria-hidden="true"
              ></span>
            }
          </button>
        </span>
      } @else if (showButtons()) {
        <button
          type="button"
          class="aeris-input-number__button aeris-input-number__button--increment"
          [disabled]="incrementDisabled()"
          [attr.aria-label]="incrementButtonAriaLabel()"
          [attr.tabindex]="buttonTabIndex()"
          (click)="stepBy(1)"
        >
          @if (incrementIconTemplate(); as customIcon) {
            <span class="aeris-input-number__plus-mark" aria-hidden="true" data-aeris-custom-icon
              ><ng-container [ngTemplateOutlet]="customIcon"
            /></span>
          } @else {
            <span
              aerisInternalIcon="plus"
              class="aeris-input-number__plus-mark"
              aria-hidden="true"
            ></span>
          }
        </button>
      }
    </div>
  `,
  styleUrl: './aeris-input-number.scss',
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: forwardRef(() => AerisInputNumber),
      multi: true,
    },
  ],
  host: {
    '[attr.data-fluid]': 'fluid() || null',
  },
})
export class AerisInputNumber implements ControlValueAccessor {
  readonly clearIconTemplate = input<TemplateRef<void>>();
  readonly incrementIconTemplate = input<TemplateRef<void>>();
  readonly decrementIconTemplate = input<TemplateRef<void>>();

  private readonly inputElement = viewChild<ElementRef<HTMLInputElement>>('numberInput');
  private readonly generatedId = `aeris-input-number-${++inputNumberId}`;
  private readonly editing = signal(false);
  private readonly formDisabled = signal(false);
  private onChange: (value: number | null) => void = () => undefined;
  private onTouched: () => void = () => undefined;

  readonly value = model<number | null>(null);
  readonly inputId = input('');
  readonly name = input('');
  readonly placeholder = input('');
  readonly autocomplete = input('off');
  readonly ariaLabel = input<string>();
  readonly ariaLabelledBy = input<string>();
  readonly ariaDescribedBy = input<string>();
  readonly localeOverride = input<string>(undefined, { alias: 'locale' });
  readonly locale = computed(() => this.localeOverride() ?? this.i18n.locale());
  readonly mode = input<AerisInputNumberMode>('decimal');
  readonly currency = input('USD');
  readonly currencyDisplay = input<AerisInputNumberCurrencyDisplay>('symbol');
  readonly prefix = input('');
  readonly suffix = input('');
  readonly min = input<number | undefined, unknown>(undefined, { transform: optionalNumber });
  readonly max = input<number | undefined, unknown>(undefined, { transform: optionalNumber });
  readonly step = input(1, { transform: numberAttribute });
  readonly minFractionDigits = input<number | undefined, unknown>(undefined, {
    transform: optionalInteger,
  });
  readonly maxFractionDigits = input<number | undefined, unknown>(undefined, {
    transform: optionalInteger,
  });
  readonly useGrouping = input(true, { transform: booleanAttribute });
  readonly allowEmpty = input(true, { transform: booleanAttribute });
  readonly clearable = input(false, { transform: booleanAttribute });
  protected readonly i18n = ɵaerisMessages('inputNumber', inputNumberMessages);
  readonly clearButtonAriaLabelOverride = input<string>(undefined, {
    alias: 'clearButtonAriaLabel',
  });
  readonly clearButtonAriaLabel = this.i18n.text(
    'clearButtonAriaLabel',
    this.clearButtonAriaLabelOverride,
    'clear',
  );
  readonly showButtons = input(false, { transform: booleanAttribute });
  readonly buttonLayout = input<AerisInputNumberButtonLayout>('stacked');
  readonly buttonTabIndex = input(-1, { transform: numberAttribute });
  readonly incrementButtonAriaLabelOverride = input<string>(undefined, {
    alias: 'incrementButtonAriaLabel',
  });
  readonly incrementButtonAriaLabel = this.i18n.text(
    'incrementButtonAriaLabel',
    this.incrementButtonAriaLabelOverride,
  );
  readonly decrementButtonAriaLabelOverride = input<string>(undefined, {
    alias: 'decrementButtonAriaLabel',
  });
  readonly decrementButtonAriaLabel = this.i18n.text(
    'decrementButtonAriaLabel',
    this.decrementButtonAriaLabelOverride,
  );
  readonly size = input<AerisInputNumberSize>('md');
  readonly appearance = input<AerisInputNumberAppearance>('outline');
  readonly disabled = input(false, { transform: booleanAttribute });
  readonly readonly = input(false, { transform: booleanAttribute });
  readonly required = input(false, { transform: booleanAttribute });
  readonly invalid = input(false, { transform: booleanAttribute });
  readonly touched = input<boolean | null>(null);
  protected readonly displayInvalid = computed(() =>
    ɵaerisDisplayInvalid(this.invalid(), this.touched()),
  );
  readonly fluid = input(false, { transform: booleanAttribute });

  readonly focused = output<FocusEvent>();
  readonly blurred = output<FocusEvent>();
  readonly touch = output<void>();

  protected readonly resolvedInputId = computed(() => this.inputId() || this.generatedId);
  protected readonly effectiveDisabled = computed(() => this.disabled() || this.formDisabled());
  protected readonly numberFormat = computed(
    () =>
      new Intl.NumberFormat(this.locale(), {
        style: this.mode(),
        currency: this.mode() === 'currency' ? this.currency() : undefined,
        currencyDisplay: this.currencyDisplay(),
        useGrouping: this.useGrouping(),
        minimumFractionDigits: this.minFractionDigits(),
        maximumFractionDigits: this.maxFractionDigits(),
      }),
  );
  private readonly numberSymbols = computed<AerisInputNumberSymbols>(() => {
    const formatter = new Intl.NumberFormat(this.locale(), { useGrouping: true });
    const parts = formatter.formatToParts(-12345.6);
    const digitFormatter = new Intl.NumberFormat(this.locale(), {
      useGrouping: false,
      maximumFractionDigits: 0,
    });
    return {
      decimal: parts.find((part) => part.type === 'decimal')?.value ?? '.',
      group: parts.find((part) => part.type === 'group')?.value,
      minus: parts.find((part) => part.type === 'minusSign')?.value ?? '-',
      digits: new Map(
        Array.from({ length: 10 }, (_, digit) => [
          digitFormatter
            .formatToParts(digit)
            .filter((part) => part.type === 'integer')
            .map((part) => part.value)
            .join(''),
          String(digit),
        ]),
      ),
    };
  });
  // Preserve incomplete drafts (including a trailing decimal) across locale changes.
  private readonly editValue = linkedSignal<AerisInputNumberSymbols, string>({
    source: this.numberSymbols,
    computation: (symbols, previous) =>
      previous
        ? previous.value
            .replace(previous.source.decimal, symbols.decimal)
            .replace(previous.source.minus, symbols.minus)
        : '',
  });
  protected readonly formattedValue = computed(() => {
    const value = this.value();
    return value === null ? '' : this.numberFormat().format(value);
  });
  protected readonly displayValue = computed(() =>
    this.editing() ? this.editValue() : this.formattedValue(),
  );
  protected readonly incrementDisabled = computed(
    () =>
      this.effectiveDisabled() ||
      this.readonly() ||
      (this.max() !== undefined && (this.value() ?? 0) >= (this.max() as number)),
  );
  protected readonly decrementDisabled = computed(
    () =>
      this.effectiveDisabled() ||
      this.readonly() ||
      (this.min() !== undefined && (this.value() ?? 0) <= (this.min() as number)),
  );
  protected readonly showClearButton = computed(
    () =>
      this.clearable() && this.value() !== null && !this.effectiveDisabled() && !this.readonly(),
  );

  writeValue(value: unknown): void {
    this.value.set(typeof value === 'number' && Number.isFinite(value) ? value : null);
    this.editValue.set(this.editableValue());
  }

  registerOnChange(callback: (value: number | null) => void): void {
    this.onChange = callback;
  }

  registerOnTouched(callback: () => void): void {
    this.onTouched = callback;
  }

  setDisabledState(disabled: boolean): void {
    this.formDisabled.set(disabled);
  }

  focus(options?: FocusOptions): void {
    this.inputElement()?.nativeElement.focus(options);
  }

  reset(): void {
    this.setValue(null);
    this.editValue.set('');
  }

  clear(): void {
    if (this.effectiveDisabled() || this.readonly()) return;
    this.setValue(null);
    this.editValue.set('');
    this.focus();
  }

  protected handleInput(event: Event): void {
    const input = event.target as HTMLInputElement;
    const rawValue = input.value;
    if (/\d[eE][+-]?\d*/.test(rawValue)) {
      input.value = this.editValue();
      input.setSelectionRange(input.value.length, input.value.length);
      return;
    }
    const selectionStart = input.selectionStart ?? rawValue.length;
    const sanitizedValue = this.sanitize(rawValue);
    const sanitizedSelectionStart = this.sanitize(rawValue.slice(0, selectionStart)).length;
    if (sanitizedValue !== rawValue) {
      input.value = sanitizedValue;
      input.setSelectionRange(sanitizedSelectionStart, sanitizedSelectionStart);
    }
    this.editValue.set(sanitizedValue);
    const parsed = this.parse(sanitizedValue);
    if (parsed !== undefined) this.setValue(parsed);
  }

  protected handleFocus(event: FocusEvent): void {
    this.editing.set(true);
    this.editValue.set(this.editableValue());
    queueMicrotask(() => this.inputElement()?.nativeElement.select());
    this.focused.emit(event);
  }

  protected handleBlur(event: FocusEvent): void {
    this.editing.set(false);
    const parsed = this.parse(this.editValue());
    if (parsed === undefined) {
      this.editValue.set(this.editableValue());
    } else if (parsed === null) {
      this.setValue(null);
    } else {
      this.setValue(this.constrain(parsed));
    }
    this.touch.emit();
    this.onTouched();
    this.blurred.emit(event);
  }

  protected handleKeydown(event: KeyboardEvent): void {
    if (this.effectiveDisabled() || this.readonly()) return;
    if (event.key === 'ArrowUp') {
      event.preventDefault();
      this.stepBy(1);
    } else if (event.key === 'ArrowDown') {
      event.preventDefault();
      this.stepBy(-1);
    } else if (event.key === 'Home' && this.min() !== undefined) {
      event.preventDefault();
      this.setValue(this.min() as number);
      this.syncEditingValue();
    } else if (event.key === 'End' && this.max() !== undefined) {
      event.preventDefault();
      this.setValue(this.max() as number);
      this.syncEditingValue();
    }
  }

  protected stepBy(direction: -1 | 1): void {
    if (this.effectiveDisabled() || this.readonly()) return;
    const base = this.value() ?? this.min() ?? 0;
    const next = this.constrain(roundToPrecision(base + this.step() * direction));
    this.setValue(next);
    this.syncEditingValue();
    this.focus();
  }

  private setValue(value: number | null): void {
    if (Object.is(this.value(), value)) return;
    this.value.set(value);
    this.onChange(value);
  }

  private syncEditingValue(): void {
    if (this.editing()) this.editValue.set(this.editableValue());
  }

  private editableValue(): string {
    const value = this.value();
    if (value === null) return '';
    const { decimal, minus } = this.numberSymbols();
    return String(value).replace('.', decimal).replace('-', minus);
  }

  private parse(rawValue: string): number | null | undefined {
    const trimmed = rawValue.trim();
    if (!trimmed) return this.allowEmpty() ? null : this.value();

    const { decimal, minus } = this.numberSymbols();
    const normalized = trimmed.replaceAll(decimal, '.').replaceAll(minus, '-');
    if (
      normalized === '-' ||
      normalized === '+' ||
      normalized === '.' ||
      normalized === '-.' ||
      normalized === '+.'
    ) {
      return undefined;
    }
    if (!/^[+-]?(?:\d+(?:\.\d*)?|\.\d+)$/.test(normalized)) return undefined;

    const parsed = Number(normalized);
    return Number.isFinite(parsed) ? parsed : undefined;
  }

  private sanitize(rawValue: string): string {
    const { decimal, group, minus, digits } = this.numberSymbols();
    let sanitized = '';
    let hasDecimal = false;

    for (const character of rawValue.normalize('NFKC')) {
      const digit = /\d/.test(character) ? character : digits.get(character);
      if (digit !== undefined) {
        sanitized += digit;
        continue;
      }
      if (character === decimal && !hasDecimal) {
        sanitized += decimal;
        hasDecimal = true;
        continue;
      }
      if ((character === minus || character === '-' || character === '+') && !sanitized) {
        sanitized = character === '+' ? '+' : minus;
        continue;
      }
      if (character === group || /\s/.test(character)) continue;
    }

    return sanitized;
  }

  private constrain(value: number): number {
    const min = this.min();
    const max = this.max();
    return Math.min(
      max ?? Number.POSITIVE_INFINITY,
      Math.max(min ?? Number.NEGATIVE_INFINITY, value),
    );
  }
}

function optionalNumber(value: unknown): number | undefined {
  if (value === undefined || value === null || value === '') return undefined;
  const number = Number(value);
  return Number.isFinite(number) ? number : undefined;
}

function optionalInteger(value: unknown): number | undefined {
  const number = optionalNumber(value);
  return number === undefined ? undefined : Math.max(0, Math.trunc(number));
}

function roundToPrecision(value: number): number {
  return Number.parseFloat(value.toPrecision(14));
}
