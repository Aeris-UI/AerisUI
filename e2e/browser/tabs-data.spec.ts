import { expect, test } from './fixtures';

test.beforeEach(async ({ page }) => {
  await page.goto('/');
});

test('overflowing tabs expose the last tab and defer content until activation', async ({
  page,
}) => {
  const fixture = page.locator('[data-fixture="tabs"]');
  await fixture.scrollIntoViewIfNeeded();
  await expect(fixture.getByRole('button', { name: 'Scroll tabs forward' })).toBeVisible();
  await expect(page.locator('[data-deferred-content]')).toHaveCount(0);

  const lastTab = fixture.getByRole('tab', { name: 'Deferred report' });
  await lastTab.click();
  await expect(lastTab).toHaveAttribute('aria-selected', 'true');
  await expect(page.locator('[data-deferred-content]')).toBeVisible();

  await fixture.getByRole('tab', { name: 'Overview' }).focus();
  await page.keyboard.press('ArrowRight');
  await expect(fixture.getByRole('tab', { name: 'Recent activity' })).toHaveAttribute(
    'aria-selected',
    'true',
  );
});

test('table columns resize and reorder with keyboard controls', async ({ page }) => {
  const table = page.getByRole('table', { name: 'Team members' });
  await table.scrollIntoViewIfNeeded();
  const nameHeader = table.getByRole('columnheader').filter({ hasText: 'Name' });
  const beforeWidth = (await nameHeader.boundingBox())?.width;
  const resizer = table.getByRole('separator', { name: 'Resize Name column' });
  await resizer.focus();
  await page.keyboard.press('ArrowRight');
  await expect.poll(async () => (await nameHeader.boundingBox())?.width).not.toBe(beforeWidth);

  const teamLabel = table.locator('th[data-field="team"] .aeris-table__header-label');
  await teamLabel.focus();
  await page.keyboard.press('Alt+ArrowLeft');
  await expect(table.getByRole('columnheader').nth(0)).toContainText('Team');

  const viewport = page.locator('[data-fixture="data"] .aeris-table__viewport');
  await expect(viewport).toHaveCSS('overflow', /auto|scroll/);
});

test('nested surfaces keep their own direction, padding and gridlines', async ({ page }) => {
  const fixture = page.locator('[data-fixture="nested-surfaces"]');
  const outer = fixture.getByRole('tablist', { name: 'Outer views' });
  const inner = fixture.getByRole('tablist', { name: 'Member views' });
  await expect(outer).toHaveCSS('flex-direction', 'column');
  await expect(inner).toHaveCSS('flex-direction', 'row');
  await expect(inner).toHaveCSS('border-right-width', '0px');
  await expect(inner.getByRole('tab').first()).toHaveCSS('flex-grow', '0');

  const headers = fixture.locator('.aeris-panel__header');
  await expect(headers.first()).toHaveCSS('padding-inline-start', '0px');
  await expect(headers.last()).not.toHaveCSS('padding-inline-start', '0px');
  const summary = fixture.getByRole('table', { name: 'Member summary' });
  const details = fixture.getByRole('table', { name: 'Member details' });
  await expect(summary.getByRole('columnheader').first()).toHaveCSS(
    'border-inline-end-width',
    '1px',
  );
  await expect(details.getByRole('columnheader').first()).toHaveCSS(
    'border-inline-end-width',
    '0px',
  );
  await expect(details.getByRole('cell').first()).toHaveCSS('border-inline-end-width', '0px');
});
