import { NgTemplateOutlet } from '@angular/common';
import {
  Component,
  Directive,
  ElementRef,
  Injector,
  TemplateRef,
  afterNextRender,
  booleanAttribute,
  computed,
  contentChild,
  forwardRef,
  inject,
  input,
  model,
  numberAttribute,
  output,
  signal,
  viewChild,
} from '@angular/core';
import { ControlValueAccessor, NG_VALUE_ACCESSOR } from '@angular/forms';
import {
  ɵaerisMessages,
  ɵAerisIcon,
  ɵaerisDisplayInvalid,
  ɵaerisOptionPointerMoved,
  ɵaerisFitOptionPanel,
  ɵaerisRevealOption,
} from '@aeris-ui/core';
import {
  boundarySelectValue,
  filterSelectOptions,
  groupSelectOptions,
  nextEnabledSelectValue,
  selectVirtualRange,
  ɵAerisAppendTo,
  type AerisAppendTo,
  type AerisOverlayCollisionPadding,
  type AerisSelectFilterMatchMode,
  type AerisSelectOption,
  type AerisSelectOptionGroup,
} from '@aeris-ui/core';
import { multiSelectMessages } from './aeris-multi-select.messages';

export type AerisMultiSelectSize = 'xs' | 'sm' | 'md' | 'lg';
export type AerisMultiSelectAppearance = 'outline' | 'filled';
export type AerisMultiSelectDisplay = 'summary' | 'chips';

export interface AerisMultiSelectChangeEvent {
  readonly originalEvent: Event;
  readonly value: readonly string[];
  readonly option: AerisSelectOption | null;
  readonly selected: boolean;
}

export interface AerisMultiSelectFilterEvent {
  readonly originalEvent: Event;
  readonly query: string;
}

export interface AerisMultiSelectLazyLoadEvent {
  readonly first: number;
  readonly last: number;
  readonly query: string;
}

interface MultiSelectOptionContext {
  readonly $implicit: AerisSelectOption;
  readonly option: AerisSelectOption;
  readonly selected: boolean;
  readonly active: boolean;
}

interface MultiSelectChipContext {
  readonly $implicit: AerisSelectOption;
  readonly option: AerisSelectOption;
  readonly remove: () => void;
}

@Directive({ selector: 'ng-template[aerisMultiSelectOption]' })
export class AerisMultiSelectOptionTemplate {
  readonly template = inject<TemplateRef<MultiSelectOptionContext>>(TemplateRef);
}

@Directive({ selector: 'ng-template[aerisMultiSelectChip]' })
export class AerisMultiSelectChipTemplate {
  readonly template = inject<TemplateRef<MultiSelectChipContext>>(TemplateRef);
}

@Directive({ selector: 'ng-template[aerisMultiSelectHeader]' })
export class AerisMultiSelectHeaderTemplate {
  readonly template = inject<TemplateRef<void>>(TemplateRef);
}

@Directive({ selector: 'ng-template[aerisMultiSelectFooter]' })
export class AerisMultiSelectFooterTemplate {
  readonly template = inject<TemplateRef<void>>(TemplateRef);
}

@Directive({ selector: 'ng-template[aerisMultiSelectEmpty]' })
export class AerisMultiSelectEmptyTemplate {
  readonly template = inject<TemplateRef<void>>(TemplateRef);
}

let multiSelectId = 0;

@Component({
  selector: 'aeris-multi-select',
  imports: [ɵAerisIcon, NgTemplateOutlet, ɵAerisAppendTo],
  template: `
    <div
      class="aeris-multi-select"
      [attr.data-size]="size()"
      [attr.data-appearance]="appearance()"
      [attr.data-open]="open() || null"
      [attr.data-invalid]="displayInvalid() || null"
      [attr.data-disabled]="effectiveDisabled() || null"
      [attr.data-fluid]="fluid() || null"
      (focusout)="handleFocusOut($event)"
    >
      @if (name() && value().length) {
        <input
          type="hidden"
          [name]="name()"
          [value]="value().join(valueSeparator())"
          [disabled]="effectiveDisabled()"
        />
      }

      <div #control class="aeris-multi-select__control">
        <div
          #trigger
          class="aeris-multi-select__trigger"
          role="combobox"
          aria-haspopup="listbox"
          [attr.tabindex]="effectiveDisabled() ? -1 : 0"
          [id]="resolvedInputId()"
          [attr.aria-expanded]="open()"
          [attr.aria-controls]="open() ? listboxId : null"
          [attr.aria-activedescendant]="open() ? activeOptionId() : null"
          [attr.aria-label]="ariaLabel() || null"
          [attr.aria-labelledby]="ariaLabelledBy() || null"
          [attr.aria-describedby]="ariaDescribedBy() || null"
          [attr.aria-invalid]="displayInvalid() || null"
          [attr.aria-required]="required() || null"
          [attr.aria-disabled]="effectiveDisabled() || null"
          (click)="toggle()"
          (keydown)="handleTriggerKeydown($event)"
          (focus)="focused.emit($event)"
        >
          @if (!selectedOptions().length) {
            <span class="aeris-multi-select__placeholder">{{ placeholder() }}</span>
          } @else if (display() === 'chips') {
            <span class="aeris-multi-select__chips">
              @for (option of visibleSelectedOptions(); track option.value) {
                <span class="aeris-multi-select__chip">
                  @if (chipTemplate(); as chip) {
                    <ng-container
                      [ngTemplateOutlet]="chip.template"
                      [ngTemplateOutletContext]="{
                        $implicit: option,
                        option,
                        remove: removeCallback(option),
                      }"
                    />
                  } @else {
                    <span>{{ option.label }}</span>
                  }
                  <button
                    class="aeris-multi-select__chip-remove"
                    type="button"
                    [attr.aria-label]="
                      i18n.format('removeItem', { action: removeText(), label: option.label })
                    "
                    [disabled]="effectiveDisabled()"
                    (click)="removeChip(option, $event)"
                  >
                    @if (removeIconTemplate(); as customIcon) {
                      <span aria-hidden="true" data-aeris-custom-icon
                        ><ng-container [ngTemplateOutlet]="customIcon"
                      /></span>
                    } @else {
                      <span aria-hidden="true"></span>
                    }
                  </button>
                </span>
              }
              @if (hiddenSelectedCount() > 0) {
                <span class="aeris-multi-select__chip aeris-multi-select__chip--count">
                  +{{ i18n.number(hiddenSelectedCount()) }}
                </span>
              }
            </span>
          } @else {
            <span class="aeris-multi-select__summary">{{ selectionSummary() }}</span>
          }
        </div>

        @if (showClearButton()) {
          <button
            class="aeris-multi-select__clear"
            type="button"
            [attr.aria-label]="clearButtonAriaLabel()"
            (click)="handleClearClick($event)"
          >
            @if (clearIconTemplate(); as customIcon) {
              <span aria-hidden="true" data-aeris-custom-icon
                ><ng-container [ngTemplateOutlet]="customIcon"
              /></span>
            } @else {
              <span aerisInternalIcon="close" aria-hidden="true"></span>
            }
          </button>
        }
        @if (dropdownIconTemplate(); as customIcon) {
          <span class="aeris-multi-select__chevron" aria-hidden="true" data-aeris-custom-icon
            ><ng-container [ngTemplateOutlet]="customIcon"
          /></span>
        } @else {
          <span
            aerisInternalIcon="chevron"
            class="aeris-multi-select__chevron"
            aria-hidden="true"
          ></span>
        }
      </div>

      @if (open()) {
        <div
          #optionsPanel
          class="aeris-multi-select__panel"
          data-aeris-option-panel
          (pointerdown)="handlePanelPointerDown($event)"
          (pointercancel)="endPanelPointerInteraction()"
          (click)="endPanelPointerInteraction()"
          (keydown.escape)="handlePanelEscape($event)"
          [aerisInternalAppendTo]="appendTo()"
          [aerisInternalAppendToFit]="fitOptionPanel"
          [aerisInternalAppendToDismiss]="dismissOverlay"
          [aerisInternalAppendToAnchor]="this.control()?.nativeElement ?? null"
          [aerisInternalAppendToMatchWidth]="true"
          [aerisInternalAppendToCollisionPadding]="viewportMargin()"
          (aerisInternalAppendToOutside)="closePanel(false)"
          (aerisInternalAppendToFocusOut)="handleFocusOut($event)"
          [id]="panelId"
          [style.--aeris-multi-select-panel-max-height]="panelMaxHeight()"
        >
          @if (headerTemplate(); as header) {
            <div class="aeris-multi-select__header">
              <ng-container [ngTemplateOutlet]="header.template" />
            </div>
          }

          @if (showSelectAll()) {
            <button
              class="aeris-multi-select__select-all"
              type="button"
              [disabled]="selectAllDisabled()"
              [attr.aria-pressed]="allFilteredSelected()"
              (click)="toggleSelectAll($event)"
            >
              <span
                class="aeris-multi-select__checkbox"
                [attr.data-checked]="allFilteredSelected() || null"
                [attr.data-mixed]="someFilteredSelected() || null"
                aria-hidden="true"
                ><span
                  [aerisInternalIcon]="
                    someFilteredSelected() || null
                      ? 'minus'
                      : allFilteredSelected() || null
                        ? 'check'
                        : null
                  "
                ></span
              ></span>
              <span>{{ selectAllLabel() }}</span>
              <small
                >{{ i18n.number(selectedOptions().length) }}/{{
                  i18n.number(selectableOptions().length)
                }}</small
              >
            </button>
          }

          @if (filter()) {
            <div class="aeris-multi-select__filter-wrap">
              @if (filterIconTemplate(); as customIcon) {
                <span
                  class="aeris-multi-select__search-mark"
                  aria-hidden="true"
                  data-aeris-custom-icon
                  ><ng-container [ngTemplateOutlet]="customIcon"
                /></span>
              } @else {
                <span
                  aerisInternalIcon="search"
                  class="aeris-multi-select__search-mark"
                  aria-hidden="true"
                ></span>
              }
              <input
                #filterInput
                class="aeris-multi-select__filter"
                type="search"
                role="searchbox"
                autocomplete="off"
                [value]="filterValue()"
                [placeholder]="filterPlaceholder()"
                [attr.aria-label]="filterAriaLabel()"
                [attr.aria-controls]="listboxId"
                [attr.aria-activedescendant]="activeOptionId()"
                (input)="handleFilterInput($event)"
                (keydown)="handleFilterKeydown($event)"
              />
              @if (filterValue()) {
                <button
                  class="aeris-multi-select__filter-clear"
                  type="button"
                  [attr.aria-label]="filterClearAriaLabel()"
                  (mousedown)="$event.preventDefault()"
                  (click)="clearFilter()"
                >
                  @if (clearIconTemplate(); as customIcon) {
                    <span aria-hidden="true" data-aeris-custom-icon
                      ><ng-container [ngTemplateOutlet]="customIcon"
                    /></span>
                  } @else {
                    <span aerisInternalIcon="close" aria-hidden="true"></span>
                  }
                </button>
              }
            </div>
          }

          <div
            #list
            class="aeris-multi-select__list"
            [id]="listboxId"
            role="listbox"
            tabindex="-1"
            aria-multiselectable="true"
            [attr.aria-label]="listboxAriaLabel()"
            [attr.aria-busy]="loading() || null"
            (scroll)="handleListScroll($event)"
          >
            @if (loading()) {
              <div class="aeris-multi-select__message" role="status">
                @if (loadingIconTemplate(); as customIcon) {
                  <span
                    class="aeris-multi-select__spinner"
                    aria-hidden="true"
                    data-aeris-custom-icon
                    ><ng-container [ngTemplateOutlet]="customIcon"
                  /></span>
                } @else {
                  <span class="aeris-multi-select__spinner" aria-hidden="true"></span>
                }
                {{ loadingMessage() }}
              </div>
            } @else if (!filteredOptions().length) {
              <div class="aeris-multi-select__message" role="status">
                @if (emptyTemplate(); as empty) {
                  <ng-container [ngTemplateOutlet]="empty.template" />
                } @else {
                  {{ filterValue() ? emptyFilterMessage() : emptyMessage() }}
                }
              </div>
            } @else {
              <div
                [style.padding-top.px]="virtualTopPadding()"
                [style.padding-bottom.px]="virtualBottomPadding()"
              >
                @for (group of renderedGroups(); track group.label ?? 'ungrouped') {
                  @if (group.label) {
                    <div class="aeris-multi-select__group">{{ group.label }}</div>
                  }
                  @for (option of group.options; track option.value) {
                    <div
                      class="aeris-multi-select__option"
                      role="option"
                      [id]="optionId(option)"
                      [attr.aria-selected]="isSelected(option)"
                      [attr.aria-disabled]="optionUnavailable(option) || null"
                      [attr.data-active]="activeValue() === option.value || null"
                      [attr.data-selected]="isSelected(option) || null"
                      [attr.data-disabled]="optionUnavailable(option) || null"
                      [style.block-size.px]="virtualScroll() ? resolvedVirtualItemSize() : null"
                      [class.aeris-multi-select__option--virtual]="virtualScroll()"
                      (pointermove)="activate(option, $event)"
                      (pointerdown)="preservePointerFocus($event)"
                      (click)="toggleOption(option, $event)"
                    >
                      <span
                        class="aeris-multi-select__checkbox"
                        [attr.data-checked]="isSelected(option) || null"
                        aria-hidden="true"
                        ><span
                          [aerisInternalIcon]="
                            false ? 'minus' : isSelected(option) || null ? 'check' : null
                          "
                        ></span
                      ></span>
                      <span class="aeris-multi-select__option-content">
                        @if (optionTemplate(); as customOption) {
                          <ng-container
                            [ngTemplateOutlet]="customOption.template"
                            [ngTemplateOutletContext]="{
                              $implicit: option,
                              option,
                              selected: isSelected(option),
                              active: activeValue() === option.value,
                            }"
                          />
                        } @else {
                          <span>{{ option.label }}</span>
                          @if (option.description) {
                            <small>{{ option.description }}</small>
                          }
                        }
                      </span>
                    </div>
                  }
                }
              </div>
            }
          </div>

          @if (selectionLimitReached()) {
            <div class="aeris-multi-select__limit" role="status">
              {{ selectionLimitMessage() }}
            </div>
          }
          @if (footerTemplate(); as footer) {
            <div class="aeris-multi-select__footer">
              <ng-container [ngTemplateOutlet]="footer.template" />
            </div>
          }
        </div>
      }
    </div>
  `,
  styleUrl: './aeris-multi-select.scss',
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: forwardRef(() => AerisMultiSelectComponent),
      multi: true,
    },
  ],
  host: {
    '[attr.data-open]': 'open() || null',
    '[attr.data-disabled]': 'effectiveDisabled() || null',
    '[attr.data-fluid]': 'fluid() || null',
  },
})
export class AerisMultiSelectComponent implements ControlValueAccessor {
  readonly clearIconTemplate = input<TemplateRef<void>>();
  readonly removeIconTemplate = input<TemplateRef<void>>();
  readonly dropdownIconTemplate = input<TemplateRef<void>>();
  readonly filterIconTemplate = input<TemplateRef<void>>();
  readonly loadingIconTemplate = input<TemplateRef<void>>();

  private panelPointerInteraction = false;
  protected readonly fitOptionPanel = ɵaerisFitOptionPanel;
  protected readonly dismissOverlay = (): boolean => {
    this.closePanel(true);
    return true;
  };

  readonly options = input.required<readonly AerisSelectOption[]>();
  readonly value = model<readonly string[]>([]);
  readonly inputId = input('');
  readonly name = input('');
  readonly valueSeparator = input(',');
  protected readonly i18n = ɵaerisMessages('multiSelect', multiSelectMessages);
  protected readonly removeText = this.i18n.text('remove', undefined, 'remove');
  readonly placeholderOverride = input<string>(undefined, { alias: 'placeholder' });
  readonly placeholder = this.i18n.text('placeholder', this.placeholderOverride);
  readonly ariaLabel = input('');
  readonly ariaLabelledBy = input('');
  readonly ariaDescribedBy = input('');
  readonly listboxAriaLabelOverride = input<string>(undefined, { alias: 'listboxAriaLabel' });
  readonly listboxAriaLabel = this.i18n.text('listboxAriaLabel', this.listboxAriaLabelOverride);
  readonly size = input<AerisMultiSelectSize>('md');
  readonly appearance = input<AerisMultiSelectAppearance>('outline');
  readonly display = input<AerisMultiSelectDisplay>('summary');
  readonly selectedItemsLabelOverride = input<string>(undefined, { alias: 'selectedItemsLabel' });
  readonly selectedItemsLabel = this.i18n.text(
    'selectedItemsLabel',
    this.selectedItemsLabelOverride,
  );
  readonly maxSelectedLabels = input(3, { transform: numberAttribute });
  readonly selectionLimit = input<number | undefined, unknown>(undefined, {
    transform: optionalNumber,
  });
  readonly selectionLimitMessageOverride = input<string>(undefined, {
    alias: 'selectionLimitMessage',
  });
  readonly selectionLimitMessage = this.i18n.text(
    'selectionLimitMessage',
    this.selectionLimitMessageOverride,
  );
  readonly showSelectAll = input(true, { transform: booleanAttribute });
  readonly selectAllLabelOverride = input<string>(undefined, { alias: 'selectAllLabel' });
  readonly selectAllLabel = this.i18n.text('selectAllLabel', this.selectAllLabelOverride);
  readonly clearable = input(false, { transform: booleanAttribute });
  readonly clearButtonAriaLabelOverride = input<string>(undefined, {
    alias: 'clearButtonAriaLabel',
  });
  readonly clearButtonAriaLabel = this.i18n.text(
    'clearButtonAriaLabel',
    this.clearButtonAriaLabelOverride,
    'clear',
  );
  readonly filter = input(false, { transform: booleanAttribute });
  readonly filterValue = model('');
  readonly filterMatchMode = input<AerisSelectFilterMatchMode>('contains');
  readonly filterFields = input<readonly ('label' | 'description' | 'group')[]>(['label']);
  readonly filterLocale = input<string>();
  readonly filterPlaceholderOverride = input<string>(undefined, { alias: 'filterPlaceholder' });
  readonly filterPlaceholder = this.i18n.text(
    'filterPlaceholder',
    this.filterPlaceholderOverride,
    'search',
  );
  readonly filterAriaLabelOverride = input<string>(undefined, { alias: 'filterAriaLabel' });
  readonly filterAriaLabel = this.i18n.text(
    'filterAriaLabel',
    this.filterAriaLabelOverride,
    'search',
  );
  readonly filterClearAriaLabelOverride = input<string>(undefined, {
    alias: 'filterClearAriaLabel',
  });
  readonly filterClearAriaLabel = this.i18n.text(
    'filterClearAriaLabel',
    this.filterClearAriaLabelOverride,
    'clear',
  );
  readonly resetFilterOnClose = input(true, { transform: booleanAttribute });
  readonly autofocusFilter = input(true, { transform: booleanAttribute });
  readonly emptyMessageOverride = input<string>(undefined, { alias: 'emptyMessage' });
  readonly emptyMessage = this.i18n.text('emptyMessage', this.emptyMessageOverride, 'noOptions');
  readonly emptyFilterMessageOverride = input<string>(undefined, { alias: 'emptyFilterMessage' });
  readonly emptyFilterMessage = this.i18n.text(
    'emptyFilterMessage',
    this.emptyFilterMessageOverride,
    'noMatches',
  );
  readonly loading = input(false, { transform: booleanAttribute });
  readonly loadingMessageOverride = input<string>(undefined, { alias: 'loadingMessage' });
  readonly loadingMessage = this.i18n.text(
    'loadingMessage',
    this.loadingMessageOverride,
    'loading',
  );
  readonly panelMaxHeight = input('18rem');
  readonly appendTo = input<AerisAppendTo>();
  readonly viewportMargin = input<number | AerisOverlayCollisionPadding>(8);
  readonly virtualScroll = input(false, { transform: booleanAttribute });
  readonly virtualItemSize = input(40, { transform: numberAttribute });
  readonly virtualBuffer = input(4, { transform: numberAttribute });
  readonly lazy = input(false, { transform: booleanAttribute });
  readonly closeOnSelect = input(false, { transform: booleanAttribute });
  readonly disabled = input(false, { transform: booleanAttribute });
  readonly required = input(false, { transform: booleanAttribute });
  readonly invalid = input(false, { transform: booleanAttribute });
  readonly touched = input<boolean | null>(null);
  protected readonly displayInvalid = computed(() =>
    ɵaerisDisplayInvalid(this.invalid(), this.touched()),
  );
  readonly fluid = input(false, { transform: booleanAttribute });

  readonly changed = output<AerisMultiSelectChangeEvent>();
  readonly filterChanged = output<AerisMultiSelectFilterEvent>();
  readonly lazyLoad = output<AerisMultiSelectLazyLoadEvent>();
  readonly opened = output<void>();
  readonly closed = output<void>();
  readonly cleared = output<void>();
  readonly focused = output<FocusEvent>();
  readonly blurred = output<FocusEvent>();
  readonly touch = output<void>();

  protected readonly open = signal(false);
  protected readonly activeValue = signal<string | null>(null);
  protected readonly virtualStart = signal(0);
  protected readonly formDisabled = signal(false);
  protected readonly effectiveDisabled = computed(() => this.disabled() || this.formDisabled());
  protected readonly selectedOptions = computed(() => {
    const values = new Set(this.value());
    return this.options().filter((option) => values.has(option.value));
  });
  protected readonly visibleSelectedOptions = computed(() =>
    this.selectedOptions().slice(0, Math.max(0, this.maxSelectedLabels())),
  );
  protected readonly hiddenSelectedCount = computed(() =>
    Math.max(0, this.selectedOptions().length - this.visibleSelectedOptions().length),
  );
  protected readonly selectionSummary = computed(() => {
    const selected = this.selectedOptions();
    if (selected.length <= Math.max(1, this.maxSelectedLabels())) {
      return selected.map((option) => option.label).join(', ');
    }
    return this.i18n.format(
      'selectedItemsLabel',
      { count: selected.length },
      this.selectedItemsLabelOverride(),
    );
  });
  protected readonly filteredOptions = computed(() =>
    filterSelectOptions(
      this.options(),
      this.filterValue(),
      this.filterFields(),
      this.filterMatchMode(),
      this.filterLocale() ?? this.i18n.locale(),
    ),
  );
  protected readonly groupedOptions = computed(() => groupSelectOptions(this.filteredOptions()));
  protected readonly resolvedVirtualItemSize = computed(() => Math.max(1, this.virtualItemSize()));
  protected readonly virtualRange = computed(() =>
    selectVirtualRange(
      this.filteredOptions().length,
      this.virtualStart(),
      this.panelMaxHeight(),
      this.resolvedVirtualItemSize(),
      this.virtualBuffer(),
    ),
  );
  protected readonly renderedOptions = computed(() => {
    if (!this.virtualScroll()) return this.filteredOptions();
    const range = this.virtualRange();
    return this.filteredOptions().slice(range.start, range.end);
  });
  protected readonly renderedGroups = computed<readonly AerisSelectOptionGroup[]>(() =>
    this.virtualScroll()
      ? [{ label: null, options: this.renderedOptions() }]
      : this.groupedOptions(),
  );
  protected readonly virtualTopPadding = computed(() =>
    this.virtualScroll() ? this.virtualRange().topPadding : 0,
  );
  protected readonly virtualBottomPadding = computed(() =>
    this.virtualScroll() ? this.virtualRange().bottomPadding : 0,
  );
  protected readonly selectableOptions = computed(() =>
    this.options().filter((option) => !option.disabled),
  );
  protected readonly filteredSelectableOptions = computed(() =>
    this.filteredOptions().filter((option) => !option.disabled),
  );
  protected readonly allFilteredSelected = computed(() => {
    const values = new Set(this.value());
    const options = this.filteredSelectableOptions();
    return options.length > 0 && options.every((option) => values.has(option.value));
  });
  protected readonly someFilteredSelected = computed(() => {
    const values = new Set(this.value());
    const count = this.filteredSelectableOptions().filter((option) =>
      values.has(option.value),
    ).length;
    return count > 0 && count < this.filteredSelectableOptions().length;
  });
  protected readonly selectionLimitReached = computed(() => {
    const limit = this.selectionLimit();
    return limit !== undefined && this.value().length >= limit;
  });
  protected readonly selectAllDisabled = computed(
    () =>
      !this.allFilteredSelected() &&
      this.filteredSelectableOptions().every((option) => this.optionUnavailable(option)),
  );
  protected readonly showClearButton = computed(
    () => this.clearable() && this.value().length > 0 && !this.effectiveDisabled(),
  );
  protected readonly activeOptionId = computed(() => {
    if (this.loading()) return null;
    const option = this.renderedOptions().find(
      (candidate) => candidate.value === this.activeValue(),
    );
    return option ? this.optionId(option) : null;
  });

  protected readonly panelId = `aeris-multi-select-panel-${++multiSelectId}`;
  protected readonly listboxId = `${this.panelId}-listbox`;
  protected readonly resolvedInputId = computed(() => this.inputId() || `${this.panelId}-trigger`);

  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly injector = inject(Injector);
  private readonly list = viewChild<ElementRef<HTMLElement>>('list');
  private revealPending = false;
  private optionPointerMoved = ɵaerisOptionPointerMoved();
  protected readonly control = viewChild<ElementRef<HTMLElement>>('control');
  protected readonly trigger = viewChild<ElementRef<HTMLElement>>('trigger');
  private readonly optionsPanel = viewChild<ElementRef<HTMLElement>>('optionsPanel');
  private readonly panelPortal = viewChild(ɵAerisAppendTo);
  private readonly filterInput = viewChild<ElementRef<HTMLInputElement>>('filterInput');
  protected readonly optionTemplate = contentChild(AerisMultiSelectOptionTemplate);
  protected readonly chipTemplate = contentChild(AerisMultiSelectChipTemplate);
  protected readonly headerTemplate = contentChild(AerisMultiSelectHeaderTemplate);
  protected readonly footerTemplate = contentChild(AerisMultiSelectFooterTemplate);
  protected readonly emptyTemplate = contentChild(AerisMultiSelectEmptyTemplate);
  private onChange: (value: readonly string[]) => void = () => undefined;
  private onTouched: () => void = () => undefined;

  writeValue(value: unknown): void {
    this.value.set(Array.isArray(value) ? [...new Set(value.map(String))] : []);
  }

  registerOnChange(callback: (value: readonly string[]) => void): void {
    this.onChange = callback;
  }

  registerOnTouched(callback: () => void): void {
    this.onTouched = callback;
  }

  setDisabledState(disabled: boolean): void {
    this.formDisabled.set(disabled);
    if (disabled) this.closePanel(false);
  }

  focus(options?: FocusOptions): void {
    this.trigger()?.nativeElement.focus(options);
  }

  openPanel(): void {
    if (this.effectiveDisabled() || this.open()) return;
    if (this.resetFilterOnClose()) this.filterValue.set('');
    this.virtualStart.set(0);
    this.activeValue.set(this.initialActiveValue());
    this.open.set(true);
    this.revealActiveOption();
    this.opened.emit();
    this.emitLazyRange();
    if (this.filter() && this.autofocusFilter()) {
      afterNextRender(() => this.filterInput()?.nativeElement.focus({ preventScroll: true }), {
        injector: this.injector,
      });
    }
  }

  closePanel(restoreFocus = false): void {
    this.panelPointerInteraction = false;
    if (!this.open()) return;
    this.panelPortal()?.restore();
    this.open.set(false);
    this.optionPointerMoved = ɵaerisOptionPointerMoved();
    if (this.resetFilterOnClose()) this.filterValue.set('');
    this.closed.emit();
    if (restoreFocus) queueMicrotask(() => this.focus());
  }

  toggle(): void {
    this.open() ? this.closePanel(false) : this.openPanel();
  }

  clear(): void {
    if (!this.value().length || this.effectiveDisabled()) return;
    this.setValue([]);
    this.cleared.emit();
    queueMicrotask(() => this.focus());
  }

  reset(): void {
    if (this.effectiveDisabled()) return;
    this.setValue([]);
    this.filterValue.set('');
    this.closePanel(false);
  }

  selectAll(): void {
    if (this.selectAllDisabled()) return;
    const next = new Set(this.value());
    for (const option of this.filteredSelectableOptions()) {
      if (!this.optionUnavailable(option)) next.add(option.value);
    }
    this.setValue([...next]);
  }

  protected isSelected(option: AerisSelectOption): boolean {
    return this.value().includes(option.value);
  }

  protected optionUnavailable(option: AerisSelectOption): boolean {
    return Boolean(option.disabled || (!this.isSelected(option) && this.selectionLimitReached()));
  }

  protected activate(option: AerisSelectOption, event: PointerEvent): void {
    if (this.optionPointerMoved(event) && !this.optionUnavailable(option))
      this.activeValue.set(option.value);
  }

  protected toggleOption(option: AerisSelectOption, event: Event): void {
    if (this.optionUnavailable(option)) return;
    const selected = this.isSelected(option);
    const next = selected
      ? this.value().filter((value) => value !== option.value)
      : [...this.value(), option.value];
    this.setValue(next);
    this.changed.emit({ originalEvent: event, value: next, option, selected: !selected });
    if (this.closeOnSelect()) this.closePanel(true);
  }

  protected preservePointerFocus(event: PointerEvent): void {
    if (event.pointerType === 'mouse') event.preventDefault();
  }

  protected handlePanelPointerDown(event: PointerEvent): void {
    this.panelPointerInteraction = event.pointerType !== 'mouse';
  }

  protected endPanelPointerInteraction(): void {
    this.panelPointerInteraction = false;
  }

  protected toggleSelectAll(event: Event): void {
    if (this.allFilteredSelected()) {
      const filtered = new Set(this.filteredSelectableOptions().map((option) => option.value));
      const next = this.value().filter((value) => !filtered.has(value));
      this.setValue(next);
      this.changed.emit({ originalEvent: event, value: next, option: null, selected: false });
    } else {
      const before = this.value();
      this.selectAll();
      this.changed.emit({
        originalEvent: event,
        value: this.value(),
        option: null,
        selected: this.value().length > before.length,
      });
    }
  }

  protected removeChip(option: AerisSelectOption, event: MouseEvent): void {
    event.preventDefault();
    event.stopPropagation();
    this.toggleOption(option, event);
    this.focus();
  }

  protected removeCallback(option: AerisSelectOption): () => void {
    return () => {
      if (this.effectiveDisabled() || option.disabled) return;
      if (this.isSelected(option)) {
        const next = this.value().filter((value) => value !== option.value);
        this.setValue(next);
      }
    };
  }

  protected handleClearClick(event: MouseEvent): void {
    event.preventDefault();
    event.stopPropagation();
    this.clear();
  }

  protected handleTriggerKeydown(event: KeyboardEvent): void {
    if (
      (event.key === 'Backspace' || event.key === 'Delete') &&
      this.display() === 'chips' &&
      this.selectedOptions().length > 0
    ) {
      event.preventDefault();
      const option = this.selectedOptions().at(-1);
      if (option) {
        this.toggleOption(option, event);
      }
      return;
    }

    if (event.key === 'Escape') {
      if (this.open()) {
        event.preventDefault();
        event.stopPropagation();
        this.closePanel(false);
      }
      return;
    }
    if (event.key === 'Tab') {
      this.closePanel(false);
      return;
    }
    if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      event.preventDefault();
      if (!this.open()) this.openPanel();
      else this.moveActive(event.key === 'ArrowDown' ? 1 : -1);
      return;
    }
    if (event.key === 'Home' || event.key === 'End') {
      if (!this.open()) return;
      event.preventDefault();
      this.activeValue.set(
        boundarySelectValue(this.availableActiveOptions(), event.key === 'Home' ? 'start' : 'end'),
      );
      this.revealActiveOption();
      return;
    }
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      if (!this.open()) this.openPanel();
      else this.toggleActive(event);
    }
  }

  protected handlePanelEscape(event: Event): void {
    if (event.defaultPrevented) return;
    event.preventDefault();
    event.stopPropagation();
    this.closePanel(true);
  }

  protected handleFilterKeydown(event: KeyboardEvent): void {
    if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      event.preventDefault();
      this.moveActive(event.key === 'ArrowDown' ? 1 : -1);
    } else if (event.key === 'Home' || event.key === 'End') {
      event.preventDefault();
      this.activeValue.set(
        boundarySelectValue(this.availableActiveOptions(), event.key === 'Home' ? 'start' : 'end'),
      );
      this.revealActiveOption();
    } else if (event.key === 'Enter') {
      event.preventDefault();
      this.toggleActive(event);
    }
  }

  protected handleFilterInput(event: Event): void {
    const value = (event.target as HTMLInputElement).value;
    this.filterValue.set(value);
    this.virtualStart.set(0);
    this.activeValue.set(this.initialActiveValue());
    this.revealActiveOption();
    this.filterChanged.emit({ originalEvent: event, query: value });
  }

  protected clearFilter(): void {
    this.filterValue.set('');
    this.virtualStart.set(0);
    this.activeValue.set(this.initialActiveValue());
    this.revealActiveOption();
    queueMicrotask(() => this.filterInput()?.nativeElement.focus());
  }

  protected handleListScroll(event: Event): void {
    // A queued scroll must not evict a keyboard destination before it renders.
    if (!this.virtualScroll() || this.revealPending) return;
    const list = event.currentTarget as HTMLElement;
    const start = Math.max(
      0,
      Math.floor(list.scrollTop / this.resolvedVirtualItemSize()) - this.virtualBuffer(),
    );
    if (start === this.virtualStart()) return;
    this.virtualStart.set(start);
    this.emitLazyRange();
  }

  protected handleFocusOut(event: FocusEvent): void {
    const next = event.relatedTarget;
    if (
      next instanceof Node &&
      (this.host.nativeElement.contains(next) || this.optionsPanel()?.nativeElement.contains(next))
    ) {
      return;
    }
    const panel = this.optionsPanel()?.nativeElement;
    // Touch focus can land on a focusable ancestor of a non-focusable option
    // before the click. That is still an interaction inside this panel.
    if (this.panelPointerInteraction && next instanceof Node && panel && next.contains(panel)) {
      return;
    }
    // Touching a non-focusable option can blur the filter with no related
    // target before its click arrives. Outside pointer dismissal is handled
    // by the overlay; this ambiguous blur must not interrupt selection.
    if (this.open() && next === null) return;
    this.closePanel(false);
    this.onTouched();
    this.touch.emit();
    this.blurred.emit(event);
  }

  protected optionId(option: AerisSelectOption): string {
    return `${this.listboxId}-option-${this.options().indexOf(option)}`;
  }

  private setValue(value: readonly string[]): void {
    const unique = [...new Set(value)];
    this.value.set(unique);
    this.onChange(unique);
  }

  private availableActiveOptions(): readonly AerisSelectOption[] {
    return this.filteredOptions().map((option) => ({
      ...option,
      disabled: this.optionUnavailable(option),
    }));
  }

  private initialActiveValue(): string | null {
    const selected = this.filteredOptions().find(
      (option) => this.isSelected(option) && !this.optionUnavailable(option),
    );
    return selected?.value ?? boundarySelectValue(this.availableActiveOptions(), 'start');
  }

  private moveActive(direction: 1 | -1): void {
    this.activeValue.set(
      nextEnabledSelectValue(this.availableActiveOptions(), this.activeValue(), direction),
    );
    this.revealActiveOption();
  }

  private revealActiveOption(): void {
    if (this.virtualScroll()) {
      const index = this.filteredOptions().findIndex(
        (option) => option.value === this.activeValue(),
      );
      const { start, end } = this.virtualRange();
      if (index >= 0 && (index < start || index >= end)) {
        this.virtualStart.set(Math.max(0, index - this.virtualBuffer()));
      }
    }
    if (this.revealPending) return;
    this.revealPending = true;
    afterNextRender(
      () => {
        this.revealPending = false;
        const list = this.list()?.nativeElement;
        const id = this.activeOptionId();
        const option = list && id ? list.querySelector(`#${id}`) : null;
        if (this.open() && list && option) ɵaerisRevealOption(list, option);
      },
      { injector: this.injector },
    );
  }

  private toggleActive(event: Event): void {
    const option = this.options().find((candidate) => candidate.value === this.activeValue());
    if (option) this.toggleOption(option, event);
  }

  private emitLazyRange(): void {
    if (!this.virtualScroll() || !this.lazy()) return;
    this.lazyLoad.emit({
      first: this.virtualRange().start,
      last: this.virtualRange().end,
      query: this.filterValue(),
    });
  }
}

export const AerisMultiSelect = [
  AerisMultiSelectComponent,
  AerisMultiSelectOptionTemplate,
  AerisMultiSelectChipTemplate,
  AerisMultiSelectHeaderTemplate,
  AerisMultiSelectFooterTemplate,
  AerisMultiSelectEmptyTemplate,
] as const;

function optionalNumber(value: unknown): number | undefined {
  if (value === undefined || value === null || value === '') return undefined;
  const number = Number(value);
  return Number.isFinite(number) ? Math.max(0, Math.trunc(number)) : undefined;
}
