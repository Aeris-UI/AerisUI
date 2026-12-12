import { Component, inject } from '@angular/core';
import { AerisI18nService, provideAerisI18n } from '@aeris-ui/core';
import { AerisButton } from '@aeris-ui/core/button';
import { AerisPaginator } from '@aeris-ui/core/paginator';

@Component({
  selector: 'app-language-example',
  imports: [AerisButton, AerisPaginator],
  providers: [AerisI18nService, provideAerisI18n({ locale: 'en' })],
  styles: ':host { display: grid; gap: 1rem; min-width: 0; justify-items: start; }',
  template: `
    <button aerisButton type="button" (click)="switchLanguage()">
      {{ i18n.locale() === 'en' ? 'Switch to German' : 'Switch to English' }}
    </button>
    <aeris-paginator
      [attr.lang]="i18n.locale()"
      [totalRecords]="80"
      [showCurrentPageReport]="true"
    />
  `,
})
export class LanguageExample {
  protected readonly i18n = inject(AerisI18nService);

  protected switchLanguage(): void {
    if (this.i18n.locale() === 'de') {
      this.i18n.reset();
      return;
    }
    this.i18n.setLanguage({
      locale: 'de',
      messages: {
        paginator: {
          ariaLabel: 'Seitennavigation',
          currentPageReportTemplate: 'Seite {currentPage} von {totalPages}',
          pageAriaLabel: 'Seite {page}',
          firstAriaLabel: 'Erste Seite',
          previousAriaLabel: 'Vorherige Seite',
          nextAriaLabel: 'Nächste Seite',
          lastAriaLabel: 'Letzte Seite',
        },
      },
    });
  }
}
