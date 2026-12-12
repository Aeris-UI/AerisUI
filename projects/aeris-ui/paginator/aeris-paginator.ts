import { ɵaerisMessages } from '@aeris-ui/core';
import { paginatorMessages } from './aeris-paginator.messages';
import { NgTemplateOutlet } from '@angular/common';
import {
  Component,
  afterRenderEffect,
  booleanAttribute,
  ElementRef,
  computed,
  input,
  model,
  output,
  signal,
  viewChild,
  TemplateRef,
} from '@angular/core';
import { ɵAerisIcon, ɵAerisAppendTo, type AerisAppendTo } from '@aeris-ui/core';

import { fitPaginator, type PaginatorMetrics } from './aeris-paginator-layout';
import {
  aerisInternalPageStart,
  aerisInternalPaginatorDefaults as defaults,
} from './aeris-paginator-options';

interface PageButton {
  readonly key: string | number;
  readonly page: number;
  readonly label: string;
  readonly number?: string;
  readonly disabled?: boolean;
  readonly icon?: 'chevron' | 'chevrons';
  readonly template?: TemplateRef<void>;
}

export interface AerisPaginatorPageEvent {
  readonly first: number;
  readonly rows: number;
  readonly page: number;
  readonly pageCount: number;
}

@Component({
  selector: 'aeris-paginator',
  imports: [ɵAerisIcon, NgTemplateOutlet, ɵAerisAppendTo],
  templateUrl: './aeris-paginator.html',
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
  readonly viewportMargin = input(defaults.viewportMargin);
  protected readonly i18n = ɵaerisMessages('paginator', paginatorMessages);
  readonly ariaLabelOverride = input<string>(undefined, { alias: 'ariaLabel' });
  readonly ariaLabel = this.i18n.text('ariaLabel', this.ariaLabelOverride);
  readonly rowsPerPageLabelOverride = input<string>(undefined, { alias: 'rowsPerPageLabel' });
  readonly rowsPerPageLabel = this.i18n.text('rowsPerPageLabel', this.rowsPerPageLabelOverride);
  readonly rowsPerPageLabelVisibility = input(defaults.rowsPerPageLabelVisibility);
  readonly showCurrentPageReport = input(defaults.showCurrentPageReport, {
    transform: booleanAttribute,
  });
  readonly showFirstLastButtons = input(defaults.showFirstLastButtons, {
    transform: booleanAttribute,
  });
  readonly responsive = input(defaults.responsive, { transform: booleanAttribute });
  readonly currentPageReportTemplateOverride = input<string>(undefined, {
    alias: 'currentPageReportTemplate',
  });
  readonly currentPageReportTemplate = this.i18n.text(
    'currentPageReportTemplate',
    this.currentPageReportTemplateOverride,
  );
  readonly firstAriaLabelOverride = input<string>(undefined, { alias: 'firstAriaLabel' });
  readonly firstAriaLabel = this.i18n.text('firstAriaLabel', this.firstAriaLabelOverride);
  readonly previousAriaLabelOverride = input<string>(undefined, { alias: 'previousAriaLabel' });
  readonly previousAriaLabel = this.i18n.text('previousAriaLabel', this.previousAriaLabelOverride);
  readonly nextAriaLabelOverride = input<string>(undefined, { alias: 'nextAriaLabel' });
  readonly nextAriaLabel = this.i18n.text('nextAriaLabel', this.nextAriaLabelOverride);
  readonly lastAriaLabelOverride = input<string>(undefined, { alias: 'lastAriaLabel' });
  readonly lastAriaLabel = this.i18n.text('lastAriaLabel', this.lastAriaLabelOverride);
  readonly pageAriaLabelOverride = input<string>(undefined, { alias: 'pageAriaLabel' });
  readonly pageAriaLabel = this.i18n.text('pageAriaLabel', this.pageAriaLabelOverride);
  readonly page = output<AerisPaginatorPageEvent>();
  private readonly nav = viewChild.required<ElementRef<HTMLElement>>('nav');
  private readonly pages = viewChild.required<ElementRef<HTMLElement>>('pages');
  private readonly report = viewChild<ElementRef<HTMLElement>>('report');
  private readonly label = viewChild<ElementRef<HTMLElement>>('label');
  private readonly metrics = signal<PaginatorMetrics | null>(null);
  private focusedButton: HTMLElement | null = null;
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
  protected readonly pageDigits = computed(() => String(this.pageCount()).length);
  protected readonly rowDigits = computed(() =>
    this.rowsPerPageOptions().reduce(
      (width, value) => Math.max(width, String(value).length),
      String(this.rows()).length,
    ),
  );
  protected readonly layout = computed(() => {
    const count = Math.min(this.pageCount(), Math.max(1, Math.floor(this.pageLinkSize()) || 1));
    const ends = this.showFirstLastButtons();
    const visibility = this.rowsPerPageLabelVisibility();
    const metrics = this.metrics();
    return this.responsive() && metrics
      ? fitPaginator(count, ends, visibility, metrics)
      : { count, ends, label: visibility !== 'never', compact: false };
  });

  protected readonly buttons = computed(() => {
    const { count, ends } = this.layout();
    const current = this.currentPage();
    const last = this.pageCount() - 1;
    const start = Math.min(Math.max(0, current - Math.floor(count / 2)), last + 1 - count);
    const buttons: PageButton[] = [];
    if (ends)
      buttons.push({
        key: 'first',
        icon: 'chevrons',
        template: this.firstIconTemplate(),
        label: this.firstAriaLabel(),
        page: 0,
        disabled: current === 0,
      });
    buttons.push({
      key: 'previous',
      icon: 'chevron',
      template: this.previousIconTemplate(),
      label: this.previousAriaLabel(),
      page: current - 1,
      disabled: current === 0,
    });
    for (let page = start; page < start + count; page++) {
      buttons.push({
        key: page,
        page,
        number: this.i18n.number(page + 1),
        label: this.i18n.format('pageAriaLabel', { page: page + 1 }, this.pageAriaLabelOverride()),
      });
    }
    buttons.push({
      key: 'next',
      icon: 'chevron',
      template: this.nextIconTemplate(),
      label: this.nextAriaLabel(),
      page: current + 1,
      disabled: current === last,
    });
    if (ends)
      buttons.push({
        key: 'last',
        icon: 'chevrons',
        template: this.lastIconTemplate(),
        label: this.lastAriaLabel(),
        page: last,
        disabled: current === last,
      });
    return buttons;
  });

  protected readonly pageReport = computed(() => {
    const total = Math.max(0, this.totalRecords());
    const offset = aerisInternalPageStart(this.first(), this.rows(), total);
    const values = {
      first: total ? offset + 1 : 0,
      last: Math.min(offset + this.rows(), total),
      totalRecords: total,
      currentPage: this.currentPage() + 1,
      totalPages: this.pageCount(),
    };
    return this.i18n.format(
      'currentPageReportTemplate',
      values,
      this.currentPageReportTemplateOverride(),
    );
  });

  constructor() {
    afterRenderEffect((onCleanup) => {
      if (!this.responsive() || typeof ResizeObserver === 'undefined') return;
      const nav = this.nav().nativeElement;
      const pages = this.pages().nativeElement;
      const report = this.report()?.nativeElement;
      const label = this.label()?.nativeElement;
      const trigger = this.rowsTrigger()?.nativeElement;

      // Measure individual controls, never the width of the currently visible window.
      const measure = () => {
        const width = parseFloat(getComputedStyle(nav).width);
        if (!width) return;
        const arrow = pages.querySelector<HTMLElement>('button:not([data-page])');
        const number = pages.querySelector<HTMLElement>('[data-page]');
        if (!arrow || !number) return;
        const gap = parseFloat(getComputedStyle(pages).columnGap);
        // Preserve fractional CSS pixels, including at non-default zoom levels.
        const size = (element: HTMLElement | undefined, spacing: number) =>
          element ? parseFloat(getComputedStyle(element).width) + spacing : 0;
        const active = nav.ownerDocument.activeElement;
        this.focusedButton =
          active instanceof HTMLElement && pages.contains(active) ? active : null;
        this.metrics.set({
          width,
          gap,
          arrow: size(arrow, gap),
          number: size(number, gap),
          report: size(report, 2 * gap),
          label: size(label, 2 * gap),
          trigger: size(trigger, 2 * gap),
        });
      };
      const observer = new ResizeObserver(() => {
        measure();
        this.rowsPanelPortal()?.schedulePosition();
      });
      for (const element of [nav, pages, report, label, trigger]) {
        if (element) observer.observe(element, { box: 'border-box' });
      }
      measure();
      onCleanup(() => observer.disconnect());
    });

    afterRenderEffect(() => {
      this.buttons();
      if (this.focusedButton && !this.focusedButton.isConnected) {
        this.pages()
          .nativeElement.querySelector<HTMLElement>('[aria-current]')
          ?.focus({ preventScroll: true });
      }
      this.focusedButton = null;
    });

    afterRenderEffect(() => {
      const panel = this.rowsPanel()?.nativeElement;
      if (panel) {
        const option =
          panel.querySelector<HTMLElement>('[aria-selected="true"]') ??
          panel.querySelector<HTMLElement>('[role="option"]');
        option?.focus({ preventScroll: true });
        if (option && panel.scrollHeight > panel.clientHeight) {
          panel.scrollTop = option.offsetTop - (panel.clientHeight - option.offsetHeight) / 2;
        }
      }
    });
  }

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
    this.closeRowsPanel(true);
    this.emitPage();
  }

  protected handleRowsTriggerKeydown(event: KeyboardEvent): void {
    if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      event.preventDefault();
      this.rowsPanelOpen.set(true);
    }
  }

  protected handleRowsPanelKeydown(event: KeyboardEvent): void {
    if (event.key === 'Escape' || event.key === 'Tab') {
      if (event.key === 'Escape') {
        event.preventDefault();
        event.stopPropagation();
      }
      this.closeRowsPanel(true);
      return;
    }
    const option = event.target;
    if (!(option instanceof HTMLElement)) return;
    let target: Element | null;
    switch (event.key) {
      case 'Home':
        target = option.parentElement?.firstElementChild ?? null;
        break;
      case 'End':
        target = option.parentElement?.lastElementChild ?? null;
        break;
      case 'ArrowUp':
        target = option.previousElementSibling;
        break;
      case 'ArrowDown':
        target = option.nextElementSibling;
        break;
      default:
        return;
    }
    event.preventDefault();
    if (target instanceof HTMLElement) target.focus();
  }

  protected handleRowsFocusOut(event: FocusEvent): void {
    const nextTarget = event.relatedTarget;
    if (
      nextTarget instanceof Node &&
      (this.rowsTrigger()?.nativeElement.contains(nextTarget) ||
        this.rowsPanel()?.nativeElement.contains(nextTarget))
    ) {
      return;
    }
    this.closeRowsPanel();
  }

  protected closeRowsPanel(restoreFocus = false): void {
    if (restoreFocus) this.rowsTrigger()?.nativeElement.focus({ preventScroll: true });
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
