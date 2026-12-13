import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';

import { AerisPaginator, type AerisPaginatorPageEvent } from '../../../paginator/aeris-paginator';

@Component({
  imports: [AerisPaginator],
  template: `
    <aeris-paginator
      ariaLabel="Members pages"
      [(first)]="first"
      [(rows)]="rows"
      [totalRecords]="42"
      [rowsPerPageOptions]="[5, 10, 20]"
      (page)="lastPage.set($event)"
    />
  `,
})
class PaginatorTestHost {
  readonly first = signal(0);
  readonly rows = signal(10);
  readonly lastPage = signal<AerisPaginatorPageEvent | null>(null);
}

describe('AerisPaginator', () => {
  it('localizes visible and accessible text and handles a shrinking record set', async () => {
    const fixture = TestBed.createComponent(AerisPaginator);
    const nav = fixture.nativeElement as HTMLElement;
    const report = () => nav.querySelector('.aeris-paginator__report')?.textContent?.trim();
    const current = () => nav.querySelector('[aria-current="page"]')?.getAttribute('aria-label');
    fixture.componentRef.setInput('totalRecords', 10000);
    fixture.componentRef.setInput('first', 5000);
    fixture.componentRef.setInput(
      'currentPageReportTemplate',
      '{first}–{last} von {totalRecords} · {currentPage}/{totalPages}',
    );
    fixture.componentRef.setInput('pageAriaLabel', 'Seite {page}');
    fixture.componentRef.setInput('firstAriaLabel', 'Erste Seite');
    fixture.componentRef.setInput('previousAriaLabel', 'Zurück');
    fixture.componentRef.setInput('nextAriaLabel', 'Weiter');
    fixture.componentRef.setInput('lastAriaLabel', 'Letzte Seite');
    await fixture.whenStable();
    expect(report()).toBe('5001–5010 von 10000 · 501/1000');
    expect(current()).toBe('Seite 501');
    expect(
      Array.from(nav.querySelectorAll('button:not([data-page])'), (button) =>
        button.getAttribute('aria-label'),
      ),
    ).toEqual(['Erste Seite', 'Zurück', 'Weiter', 'Letzte Seite']);

    fixture.componentRef.setInput('totalRecords', 13);
    await fixture.whenStable();
    expect(report()).toBe('11–13 von 13 · 2/2');
    expect(current()).toBe('Seite 2');
    fixture.componentRef.setInput('totalRecords', 0);
    await fixture.whenStable();
    expect(report()).toBe('0–0 von 0 · 1/1');
    expect(current()).toBe('Seite 1');
    expect(nav.querySelectorAll('button:disabled')).toHaveLength(4);
  });

  it('allows a fixed page window without a report, outside arrows or visible rows label', async () => {
    const fixture = TestBed.createComponent(AerisPaginator);
    const root = fixture.nativeElement as HTMLElement;
    for (const option of ['showFirstLastButtons', 'showCurrentPageReport', 'responsive']) {
      fixture.componentRef.setInput(option, false);
    }
    fixture.componentRef.setInput('rowsPerPageLabelVisibility', 'never');
    fixture.componentRef.setInput('rowsPerPageOptions', [10, 1000]);
    fixture.componentRef.setInput('pageLinkSize', 4);
    fixture.componentRef.setInput('totalRecords', 200);
    await fixture.whenStable();
    expect(root.querySelectorAll('[data-page]')).toHaveLength(4);
    expect(root.querySelectorAll('.aeris-paginator__page-icon')).toHaveLength(2);
    expect(root.querySelector('.aeris-paginator__report')).toBeNull();
    expect(root.querySelector('.aeris-paginator__label--hidden')?.textContent).toContain(
      'Rows per page',
    );
    expect(
      root.querySelector('.aeris-paginator__rows-trigger span')?.getAttribute('style'),
    ).toContain('4ch');
  });

  it('moves through row options with the keyboard and restores focus on Escape', async () => {
    const fixture = TestBed.createComponent(PaginatorTestHost);
    const root = fixture.nativeElement as HTMLElement;
    await fixture.whenStable();
    const trigger = root.querySelector<HTMLButtonElement>('.aeris-paginator__rows-trigger');
    const press = (key: string) =>
      document.activeElement?.dispatchEvent(
        new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true }),
      );
    trigger?.focus();
    press('ArrowDown');
    await fixture.whenStable();
    expect(document.activeElement?.getAttribute('aria-selected')).toBe('true');
    press('End');
    expect(document.activeElement?.textContent?.trim()).toBe('20');
    press('ArrowUp');
    expect(document.activeElement?.textContent?.trim()).toBe('10');
    press('Home');
    expect(document.activeElement?.textContent?.trim()).toBe('5');
    press('Escape');
    await fixture.whenStable();
    expect(document.activeElement).toBe(trigger);
    expect(root.querySelector('[role=listbox]')).toBeNull();
    expect(fixture.componentInstance.lastPage()).toBeNull();
  });

  it('renders first, previous, page links, next, last, and rows menu', async () => {
    const fixture = TestBed.createComponent(PaginatorTestHost);
    await fixture.whenStable();

    const nav = fixture.nativeElement.querySelector('nav') as HTMLElement;
    const buttons = Array.from(
      fixture.nativeElement.querySelectorAll('.aeris-paginator__pages button'),
    ) as HTMLButtonElement[];
    const rowsTrigger = fixture.nativeElement.querySelector(
      '.aeris-paginator__rows-trigger',
    ) as HTMLButtonElement;

    expect(nav.getAttribute('aria-label')).toBe('Members pages');
    expect(buttons.map((button) => button.getAttribute('aria-label'))).toEqual([
      'First page',
      'Previous page',
      'Page 1',
      'Page 2',
      'Page 3',
      'Page 4',
      'Page 5',
      'Next page',
      'Last page',
    ]);
    expect(fixture.nativeElement.querySelectorAll('.aeris-paginator__page-icon').length).toBe(4);
    expect(rowsTrigger.textContent).toContain('10');
    expect(buttons[2]?.getAttribute('aria-current')).toBe('page');
  });

  it('changes pages and rows per page', async () => {
    const fixture = TestBed.createComponent(PaginatorTestHost);
    await fixture.whenStable();

    const buttons = Array.from(
      fixture.nativeElement.querySelectorAll('.aeris-paginator__pages button'),
    ) as HTMLButtonElement[];
    buttons[3]?.click();
    fixture.detectChanges();

    expect(fixture.componentInstance.first()).toBe(10);
    expect(fixture.componentInstance.lastPage()?.page).toBe(1);

    const rowsTrigger = fixture.nativeElement.querySelector(
      '.aeris-paginator__rows-trigger',
    ) as HTMLButtonElement;
    expect(rowsTrigger.getAttribute('aria-controls')).toBeNull();
    rowsTrigger.click();
    fixture.detectChanges();
    const listbox = fixture.nativeElement.querySelector('[role="listbox"]') as HTMLElement;
    expect(rowsTrigger.getAttribute('aria-controls')).toBe(listbox.id);
    const options = fixture.nativeElement.querySelectorAll(
      '[role="option"]',
    ) as NodeListOf<HTMLButtonElement>;
    options.item(2).click();
    fixture.detectChanges();

    expect(fixture.componentInstance.rows()).toBe(20);
    expect(fixture.componentInstance.first()).toBe(0);
    expect(rowsTrigger.getAttribute('aria-controls')).toBeNull();
  });

  it('anchors the rows menu to its trigger and toggles it closed', async () => {
    const fixture = TestBed.createComponent(PaginatorTestHost);
    await fixture.whenStable();

    const rowsTrigger = fixture.nativeElement.querySelector(
      '.aeris-paginator__rows-trigger',
    ) as HTMLButtonElement;
    vi.spyOn(rowsTrigger, 'getBoundingClientRect').mockReturnValue({
      x: 700,
      y: 100,
      top: 100,
      right: 780,
      bottom: 132,
      left: 700,
      width: 80,
      height: 32,
      toJSON: () => ({}),
    });

    rowsTrigger.click();
    fixture.detectChanges();
    await fixture.whenStable();

    const panel = fixture.nativeElement.querySelector(
      '.aeris-paginator__rows-panel',
    ) as HTMLElement;
    expect(panel).not.toBeNull();
    expect(Number.parseFloat(panel.style.left)).toBeGreaterThan(600);

    rowsTrigger.dispatchEvent(new Event('pointerdown', { bubbles: true }));
    rowsTrigger.click();
    fixture.detectChanges();

    expect(fixture.nativeElement.querySelector('.aeris-paginator__rows-panel')).toBeNull();
    expect(rowsTrigger.getAttribute('aria-expanded')).toBe('false');
  });
});
