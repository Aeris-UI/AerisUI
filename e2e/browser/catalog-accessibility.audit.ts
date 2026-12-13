import { expect, test } from './fixtures';
import { AccessibilityScan } from './accessibility-scan';
import { COMPONENT_CATALOG } from '../../projects/docs/src/app/data/component-catalog';

// Check the whole page: labels and portaled popups can refer outside a preview.
function checkReferences(): string[] {
  const problems: string[] = [];
  const ids = new Set<string>();
  for (const { id } of document.querySelectorAll('[id]')) {
    if (!id) continue;
    if (ids.has(id)) problems.push('Duplicate id: ' + id);
    ids.add(id);
  }

  for (const attribute of [
    'for',
    'aria-controls',
    'aria-owns',
    'aria-labelledby',
    'aria-describedby',
    'aria-activedescendant',
    'aria-errormessage',
  ]) {
    for (const element of document.querySelectorAll('[' + attribute + ']')) {
      if (!element.getClientRects().length || element.closest('[hidden], [inert]')) continue;
      const references = element.getAttribute(attribute) ?? '';
      for (const id of references.split(/\s+/)) {
        if (id && !ids.has(id)) problems.push(attribute + ' references missing id: ' + id);
      }
    }
  }
  return problems;
}

for (const { slug } of COMPONENT_CATALOG) {
  for (const scheme of ['light', 'dark'] as const) {
    const width = scheme === 'light' ? 320 : 1280;

    test(`${slug} previews in ${scheme} at ${width}px`, async ({ page }) => {
      await page.setViewportSize({ width, height: 840 });
      await page.emulateMedia({ colorScheme: scheme });
      await page.goto('/components/' + slug);
      await page.getByRole('tab', { name: 'Features', exact: true }).first().click();
      await expect(page.locator('html')).toHaveAttribute('data-aeris-theme', scheme);
      await expect(page.locator('.preview').first()).toBeVisible();
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(
        width + 1,
      );

      expect(await page.evaluate(checkReferences)).toEqual([]);
      // axe can report a label on an unnamed generic container as "incomplete".
      await expect(page.locator('.preview div[aria-label]:not([role])')).toHaveCount(0);

      const scan = await new AccessibilityScan({ page })
        .include('.preview, [preview], .docs-brand')
        .wcag()
        .analyze();
      for (const violation of scan.violations) {
        for (const node of violation.nodes) {
          const selector = node.target.join(' ');
          const target = page.locator(selector);
          const details = [violation.id, selector, node.failureSummary].join('\n');
          if (slug === 'organization-chart' && violation.id === 'label-content-name-mismatch') {
            // axe combines adjacent card strings and nested branches into one
            // label. Check the complete name of this branch independently.
            await expect(target, details).toHaveRole('treeitem');
            await expect(target, details).toHaveAttribute('aria-expanded', /^(true|false)$/);
            const card = target.locator(':scope > .aeris-organization-chart__node-shell');
            const title = await card
              .locator('.aeris-organization-chart__label, strong')
              .innerText();
            const type = await card
              .locator('.aeris-organization-chart__node > small')
              .allInnerTexts();
            expect(title.trim()).not.toBe('');
            await expect(target, details).toHaveAccessibleName([title.trim(), ...type].join(' '));
          } else if (
            slug === 'tree-table' &&
            violation.id === 'target-size' &&
            node.failureSummary?.includes('partially obscured')
          ) {
            // A scrollport can cut through a row. Confirm each flagged editable
            // cell can be reached and has a usable target once scrolled into view.
            await expect(target, details).toHaveAttribute('data-editable', 'true');
            await target.focus();
            await expect(target).toBeFocused();
            await target.scrollIntoViewIfNeeded();
            const visible = await new AccessibilityScan({ page })
              .include(selector)
              .withRules(['target-size'])
              .analyze();
            expect(visible.violations, details).toEqual([]);
            expect(
              visible.passes.some((rule) => rule.id === 'target-size'),
              details,
            ).toBe(true);
          } else {
            throw new Error(details);
          }
          await test
            .info()
            .attach('axe-context-review', { body: details, contentType: 'text/plain' });
        }
      }

      await page.getByRole('tab', { name: 'Accessibility', exact: true }).first().click();
      await expect(page.getByRole('tabpanel').filter({ visible: true }).first()).toContainText(
        /keyboard/i,
      );
    });
  }
}
