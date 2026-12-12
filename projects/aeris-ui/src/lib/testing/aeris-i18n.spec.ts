import { LOCALE_ID, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { AerisI18nService, provideAerisI18n, type AerisLanguage } from '@aeris-ui/core';
import { AerisChip } from '../../../chip/aeris-chip';
import { AerisConfirmDialogService } from '../../../confirm-dialog/aeris-confirm-dialog';
import { AerisFilterService } from '../../../filter-service/aeris-filter-service';
import { AerisProgressBar } from '../../../progress-bar/aeris-progress-bar';
import { AerisSlider } from '../../../slider/aeris-slider';
import { AerisSelectComponent } from '../../../select/aeris-select';
import { AerisMultiSelectComponent } from '../../../multi-select/aeris-multi-select';
import { AerisTable } from '../../../table/aeris-table';
import { AerisFileUpload } from '../../../file-upload/aeris-file-upload';
import { AerisDatePicker } from '../../../date-picker/aeris-date-picker';
import { ɵAerisDatePickerInput } from '../../../date-picker/aeris-date-picker-input';
import { AerisInputNumber } from '../../../input-number/aeris-input-number';
import { AerisPasswordComponent } from '../../../password/aeris-password';

describe('Aeris internationalization', () => {
  it('keeps fractional and unfinished number drafts when the locale changes during editing', () => {
    const fixture = TestBed.createComponent(AerisInputNumber);
    const service = TestBed.inject(AerisI18nService);
    const input: HTMLInputElement = fixture.nativeElement.querySelector('input');
    service.setLanguage({ locale: 'en-US' });
    fixture.detectChanges();
    input.focus();
    input.value = '12.';
    input.dispatchEvent(new Event('input'));
    service.setLanguage({ locale: 'de-DE' });
    fixture.detectChanges();
    expect(input.value).toBe('12,');
    input.value += '50';
    input.dispatchEvent(new Event('input'));
    service.setLanguage({ locale: 'en-US' });
    fixture.detectChanges();
    expect(input.value).toBe('12.50');
    input.value += '1';
    input.dispatchEvent(new Event('input'));
    input.blur();
    expect(fixture.componentInstance.value()).toBe(12.501);
  });

  it('uses the same calendar as the model even if a locale defaults to another calendar', async () => {
    const fixture = TestBed.createComponent(AerisDatePicker);
    const date = new Date(2026, 5, 11);
    const service = TestBed.inject(AerisI18nService);
    service.setLanguage({ locale: 'th-TH' });
    fixture.componentInstance.writeValue(date);
    await fixture.whenStable();
    const host: HTMLElement = fixture.nativeElement;
    const trigger = host.querySelector('.aeris-date-picker__value');
    expect(trigger?.textContent).toContain('2026');
    fixture.componentInstance.openPanel();
    await fixture.whenStable();
    service.setLanguage({ locale: 'fa-IR' });
    await fixture.whenStable();
    const expected = new Intl.DateTimeFormat('fa-IR', { calendar: 'gregory', dateStyle: 'full' });
    expect(
      host.querySelector('.aeris-date-picker__day[data-selected]')?.getAttribute('aria-label'),
    ).toBe(expected.format(date));
    expect(fixture.componentInstance.value()).toEqual(date);
  });

  it('applies locale-aware case folding before stripping accents and shares the locale with custom filters', () => {
    const service = TestBed.inject(AerisI18nService);
    const filters = TestBed.inject(AerisFilterService);
    service.setLanguage({ locale: 'tr-TR' });
    expect(filters.matches('İstanbul', 'istanbul')).toBe(true);
    expect(filters.matches('Istanbul', 'istanbul')).toBe(false);
    expect(filters.matches('Istanbul', 'istanbul', 'equals', 'en-US')).toBe(true);
    filters.register('region', (_value, language, context) => context.locale === language);
    expect(filters.filter([1], { mode: 'region', query: 'tr-TR' })).toEqual([1]);
    service.setLanguage({ locale: 'de-DE' });
    expect(filters.matches(1, 'de-DE', 'region')).toBe(true);
    expect(filters.matches(1, 'fr-FR', 'region', 'fr-FR')).toBe(true);
  });

  it('keeps precise localized slider values and separates percentage labels from CSS numbers', () => {
    const slider = TestBed.createComponent(AerisSlider);
    const progress = TestBed.createComponent(AerisProgressBar);
    slider.componentRef.setInput('step', 0.0001);
    slider.componentRef.setInput('value', 1.2345);
    progress.componentRef.setInput('value', 42);
    const service = TestBed.inject(AerisI18nService);
    service.setLanguage({ locale: 'de-DE' });
    slider.detectChanges();
    progress.detectChanges();
    const range = slider.nativeElement.querySelector('[aria-valuetext]');
    expect(range.getAttribute('aria-valuetext')).toBe('1,2345');
    expect(range.getAttribute('aria-valuenow')).toBe('1.2345');
    const text = new Intl.NumberFormat('de-DE', { style: 'percent' }).format(0.42);
    expect(progress.nativeElement.getAttribute('aria-valuetext')).toBe(text);
    expect(progress.nativeElement.textContent).toContain(text);
    expect(progress.nativeElement.style.getPropertyValue('--aeris-progress-bar-value')).toBe('42%');
    slider.componentRef.setInput('valueText', () => 'Custom');
    slider.detectChanges();
    expect(range.getAttribute('aria-valuetext')).toBe('Custom');
  });

  it('uses a shared removal action with names and supports reordering or replacing the entire phrase', () => {
    const chip = TestBed.createComponent(AerisChip);
    const select = TestBed.createComponent(AerisMultiSelectComponent);
    chip.componentRef.setInput('removable', true);
    chip.componentRef.setInput('label', 'Paris');
    select.componentRef.setInput('display', 'chips');
    select.componentRef.setInput('options', [{ label: 'Paris', value: 'paris' }]);
    select.componentRef.setInput('value', ['paris']);
    const service = TestBed.inject(AerisI18nService);
    service.setLanguage({ messages: { common: { remove: 'Ukloni' } } });
    chip.detectChanges();
    select.detectChanges();
    expect(chip.nativeElement.querySelector('[aria-label="Ukloni Paris"]')).not.toBeNull();
    expect(select.nativeElement.querySelector('[aria-label="Ukloni Paris"]')).not.toBeNull();
    service.setLanguage({
      messages: { common: { remove: 'Entfernen' }, chip: { removeItem: '{name}: {action}' } },
    });
    chip.detectChanges();
    expect(chip.nativeElement.querySelector('[aria-label="Paris: Entfernen"]')).not.toBeNull();
    chip.componentRef.setInput('removeAriaLabel', 'Custom');
    chip.detectChanges();
    expect(chip.nativeElement.querySelector('[aria-label="Custom"]')).not.toBeNull();
  });

  it('updates native validity text for the editable DatePicker without changing form state', () => {
    const fixture = TestBed.createComponent(ɵAerisDatePickerInput);
    fixture.componentRef.setInput('required', true);
    fixture.detectChanges();
    const segment: HTMLInputElement = fixture.nativeElement.querySelector('input');
    expect(segment.validationMessage).toBe('Date required.');
    TestBed.inject(AerisI18nService).setLanguage({
      messages: { datePickerInput: { required: 'Datum je obavezan.' } },
    });
    fixture.detectChanges();
    expect(segment.validationMessage).toBe('Datum je obavezan.');
    expect(fixture.componentInstance.validationError()).toBe('required');
    expect(segment.hasAttribute('aria-invalid')).toBe(false);
  });

  it('refreshes an existing upload failure without translating the file name or a custom error', () => {
    const fixture = TestBed.createComponent(AerisFileUpload);
    const control = fixture.componentInstance;
    const file = new File(['example'], 'invoice.txt');
    control.files.set([file]);
    fixture.detectChanges();
    control.markError([file]);
    fixture.detectChanges();
    expect(fixture.nativeElement.textContent).toContain('Upload failed.');
    const service = TestBed.inject(AerisI18nService);
    service.setLanguage({
      messages: { fileUpload: { failed: 'Greška', removeAriaLabel: 'Ukloni' } },
    });
    fixture.detectChanges();
    expect(fixture.nativeElement.textContent).toContain('Greška');
    expect(fixture.nativeElement.textContent).toContain(file.name);
    expect(fixture.nativeElement.querySelector('[aria-label="Ukloni invoice.txt"]')).not.toBeNull();
    control.markError([file], 'Offline');
    service.reset();
    fixture.detectChanges();
    expect(fixture.nativeElement.textContent).toContain('Offline');
  });

  it('updates an open confirmation and retains its caller-supplied label', async () => {
    const service = TestBed.inject(AerisI18nService);
    const ref = TestBed.inject(AerisConfirmDialogService).confirm({
      message: 'Continue?',
      acceptLabel: 'Proceed',
    });
    try {
      TestBed.tick();
      const reject = document.querySelector('.aeris-confirm-dialog__reject');
      expect(reject?.textContent?.trim()).toBe('Cancel');
      service.setLanguage({ messages: { common: { cancel: 'Otkaži', confirm: 'Potvrdi' } } });
      TestBed.tick();
      expect(reject?.textContent?.trim()).toBe('Otkaži');
      expect(reject?.getAttribute('aria-label')).toBe('Otkaži');
      expect(document.querySelector('.aeris-confirm-dialog__accept')?.textContent?.trim()).toBe(
        'Proceed',
      );
    } finally {
      ref.close();
      await Promise.resolve();
    }
  });
  it('updates locale-aware form controls without replacing explicit locales or validation rules', () => {
    const date = TestBed.createComponent(AerisDatePicker);
    const number = TestBed.createComponent(AerisInputNumber);
    const password = TestBed.createComponent(AerisPasswordComponent);
    const service = TestBed.inject(AerisI18nService);
    number.componentRef.setInput('locale', 'fr-FR');
    service.setLanguage({
      locale: 'de-DE',
      messages: {
        datePicker: { todayLabel: 'Heute' },
        password: { weak: 'Schwach', minLength: ({ count }) => 'Minimum: ' + count },
      },
    });
    expect(date.componentInstance.locale()).toBe('de-DE');
    expect(date.componentInstance.todayLabel()).toBe('Heute');
    expect(number.componentInstance.locale()).toBe('fr-FR');
    const strength = password.componentInstance.strengthEvaluator()('a', 8);
    expect(strength.label).toBe('Schwach');
    expect(strength.requirements[0]).toEqual({ label: 'Minimum: 8', met: false });
    service.reset();
    expect(date.componentInstance.todayLabel()).toBe('Today');
  });
  it('resolves component, common and English defaults reactively and preserves explicit empty strings', () => {
    const source = signal<AerisLanguage>({
      messages: { common: { search: 'Find' }, select: { filterPlaceholder: 'Find countries' } },
    });
    TestBed.configureTestingModule({
      providers: [{ provide: LOCALE_ID, useValue: 'de-DE' }, provideAerisI18n(source)],
    });
    const fixture = TestBed.createComponent(AerisSelectComponent);
    fixture.componentRef.setInput('options', []);
    const select = fixture.componentInstance;
    const service = TestBed.inject(AerisI18nService);
    expect(service.locale()).toBe('de-DE');
    expect(select.filterPlaceholder()).toBe('Find countries');
    expect(select.filterAriaLabel()).toBe('Find');
    source.set({ locale: 'sr-Latn', messages: { select: { placeholder: 'Izaberi' } } });
    fixture.detectChanges();
    expect(select.filterAriaLabel()).toBe('Search options');
    expect(fixture.nativeElement.textContent).toContain('Izaberi');
    fixture.componentRef.setInput('placeholder', '');
    service.setLanguage({ locale: 'fr', messages: { select: { placeholder: 'Choisir' } } });
    expect(select.placeholder()).toBe('');
    expect(service.locale()).toBe('fr');
    service.reset();
    expect(service.locale()).toBe('sr-Latn');
  });

  it('supports typed count formatters, named templates and legacy positional overrides', () => {
    const fixture = TestBed.createComponent(AerisMultiSelectComponent);
    const service = TestBed.inject(AerisI18nService);
    fixture.componentRef.setInput(
      'options',
      ['a', 'b'].map((value) => ({ label: value, value })),
    );
    fixture.componentRef.setInput('maxSelectedLabels', 1);
    fixture.componentInstance.value.set(['a', 'b']);
    service.setLanguage({
      messages: {
        multiSelect: { selectedItemsLabel: ({ count }) => (count === 2 ? 'Pair' : 'Other') },
      },
    });
    fixture.detectChanges();
    expect(fixture.nativeElement.textContent).toContain('Pair');
    service.setLanguage({ messages: { multiSelect: { selectedItemsLabel: 'Count: {count}' } } });
    fixture.detectChanges();
    expect(fixture.nativeElement.textContent).toContain('Count: 2');
    fixture.componentRef.setInput('selectedItemsLabel', 'Selected: {0}');
    fixture.detectChanges();
    expect(fixture.nativeElement.textContent).toContain('Selected: 2');
  });

  it('allows embedded paginators to inherit translations except where explicitly overridden', () => {
    const fixture = TestBed.createComponent(AerisTable);
    fixture.componentRef.setInput('columns', [{ field: 'id', header: 'ID' }]);
    fixture.componentRef.setInput('data', [{ id: 1 }]);
    fixture.componentRef.setInput('paginator', true);
    fixture.componentRef.setInput('paginatorOptions', { nextAriaLabel: 'Forward' });
    fixture.detectChanges();
    TestBed.inject(AerisI18nService).setLanguage({
      messages: {
        paginator: {
          nextAriaLabel: 'Next',
          previousAriaLabel: 'Back',
          currentPageReportTemplate: 'Page {currentPage}/{totalPages}',
        },
      },
    });
    fixture.detectChanges();
    const host: HTMLElement = fixture.nativeElement;
    expect(host.querySelector('[aria-label="Forward"]')).not.toBeNull();
    expect(host.querySelector('[aria-label="Back"]')).not.toBeNull();
    expect(host.textContent).toContain('Page 1/1');
  });
});
