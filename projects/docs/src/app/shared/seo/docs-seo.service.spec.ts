import { DOCUMENT } from '@angular/common';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';

import { DocsSeoService, resolveDocsSeo } from './docs-seo.service';

describe('docs SEO metadata', () => {
  it('keeps isolated responsive previews out of search indexes', () => {
    expect(resolveDocsSeo('/components/sidebar?preview=responsive-sidebar')).toMatchObject({
      noIndex: true,
      path: '/components/sidebar',
    });
    expect(resolveDocsSeo('/components/sidebar').noIndex).toBeUndefined();
  });
  it('describes the landing page as an indexable Angular library page', () => {
    const seo = resolveDocsSeo('/');

    expect(seo.title).toContain('Angular 22 Component Library');
    expect(seo.description).toContain('open-source Angular 22 component library');
    expect(seo.noIndex).toBeUndefined();
  });

  it('uses the component catalog for component metadata', () => {
    const seo = resolveDocsSeo('/components/button?theme=dark#api');

    expect(seo).toMatchObject({
      title: 'Button Angular Component - Aeris UI',
      path: '/components/button',
      kind: 'article',
    });
    expect(seo.description).toContain('Trigger actions');
  });

  it('uses the guide catalog for guide metadata', () => {
    const seo = resolveDocsSeo('/guides/accessibility/');

    expect(seo).toMatchObject({
      title: 'Accessibility Guide - Aeris UI',
      path: '/guides/accessibility',
      kind: 'article',
    });
  });

  it('exposes indexable metadata for the roadmap', () => {
    const seo = resolveDocsSeo('/roadmap');
    expect(seo).toMatchObject({ title: 'Roadmap - Aeris UI', path: '/roadmap', kind: 'page' });
    expect(seo.noIndex).toBeUndefined();
  });

  it('exposes indexable metadata for the support page', () => {
    const seo = resolveDocsSeo('/support');

    expect(seo).toMatchObject({
      title: 'Support Aeris UI',
      path: '/support',
      kind: 'page',
    });
    expect(seo.noIndex).toBeUndefined();
  });

  it('prevents unknown component and application routes from being indexed', () => {
    expect(resolveDocsSeo('/components/unknown').noIndex).toBe(true);
    expect(resolveDocsSeo('/unknown').noIndex).toBe(true);
  });

  it('injects one route-specific canonical and updates colon-delimited Twitter metadata', () => {
    TestBed.configureTestingModule({ providers: [provideRouter([])] });
    TestBed.inject(DocsSeoService).initialize();

    const document = TestBed.inject(DOCUMENT);
    const card = document.querySelector(`meta[name='twitter:card']`);
    const canonicals = document.querySelectorAll<HTMLLinkElement>('link[rel=canonical]');

    expect(card?.getAttribute('content')).toBe('summary');
    expect(canonicals).toHaveLength(1);
    expect(canonicals[0]?.href).toBe('https://aeris-ui.dev/');
  });
});
