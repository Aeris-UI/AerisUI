import { Component, signal } from '@angular/core';
import { AerisPaginator } from '@aeris-ui/core/paginator';

@Component({
  selector: 'app-root',
  imports: [AerisPaginator],
  template: `
    <main>
      <h1>Pagination</h1>
      <div class="actions">
        @for (total of [0, 10, 20, 1500, 120000]; track total) {
          <button (click)="records.set(total)">{{ total }} records</button>
        }
        @for (options of sizes; track $index) {
          <button (click)="selectOptions(options)">Sizes {{ $index }}</button>
        }
      </div>
      <aeris-paginator
        [(first)]="first"
        [(rows)]="rows"
        [totalRecords]="records()"
        [rowsPerPageOptions]="options()"
        [rowsPerPageLabel]="
          translated ? 'Anzahl der angezeigten Datensätze pro Ergebnisseite' : 'Rows per page'
        "
        [rowsPerPageLabelVisibility]="always ? 'always' : 'auto'"
        [appendTo]="local ? 'self' : 'body'"
        [viewportMargin]="{ bottom: 64, left: 8, right: 8 }"
      />
      <button>After paginator</button>
    </main>
  `,
  styles: `
    .actions {
      display: flex;
      flex-wrap: wrap;
      margin-bottom: 1rem;
    }
    aeris-paginator {
      margin-inline: auto;
    }
  `,
})
export class PaginatorFixture {
  private readonly params = new URLSearchParams(location.search);
  protected readonly translated = this.params.has('translated');
  protected readonly always = this.params.has('always');
  protected readonly local = this.params.has('local');
  protected readonly sizes = [[5, 10, 25], [15, 30, 60], [10, 25, 50, 100, 1000], []] as const;
  protected readonly options = signal<readonly number[]>(this.sizes[0]);
  protected readonly first = signal(0);
  protected readonly rows = signal(10);
  protected readonly records = signal(1500);

  protected selectOptions(options: readonly number[]): void {
    this.options.set(options);
    this.rows.set(options[0] ?? 10);
    this.first.set(0);
  }
}
