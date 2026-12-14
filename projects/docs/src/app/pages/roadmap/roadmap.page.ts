import { NgTemplateOutlet } from '@angular/common';
import { Component, ElementRef, computed, signal, viewChild } from '@angular/core';
import { RouterLink } from '@angular/router';
import { AerisBadgeModule } from '@aeris-ui/core/badge';
import { AerisButtonGroup, type AerisButtonGroupValue } from '@aeris-ui/core/button-group';
import { AerisCardModule } from '@aeris-ui/core/card';
import { AerisDialogModule } from '@aeris-ui/core/dialog';
import { AerisIconField } from '@aeris-ui/core/icon-field';
import { AerisInputText } from '@aeris-ui/core/input-text';
import { AerisKbdModule } from '@aeris-ui/core/kbd';
import { AerisMenuModule, type AerisMenuItem } from '@aeris-ui/core/menu';
import { AerisToolbarModule } from '@aeris-ui/core/toolbar';
import {
  LucideAlignLeft,
  LucideArrowUpRight,
  LucideCheck,
  LucideDynamicIcon,
  LucideLayoutDashboard,
  LucideListFilter,
  LucideMousePointer,
  LucideRotateCcw,
  LucideSearch,
} from '@lucide/angular';
import { categories, roadmap, statuses, type RoadmapItem, type RoadmapLane } from './roadmap.data';

@Component({
  selector: 'app-roadmap-page',
  imports: [
    RouterLink,
    NgTemplateOutlet,
    LucideDynamicIcon,
    AerisBadgeModule,
    AerisButtonGroup,
    AerisCardModule,
    AerisDialogModule,
    AerisIconField,
    AerisInputText,
    AerisKbdModule,
    AerisMenuModule,
    AerisToolbarModule,
  ],
  templateUrl: './roadmap.page.html',
  styleUrls: ['./roadmap.page.scss', './roadmap-art.scss'],
  host: { '(document:keydown.alt./)': 'focusSearch($event)' },
})
export class RoadmapPage {
  protected readonly icons = {
    external: LucideArrowUpRight,
    history: LucideRotateCcw,
    board: LucideLayoutDashboard,
    list: LucideAlignLeft,
    filter: LucideListFilter,
    search: LucideSearch,
    check: LucideCheck,
    pointer: LucideMousePointer,
  };
  protected readonly boardRows = 1 + Math.max(...roadmap.map((lane) => lane.items.length));
  protected readonly categories = categories;
  protected readonly statuses = statuses;
  protected readonly featureRequest =
    'https://github.com/Aeris-UI/AerisUI/issues/new?template=feature-request.yml';
  protected readonly view = signal<AerisButtonGroupValue>('board');
  protected readonly query = signal('');
  protected readonly category = signal('');
  protected readonly selection = signal<{
    item: RoadmapItem;
    status: RoadmapLane['status'];
  } | null>(null);
  private readonly search = viewChild.required<ElementRef<HTMLInputElement>>('search');
  private readonly categoryNames = [
    ...new Set(roadmap.flatMap((lane) => lane.items.map((item) => item.category))),
  ].sort();
  protected readonly filters = computed<readonly AerisMenuItem<string>[]>(() =>
    ['', ...this.categoryNames].map((name) => {
      const label = name || 'All categories';
      return {
        label,
        data: name,
        ariaLabel: name === this.category() ? label + ', selected' : label,
        command: () => this.category.set(name),
      };
    }),
  );
  protected readonly lanes = computed(() => {
    const term = this.query().trim().toLowerCase();
    const category = this.category();
    return roadmap
      .map(({ status, items }) => ({
        status,
        items: items.filter((item) => {
          if (category && item.category !== category) return false;
          return (
            !term ||
            [statuses[status], item.title, item.category, item.summary].some((value) =>
              value.toLowerCase().includes(term),
            )
          );
        }),
      }))
      .filter((lane) => lane.items.length);
  });
  protected readonly total = computed(() =>
    this.lanes().reduce((count, lane) => count + lane.items.length, 0),
  );
  protected readonly feedback = computed(
    () =>
      this.featureRequest +
      '&title=' +
      encodeURIComponent('[Feature]: ' + this.selection()?.item.title),
  );

  protected clearFilters(): void {
    this.query.set('');
    this.category.set('');
    this.search().nativeElement.focus();
  }

  protected focusSearch(event: Event): void {
    if (
      event.defaultPrevented ||
      this.search().nativeElement.ownerDocument.querySelector('[aria-modal="true"]')
    ) {
      return;
    }
    event.preventDefault();
    this.search().nativeElement.focus();
  }
}
