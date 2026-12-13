import AxeBuilder from '@axe-core/playwright';
import { test } from '@playwright/test';

/** Use wcag() for conformance checks; unfiltered scans also run axe best practices. */
export class AccessibilityScan extends AxeBuilder {
  wcag(): this {
    return this.withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22a', 'wcag22aa']);
  }

  override async analyze() {
    const results = await super.analyze();
    if (results.incomplete.length) {
      const review = results.incomplete.map(({ id, helpUrl, nodes }) => ({
        id,
        helpUrl,
        nodes: nodes.map(({ target, failureSummary }) => ({ target, failureSummary })),
      }));
      await test.info().attach('axe-manual-review', {
        body: JSON.stringify({ url: results.url, review }, null, 2),
        contentType: 'application/json',
      });
    }
    return results;
  }
}
