import { TestBed } from '@angular/core/testing';
import { AerisTable } from '../../../table/aeris-table';
import { AerisTreeTable } from '../../../tree-table/aeris-tree-table';

const records = Array.from({ length: 7 }, (_, index) => ({
  id: String(index + 1),
  name: 'Record ' + (index + 1),
}));
const roots = records.map((data) => ({ key: data.id, data, leaf: true }));

describe('Built-in table pagination', () => {
  for (const tree of [false, true]) {
    const component = tree ? 'TreeTable' : 'Table';

    function setup() {
      const fixture = tree
        ? TestBed.createComponent(AerisTreeTable)
        : TestBed.createComponent(AerisTable);
      fixture.componentRef.setInput(tree ? 'value' : 'data', tree ? roots : records);
      fixture.componentRef.setInput('columns', [{ field: 'name', header: 'Name' }]);
      fixture.componentRef.setInput('paginator', true);
      fixture.componentRef.setInput('globalFilter', true);
      fixture.componentRef.setInput('rowsPerPageOptions', [2, 4]);
      fixture.componentRef.setInput('rows', 2);
      const host: HTMLElement = fixture.nativeElement;
      const report = () =>
        host.querySelector('[aria-live="polite"].aeris-paginator__summary')?.textContent?.trim();
      const rows = () =>
        Array.from(host.querySelectorAll('tbody tr'), (row) => row.textContent?.trim());
      return { fixture, host, report, rows };
    }

    it(
      component +
        ' keeps the last local page, report and current link together when records shrink',
      () => {
        const { fixture, host, report, rows } = setup();
        const table = fixture.componentInstance;
        table.first.set(6);
        fixture.detectChanges();
        expect(rows()).toEqual(['Record 7']);
        fixture.componentRef.setInput(
          tree ? 'value' : 'data',
          (tree ? roots : records).slice(0, 3),
        );
        fixture.detectChanges();
        expect(report()).toBe('3–3 of 3');
        expect(rows()).toEqual(['Record 3']);
        expect(host.querySelector('[aria-current]')?.textContent?.trim()).toBe('2');

        const filter = tree ? 'globalFilterValue' : 'filterValue';
        fixture.componentRef.setInput(filter, 'Record 2');
        fixture.detectChanges();
        expect(report()).toBe('1–1 of 1');
        expect(rows()).toEqual(['Record 2']);
        fixture.componentRef.setInput(filter, 'No matches');
        fixture.detectChanges();
        expect(report()).toBe('0–0 of 0');
        expect(host.querySelectorAll('nav button:not(:disabled)[data-page]')).toHaveLength(1);
        expect(host.querySelectorAll('nav button:disabled')).toHaveLength(4);
      },
    );

    it(component + ' forwards presentation options and emits one page event per action', () => {
      const { fixture, host, report, rows } = setup();
      const table = fixture.componentInstance;
      const events: unknown[] = [];
      table.pageChanged.subscribe((event) => events.push(event));
      fixture.componentRef.setInput('paginatorOptions', {
        showFirstLastButtons: false,
        currentPageReportTemplate: '{currentPage}/{totalPages}',
        nextAriaLabel: 'Weiter',
        pageAriaLabel: 'Seite {page}',
        rowsPerPageLabel: 'Zeilen',
        rowsPerPageLabelVisibility: 'never',
      });
      fixture.detectChanges();
      expect(host.querySelector('[aria-label="First page"]')).toBeNull();
      expect(host.querySelector('.aeris-paginator__label--hidden')?.textContent).toContain(
        'Zeilen',
      );
      host.querySelector<HTMLButtonElement>('[aria-label="Weiter"]')?.click();
      fixture.detectChanges();
      expect(report()).toBe('2/4');
      expect(host.querySelector('[aria-current]')?.getAttribute('aria-label')).toBe('Seite 2');
      expect(rows()).toEqual(['Record 3', 'Record 4']);
      expect(table.first()).toBe(2);

      host.querySelector<HTMLButtonElement>('[aria-haspopup="listbox"]')?.click();
      fixture.detectChanges();
      host.querySelectorAll<HTMLButtonElement>('[role="option"]')[1].click();
      fixture.detectChanges();
      expect(table.first()).toBe(0);
      expect(table.rows()).toBe(4);
      expect(rows()).toHaveLength(4);
      expect(report()).toBe('1/2');
      expect(events).toEqual([
        { first: 2, rows: 2, page: 1, pageCount: 4 },
        { first: 0, rows: 4, page: 0, pageCount: 2 },
      ]);
    });
  }

  it('leaves lazy TreeTable pages intact and requests the correct remote offset', () => {
    const fixture = TestBed.createComponent(AerisTreeTable);
    const host: HTMLElement = fixture.nativeElement;
    fixture.componentRef.setInput('columns', [{ field: 'name', header: 'Name' }]);
    fixture.componentRef.setInput('paginator', true);
    fixture.componentRef.setInput('lazy', true);
    fixture.componentRef.setInput('totalRecords', 100);
    fixture.componentRef.setInput('first', 40);
    fixture.componentRef.setInput('rows', 2);
    fixture.componentRef.setInput('value', roots.slice(0, 2));
    const offsets: number[] = [];
    fixture.componentInstance.lazyLoad.subscribe((event) => offsets.push(event.first));
    fixture.detectChanges();
    expect(host.querySelectorAll('tbody tr')).toHaveLength(2);
    expect(host.querySelector('.aeris-paginator__report')?.textContent).toBe('41–42 of 100');
    host.querySelector<HTMLButtonElement>('[aria-label="Next page"]')?.click();
    fixture.detectChanges();
    expect(offsets).toEqual([42]);
  });
});
