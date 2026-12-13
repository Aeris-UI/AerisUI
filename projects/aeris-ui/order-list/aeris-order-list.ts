import { ɵaerisMessages } from '@aeris-ui/core';
import { NgTemplateOutlet } from '@angular/common';
import {
  Component,
  Directive,
  TemplateRef,
  booleanAttribute,
  computed,
  contentChild,
  inject,
  input,
  model,
  output,
  signal,
} from '@angular/core';
import { orderListMessages } from './aeris-order-list.messages';

export type AerisOrderListItem = object;

export interface AerisOrderListReorderEvent<TItem = AerisOrderListItem> {
  readonly items: readonly TItem[];
  readonly selectedKeys: readonly string[];
}

export interface AerisOrderListSelectionEvent<TItem = AerisOrderListItem> {
  readonly originalEvent: Event;
  readonly selectedKeys: readonly string[];
  readonly selectedItems: readonly TItem[];
}

interface AerisOrderListItemContext<TItem = AerisOrderListItem> {
  readonly $implicit: TItem;
  readonly item: TItem;
  readonly selected: boolean;
  readonly index: number;
}

@Directive({ selector: 'ng-template[aerisOrderListItem]' })
export class AerisOrderListItemTemplate<TItem = AerisOrderListItem> {
  readonly template = inject<TemplateRef<AerisOrderListItemContext<TItem>>>(TemplateRef);

  static ngTemplateContextGuard<TItem>(
    _directive: AerisOrderListItemTemplate<TItem>,
    context: unknown,
  ): context is AerisOrderListItemContext<TItem> {
    return true;
  }
}

@Directive({ selector: 'ng-template[aerisOrderListEmpty]' })
export class AerisOrderListEmptyTemplate {
  readonly template = inject<TemplateRef<void>>(TemplateRef);
}

@Component({
  selector: 'aeris-order-list',
  imports: [NgTemplateOutlet],
  template: `
    <div
      class="aeris-order-list"
      [attr.data-fluid]="fluid() || null"
      [attr.data-disabled]="disabled() || null"
    >
      @if (header()) {
        <div class="aeris-order-list__header">{{ header() }}</div>
      }

      <div class="aeris-order-list__body">
        @if (showControls()) {
          <div
            class="aeris-order-list__controls"
            role="group"
            [attr.aria-label]="i18n.get('reorderControls')"
          >
            <button
              type="button"
              [disabled]="!canMoveUp()"
              [attr.aria-label]="moveTopAriaLabel()"
              (click)="moveSelectedToTop()"
            >
              @if (moveTopIconTemplate(); as customIcon) {
                <span
                  class="aeris-custom-icon"
                  aria-hidden="true"
                  focusable="false"
                  data-icon="top"
                  data-aeris-custom-icon
                  ><ng-container [ngTemplateOutlet]="customIcon"
                /></span>
              } @else {
                <svg aria-hidden="true" focusable="false" viewBox="0 0 24 24" data-icon="top">
                  <path d="m17 11-5-5-5 5" />
                  <path d="m17 18-5-5-5 5" />
                </svg>
              }
            </button>
            <button
              type="button"
              [disabled]="!canMoveUp()"
              [attr.aria-label]="moveUpAriaLabel()"
              (click)="moveSelectedUp()"
            >
              @if (moveUpIconTemplate(); as customIcon) {
                <span
                  class="aeris-custom-icon"
                  aria-hidden="true"
                  focusable="false"
                  data-icon="up"
                  data-aeris-custom-icon
                  ><ng-container [ngTemplateOutlet]="customIcon"
                /></span>
              } @else {
                <svg aria-hidden="true" focusable="false" viewBox="0 0 24 24" data-icon="up">
                  <path d="m18 15-6-6-6 6" />
                </svg>
              }
            </button>
            <button
              type="button"
              [disabled]="!canMoveDown()"
              [attr.aria-label]="moveDownAriaLabel()"
              (click)="moveSelectedDown()"
            >
              @if (moveDownIconTemplate(); as customIcon) {
                <span
                  class="aeris-custom-icon"
                  aria-hidden="true"
                  focusable="false"
                  data-icon="down"
                  data-aeris-custom-icon
                  ><ng-container [ngTemplateOutlet]="customIcon"
                /></span>
              } @else {
                <svg aria-hidden="true" focusable="false" viewBox="0 0 24 24" data-icon="down">
                  <path d="m6 9 6 6 6-6" />
                </svg>
              }
            </button>
            <button
              type="button"
              [disabled]="!canMoveDown()"
              [attr.aria-label]="moveBottomAriaLabel()"
              (click)="moveSelectedToBottom()"
            >
              @if (moveBottomIconTemplate(); as customIcon) {
                <span
                  class="aeris-custom-icon"
                  aria-hidden="true"
                  focusable="false"
                  data-icon="bottom"
                  data-aeris-custom-icon
                  ><ng-container [ngTemplateOutlet]="customIcon"
                /></span>
              } @else {
                <svg aria-hidden="true" focusable="false" viewBox="0 0 24 24" data-icon="bottom">
                  <path d="m7 6 5 5 5-5" />
                  <path d="m7 13 5 5 5-5" />
                </svg>
              }
            </button>
          </div>
        }

        <div
          class="aeris-order-list__viewport"
          role="listbox"
          [attr.aria-label]="ariaLabel()"
          [attr.aria-multiselectable]="multiple() || null"
          [attr.tabindex]="disabled() || items().length ? null : 0"
          [attr.aria-disabled]="disabled() || null"
          (keydown)="handleListKeydown($event)"
        >
          @if (items().length) {
            @for (item of items(); track itemKey(item, $index); let index = $index) {
              <button
                class="aeris-order-list__item"
                type="button"
                role="option"
                [tabIndex]="activeIndex() === index ? 0 : -1"
                (focus)="activeKey.set(itemKey(item, index))"
                [attr.aria-selected]="isSelected(itemKey(item, index))"
                [attr.data-selected]="isSelected(itemKey(item, index)) || null"
                [disabled]="disabled()"
                (click)="toggleItem(item, index, $event)"
              >
                @if (itemTemplate(); as customItem) {
                  <ng-container
                    [ngTemplateOutlet]="customItem.template"
                    [ngTemplateOutletContext]="{
                      $implicit: item,
                      item,
                      selected: isSelected(itemKey(item, index)),
                      index,
                    }"
                  />
                } @else {
                  <span>{{ itemLabel(item) }}</span>
                }
              </button>
            }
          } @else {
            <div
              class="aeris-order-list__empty"
              role="option"
              aria-disabled="true"
              aria-live="polite"
            >
              @if (emptyTemplate(); as customEmpty) {
                <ng-container [ngTemplateOutlet]="customEmpty.template" />
              } @else {
                {{ emptyMessage() }}
              }
            </div>
          }
        </div>
      </div>
    </div>
  `,
  styleUrl: './aeris-order-list.scss',
})
export class AerisOrderList<TItem extends AerisOrderListItem = AerisOrderListItem> {
  readonly moveTopIconTemplate = input<TemplateRef<void>>();
  readonly moveUpIconTemplate = input<TemplateRef<void>>();
  readonly moveDownIconTemplate = input<TemplateRef<void>>();
  readonly moveBottomIconTemplate = input<TemplateRef<void>>();

  readonly items = model<readonly TItem[]>([]);
  readonly selectedKeys = model<readonly string[]>([]);
  readonly optionLabel = input('label');
  readonly dataKey = input('id');
  readonly header = input('');
  protected readonly i18n = ɵaerisMessages('orderList', orderListMessages);
  readonly emptyMessageOverride = input<string>(undefined, { alias: 'emptyMessage' });
  readonly emptyMessage = this.i18n.text('emptyMessage', this.emptyMessageOverride);
  readonly ariaLabelOverride = input<string>(undefined, { alias: 'ariaLabel' });
  readonly ariaLabel = this.i18n.text('ariaLabel', this.ariaLabelOverride);
  readonly multiple = input(false, { transform: booleanAttribute });
  readonly disabled = input(false, { transform: booleanAttribute });
  readonly fluid = input(true, { transform: booleanAttribute });
  readonly showControls = input(true, { transform: booleanAttribute });
  readonly moveTopAriaLabelOverride = input<string>(undefined, { alias: 'moveTopAriaLabel' });
  readonly moveTopAriaLabel = this.i18n.text('moveTopAriaLabel', this.moveTopAriaLabelOverride);
  readonly moveUpAriaLabelOverride = input<string>(undefined, { alias: 'moveUpAriaLabel' });
  readonly moveUpAriaLabel = this.i18n.text('moveUpAriaLabel', this.moveUpAriaLabelOverride);
  readonly moveDownAriaLabelOverride = input<string>(undefined, { alias: 'moveDownAriaLabel' });
  readonly moveDownAriaLabel = this.i18n.text('moveDownAriaLabel', this.moveDownAriaLabelOverride);
  readonly moveBottomAriaLabelOverride = input<string>(undefined, { alias: 'moveBottomAriaLabel' });
  readonly moveBottomAriaLabel = this.i18n.text(
    'moveBottomAriaLabel',
    this.moveBottomAriaLabelOverride,
  );

  readonly selectionChanged = output<AerisOrderListSelectionEvent<TItem>>();
  readonly reordered = output<AerisOrderListReorderEvent<TItem>>();

  protected readonly itemTemplate = contentChild(AerisOrderListItemTemplate<TItem>);
  protected readonly emptyTemplate = contentChild(AerisOrderListEmptyTemplate);

  protected readonly selectedIndexes = computed(() =>
    this.items()
      .map((item, index) => ({ key: this.itemKey(item, index), index }))
      .filter((entry) => this.selectedKeys().includes(entry.key))
      .map((entry) => entry.index),
  );

  protected readonly canMoveUp = computed(() => {
    if (this.disabled()) return false;
    const indexes = this.selectedIndexes();
    return indexes.length > 0 && Math.min(...indexes) > 0;
  });

  protected readonly canMoveDown = computed(() => {
    if (this.disabled()) return false;
    const indexes = this.selectedIndexes();
    return indexes.length > 0 && Math.max(...indexes) < this.items().length - 1;
  });

  protected itemKey(item: TItem, index: number): string {
    const value = this.propertyValue(item, this.dataKey());
    return value == null ? String(index) : String(value);
  }

  protected itemLabel(item: TItem): string {
    const value = this.propertyValue(item, this.optionLabel());
    return value == null ? '' : String(value);
  }

  protected isSelected(key: string): boolean {
    return this.selectedKeys().includes(key);
  }

  protected toggleItem(item: TItem, index: number, originalEvent: Event): void {
    if (this.disabled()) return;
    const key = this.itemKey(item, index);
    const next = this.multiple()
      ? this.isSelected(key)
        ? this.selectedKeys().filter((selectedKey) => selectedKey !== key)
        : [...this.selectedKeys(), key]
      : this.isSelected(key)
        ? []
        : [key];
    this.selectedKeys.set(next);
    this.emitSelection(originalEvent);
  }

  protected readonly activeKey = signal<string | null>(null);
  protected readonly activeIndex = computed(() => {
    const key = this.activeKey();
    const index = this.items().findIndex((item, i) => this.itemKey(item, i) === key);
    return index < 0 ? (this.selectedIndexes()[0] ?? 0) : index;
  });

  protected handleListKeydown(event: KeyboardEvent): void {
    if (this.disabled()) return;
    if (!event.altKey && event.currentTarget instanceof HTMLElement) {
      const last = this.items().length - 1;
      const index = this.activeIndex();
      let next: number;
      switch (event.key) {
        case 'ArrowUp':
          next = Math.max(index - 1, 0);
          break;
        case 'ArrowDown':
          next = Math.min(index + 1, last);
          break;
        case 'Home':
          next = 0;
          break;
        case 'End':
          next = last;
          break;
        default:
          return;
      }
      event.preventDefault();
      event.currentTarget
        .querySelectorAll<HTMLButtonElement>('.aeris-order-list__item')
        [next]?.focus();
      return;
    }
    if (event.altKey && event.key === 'ArrowUp') {
      event.preventDefault();
      this.moveSelectedUp();
    } else if (event.altKey && event.key === 'ArrowDown') {
      event.preventDefault();
      this.moveSelectedDown();
    } else if (event.altKey && event.key === 'Home') {
      event.preventDefault();
      this.moveSelectedToTop();
    } else if (event.altKey && event.key === 'End') {
      event.preventDefault();
      this.moveSelectedToBottom();
    }
  }

  moveSelectedUp(): void {
    if (!this.canMoveUp()) return;
    this.reorder(-1);
  }

  moveSelectedDown(): void {
    if (!this.canMoveDown()) return;
    this.reorder(1);
  }

  moveSelectedToTop(): void {
    if (!this.canMoveUp()) return;
    const keys = new Set(this.selectedKeys());
    const selected = this.items().filter((item, index) => keys.has(this.itemKey(item, index)));
    const unselected = this.items().filter((item, index) => !keys.has(this.itemKey(item, index)));
    this.setReorderedItems([...selected, ...unselected]);
  }

  moveSelectedToBottom(): void {
    if (!this.canMoveDown()) return;
    const keys = new Set(this.selectedKeys());
    const selected = this.items().filter((item, index) => keys.has(this.itemKey(item, index)));
    const unselected = this.items().filter((item, index) => !keys.has(this.itemKey(item, index)));
    this.setReorderedItems([...unselected, ...selected]);
  }

  private reorder(direction: -1 | 1): void {
    const keys = new Set(this.selectedKeys());
    const next = [...this.items()];
    const indexes =
      direction === -1
        ? this.selectedIndexes()
        : [...this.selectedIndexes()].sort((left, right) => right - left);

    for (const index of indexes) {
      const target = index + direction;
      if (target < 0 || target >= next.length) continue;
      if (keys.has(this.itemKey(next[target], target))) continue;
      [next[index], next[target]] = [next[target], next[index]];
    }

    this.setReorderedItems(next);
  }

  private setReorderedItems(items: readonly TItem[]): void {
    this.items.set(items);
    this.reordered.emit({
      items,
      selectedKeys: this.selectedKeys(),
    });
  }

  private emitSelection(originalEvent: Event): void {
    const keys = new Set(this.selectedKeys());
    this.selectionChanged.emit({
      originalEvent,
      selectedKeys: this.selectedKeys(),
      selectedItems: this.items().filter((item, index) => keys.has(this.itemKey(item, index))),
    });
  }

  private propertyValue(item: TItem, property: string): unknown {
    return Object.prototype.hasOwnProperty.call(item, property)
      ? (item as Record<string, unknown>)[property]
      : undefined;
  }
}

export const AerisOrderListModule = [
  AerisOrderList,
  AerisOrderListItemTemplate,
  AerisOrderListEmptyTemplate,
] as const;
