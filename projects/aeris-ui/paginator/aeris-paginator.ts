import { NgTemplateOutlet } from '@angular/common';
import {
  Component,
  ElementRef,
  computed,
  input,
  model,
  output,
  signal,
  viewChild,
  TemplateRef,
} from '@angular/core';
import {
  ɵAerisIcon,
  ɵAerisAppendTo,
  type AerisAppendTo,
  type AerisOverlayCollisionPadding,
} from '@aeris-ui/core';

export interface AerisPaginatorPageEvent {
  readonly first: number;
  readonly rows: number;
  readonly page: number;
  readonly pageCount: number;
}

@Component({
  selector: 'aeris-paginator',
  imports: [ɵAerisIcon, NgTemplateOutlet, ɵAerisAppendTo],
  template: `
    <nav class="aeris-paginator" [attr.aria-label]="ariaLabel()">
      <span class="aeris-paginator__report" aria-live="polite">{{ pageReport() }}</span>

      <div class="aeris-paginator__pages">
        <button
          type="button"
          aria-label="First page"
          [disabled]="currentPage() === 0"
          (click)="goToPage(0)"
        >
          @if (firstIconTemplate(); as customIcon) {
            <span
              class="aeris-paginator__page-icon aeris-paginator__page-icon--first"
              aria-hidden="true"
              data-aeris-custom-icon
              ><ng-container [ngTemplateOutlet]="customIcon"
            /></span>
          } @else {
            <span
              aerisInternalIcon="chevrons"
              class="aeris-paginator__page-icon aeris-paginator__page-icon--first"
              aria-hidden="true"
            ></span>
          }
        </button>
        <button
          type="button"
          aria-label="Previous page"
          [disabled]="currentPage() === 0"
          (click)="goToPage(currentPage() - 1)"
        >
          @if (previousIconTemplate(); as customIcon) {
            <span
              class="aeris-paginator__page-icon aeris-paginator__page-icon--previous"
              aria-hidden="true"
              data-aeris-custom-icon
              ><ng-container [ngTemplateOutlet]="customIcon"
            /></span>
          } @else {
            <span
              aerisInternalIcon="chevron"
              class="aeris-paginator__page-icon aeris-paginator__page-icon--previous"
              aria-hidden="true"
            ></span>
          }
        </button>

        @for (page of visiblePages(); track page) {
          <button
            type="button"
            [attr.aria-label]="'Page ' + (page + 1)"
            [attr.aria-current]="page === currentPage() ? 'page' : null"
            (click)="goToPage(page)"
          >
            {{ page + 1 }}
          </button>
        }

        <button
          type="button"
          aria-label="Next page"
          [disabled]="currentPage() >= pageCount() - 1"
          (click)="goToPage(currentPage() + 1)"
        >
          @if (nextIconTemplate(); as customIcon) {
            <span
              class="aeris-paginator__page-icon aeris-paginator__page-icon--next"
              aria-hidden="true"
              data-aeris-custom-icon
              ><ng-container [ngTemplateOutlet]="customIcon"
            /></span>
          } @else {
            <span
              aerisInternalIcon="chevron"
              class="aeris-paginator__page-icon aeris-paginator__page-icon--next"
              aria-hidden="true"
            ></span>
          }
        </button>
        <button
          type="button"
          aria-label="Last page"
          [disabled]="currentPage() >= pageCount() - 1"
          (click)="goToPage(pageCount() - 1)"
        >
          @if (lastIconTemplate(); as customIcon) {
            <span
              class="aeris-paginator__page-icon aeris-paginator__page-icon--last"
              aria-hidden="true"
              data-aeris-custom-icon
              ><ng-container [ngTemplateOutlet]="customIcon"
            /></span>
          } @else {
            <span
              aerisInternalIcon="chevrons"
              class="aeris-paginator__page-icon aeris-paginator__page-icon--last"
              aria-hidden="true"
            ></span>
          }
        </button>
      </div>

      @if (rowsPerPageOptions().length) {
        <div class="aeris-paginator__rows" (focusout)="handleRowsFocusOut($event)">
          <span [id]="rowsLabelId">{{ rowsPerPageLabel() }}</span>
          <button
            #rowsTrigger
            class="aeris-paginator__rows-trigger"
            type="button"
            aria-haspopup="listbox"
            [attr.aria-labelledby]="rowsLabelId + ' ' + rowsValueId"
            [attr.aria-expanded]="rowsPanelOpen()"
            [attr.aria-controls]="rowsPanelOpen() ? rowsListboxId : null"
            (click)="toggleRowsPanel()"
            (keydown)="handleRowsTriggerKeydown($event)"
          >
            <span [id]="rowsValueId">{{ rows() }}</span>
            @if (dropdownIconTemplate(); as customIcon) {
              <span class="aeris-paginator__chevron" aria-hidden="true" data-aeris-custom-icon
                ><ng-container [ngTemplateOutlet]="customIcon"
              /></span>
            } @else {
              <span
                aerisInternalIcon="chevron"
                class="aeris-paginator__chevron"
                aria-hidden="true"
              ></span>
            }
          </button>

          @if (rowsPanelOpen()) {
            <div
              #rowsPanel
              class="aeris-paginator__rows-panel"
              [aerisInternalAppendTo]="appendTo()"
              [aerisInternalAppendToDismiss]="dismissOverlay"
              [aerisInternalAppendToAnchor]="this.rowsTrigger()?.nativeElement ?? null"
              [aerisInternalAppendToCollisionPadding]="viewportMargin()"
              (aerisInternalAppendToOutside)="closeRowsPanel()"
              (aerisInternalAppendToFocusOut)="handleRowsFocusOut($event)"
              [id]="rowsListboxId"
              role="listbox"
              [attr.aria-labelledby]="rowsLabelId"
              (keydown)="handleRowsPanelKeydown($event)"
            >
              @for (option of rowsPerPageOptions(); track option) {
                <button
                  type="button"
                  role="option"
                  [attr.aria-selected]="option === rows()"
                  (click)="selectRows(option)"
                >
                  <span>{{ option }}</span>
                  @if (option === rows()) {
                    @if (checkIconTemplate(); as customIcon) {
                      <span class="aeris-paginator__check" aria-hidden="true" data-aeris-custom-icon
                        ><ng-container [ngTemplateOutlet]="customIcon"
                      /></span>
                    } @else {
                      <span
                        aerisInternalIcon="check"
                        class="aeris-paginator__check"
                        aria-hidden="true"
                      ></span>
                    }
                  }
                </button>
              }
            </div>
          }
        </div>
      }
    </nav>
  `,
  styleUrl: './aeris-paginator.scss',
})
export class AerisPaginator {
  readonly firstIconTemplate = input<TemplateRef<void>>();
  readonly previousIconTemplate = input<TemplateRef<void>>();
  readonly nextIconTemplate = input<TemplateRef<void>>();
  readonly lastIconTemplate = input<TemplateRef<void>>();
  readonly dropdownIconTemplate = input<TemplateRef<void>>();
  readonly checkIconTemplate = input<TemplateRef<void>>();

  protected readonly dismissOverlay = (): boolean => {
    this.closeRowsPanel();
    return true;
  };

  private static nextId = 0;
  readonly first = model(0);
  readonly rows = model(10);
  readonly totalRecords = input(0);
  readonly pageLinkSize = input(5);
  readonly rowsPerPageOptions = input<readonly number[]>([]);
  readonly appendTo = input<AerisAppendTo>();
  readonly viewportMargin = input<number | AerisOverlayCollisionPadding>(8);
  readonly ariaLabel = input('Pagination');
  readonly rowsPerPageLabel = input('Rows per page');
  readonly page = output<AerisPaginatorPageEvent>();
  protected readonly rowsPanelOpen = signal(false);
  protected readonly rowsTrigger = viewChild<ElementRef<HTMLButtonElement>>('rowsTrigger');
  private readonly rowsPanel = viewChild<ElementRef<HTMLElement>>('rowsPanel');
  private readonly rowsPanelPortal = viewChild(ɵAerisAppendTo);
  protected readonly rowsLabelId = `aeris-paginator-rows-label-${AerisPaginator.nextId++}`;
  protected readonly rowsValueId = `${this.rowsLabelId}-value`;
  protected readonly rowsListboxId = `${this.rowsLabelId}-listbox`;

  protected readonly pageCount = computed(() =>
    Math.max(1, Math.ceil(this.totalRecords() / Math.max(1, this.rows()))),
  );
  protected readonly currentPage = computed(() =>
    Math.min(
      this.pageCount() - 1,
      Math.max(0, Math.floor(this.first() / Math.max(1, this.rows()))),
    ),
  );
  protected readonly visiblePages = computed(() => {
    const count = this.pageCount();
    const size = Math.max(1, this.pageLinkSize());
    const half = Math.floor(size / 2);
    const start = Math.min(Math.max(0, this.currentPage() - half), Math.max(0, count - size));
    const end = Math.min(count, start + size);
    return Array.from({ length: end - start }, (_, index) => start + index);
  });
  protected readonly pageReport = computed(() => {
    const total = this.totalRecords();
    if (total === 0) return '0 of 0';
    const start = Math.min(this.first() + 1, total);
    const end = Math.min(this.first() + this.rows(), total);
    return `${start}-${end} of ${total}`;
  });

  protected goToPage(page: number): void {
    const safePage = Math.min(Math.max(page, 0), this.pageCount() - 1);
    this.first.set(safePage * this.rows());
    this.emitPage();
  }

  protected toggleRowsPanel(): void {
    if (this.rowsPanelOpen()) this.closeRowsPanel();
    else this.rowsPanelOpen.set(true);
  }

  protected selectRows(rows: number): void {
    this.rows.set(rows);
    this.first.set(0);
    this.closeRowsPanel();
    this.emitPage();
  }

  protected handleRowsTriggerKeydown(event: KeyboardEvent): void {
    if (event.key === 'Escape') {
      this.closeRowsPanel();
      return;
    }

    if (event.key === 'Enter' || event.key === ' ' || event.key === 'ArrowDown') {
      event.preventDefault();
      this.rowsPanelOpen.set(true);
    }
  }

  protected handleRowsPanelKeydown(event: KeyboardEvent): void {
    if (event.key !== 'Escape') return;
    event.preventDefault();
    this.closeRowsPanel();
  }

  protected handleRowsFocusOut(event: FocusEvent): void {
    const nextTarget = event.relatedTarget;
    if (
      nextTarget instanceof Node &&
      ((event.currentTarget as HTMLElement).contains(nextTarget) ||
        this.rowsTrigger()?.nativeElement.contains(nextTarget) ||
        this.rowsPanel()?.nativeElement.contains(nextTarget))
    ) {
      return;
    }
    this.closeRowsPanel();
  }

  protected closeRowsPanel(): void {
    this.rowsPanelPortal()?.restore();
    this.rowsPanelOpen.set(false);
  }

  private emitPage(): void {
    this.page.emit({
      first: this.first(),
      rows: this.rows(),
      page: this.currentPage(),
      pageCount: this.pageCount(),
    });
  }
}
