import { AccessibilityScan } from './accessibility-scan';
import { expect, test } from './fixtures';

test('roadmap artwork spans the viewport on wide screens', async ({ page }) => {
  await page.setViewportSize({ width: 2560, height: 1080 });
  await page.goto('/roadmap');
  const artwork = page.locator('app-roadmap-page .terrain');
  await expect(artwork).toBeVisible();
  expect(
    await artwork.evaluate((element) => {
      const { left, right } = element.getBoundingClientRect();
      return [left, document.documentElement.clientWidth - right];
    }),
  ).toEqual([0, 0]);
});

test('roadmap board opens details and returns keyboard focus', async ({ page }) => {
  await page.goto('/');
  await page
    .getByRole('navigation', { name: 'Header navigation' })
    .getByRole('link', { name: 'Roadmap' })
    .click();
  const board = page.getByRole('region', { name: 'Roadmap items' });
  await expect(board.getByRole('heading', { level: 2 })).toHaveCount(4);
  const item = board.getByRole('button', { name: 'Aeris Blocks' });
  await item.focus();
  await item.press('Enter');
  const dialog = page.getByRole('dialog', { name: 'Aeris Blocks' });
  await expect(dialog.getByRole('link', { name: 'Share feedback' })).toHaveAttribute(
    'href',
    /Aeris%20Blocks/,
  );
  await page.keyboard.press('Escape');
  await expect(dialog).toBeHidden();
  await expect(item).toBeFocused();
  const scan = await new AccessibilityScan({ page }).include('app-roadmap-page').wcag().analyze();
  expect(scan.violations).toEqual([]);
});

test('roadmap combines category and text filters across views', async ({ page }) => {
  await page.goto('/roadmap');
  await page.getByRole('button', { name: 'Filter roadmap' }).click();
  await page.getByRole('menuitem', { name: 'Developer tools' }).click();
  const items = page.getByRole('article');
  await expect(items).toHaveCount(3);
  await page.getByRole('radio', { name: 'List view' }).click();
  await expect(page.getByRole('radio', { name: 'List view' })).toBeChecked();
  await page.keyboard.press('Alt+/');
  const search = page.getByRole('searchbox', { name: 'Search roadmap' });
  await expect(search).toBeFocused();
  await search.fill('MCP');
  await expect(items).toHaveCount(1);
  await expect(items).toContainText('Local MCP server');
  await search.fill('templates');
  await expect(page.getByRole('heading', { name: 'No matching items' })).toBeVisible();
  await page.getByRole('button', { name: 'Clear filters' }).click();
  await expect(search).toBeFocused();
  await expect(search).toHaveValue('');
  await expect(page.getByRole('heading', { name: 'App templates' })).toBeVisible();
});

test('roadmap fits narrow phones and links shipped work to its guide', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 700 });
  await page.goto('/guides/installation');
  await page.getByRole('button', { name: 'Open documentation navigation' }).click();
  await page.getByRole('link', { name: 'Roadmap', exact: true }).click();
  const setup = page.getByRole('button', { name: 'Guided setup' });
  await expect(setup).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320);
  await setup.click();
  await page.getByRole('dialog').getByRole('link', { name: 'Read the docs' }).click();
  await expect(page).toHaveURL(/\/guides\/installation$/);
});
