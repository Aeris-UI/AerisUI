import { expect, test } from './fixtures';

test.use({ baseURL: 'http://127.0.0.1:4301' });

for (const kind of ['table', 'tree-table']) {
  test(`${kind} pages and changes page size in a narrow container`, async ({ page }, testInfo) => {
    await page.setViewportSize({ width: 375, height: 812 });
    await page.goto('/components/' + kind);
    await page.getByRole('tab', { name: 'Features', exact: true }).click();
    const tree = kind === 'tree-table';
    const example = page.locator('#' + kind + '-pagination');
    const nav = example.locator('aeris-paginator nav');
    const rows = example.locator('tbody tr');
    const trigger = nav.getByRole('button', {
      name: tree ? 'Roots per page 2' : 'Members per page 5',
    });
    await expect(trigger).toBeVisible();
    await expect(rows).toHaveCount(tree ? 2 : 5);
    await expect
      .poll(() => nav.evaluate((element) => element.scrollWidth <= element.clientWidth))
      .toBe(true);
    await nav.getByRole('button', { name: 'Next page' }).click();
    await expect(nav.locator('[aria-current]')).toHaveText('2');
    await expect(nav.getByRole('button', { name: 'Previous page' })).toBeEnabled();
    await expect(nav.locator('[aria-live]')).toHaveText(tree ? 'Roots 3–3 of 3' : '6–10 of 24');
    await expect(rows.first()).toContainText(tree ? 'Archive' : '6');
    if (testInfo.project.use.hasTouch) await trigger.tap();
    else await trigger.press('ArrowDown');
    const option = page.getByRole('option', { name: tree ? '3' : '10', exact: true });
    if (testInfo.project.use.hasTouch) await option.tap();
    else {
      await page.keyboard.press('ArrowDown');
      await expect(option).toBeFocused();
      await page.keyboard.press('Enter');
    }
    await expect(nav.locator('[aria-current]')).toHaveText('1');
    await expect(rows).toHaveCount(tree ? 3 : 10);
    await expect(nav.locator('[aria-live]')).toHaveText(tree ? 'Roots 1–3 of 3' : '1–10 of 24');
    await expect(nav.locator('[aria-haspopup]')).toBeFocused();
  });
}

test('lazy TreeTable loads new roots without paginating the server response twice', async ({
  page,
}) => {
  await page.goto('/components/tree-table');
  await page.getByRole('tab', { name: 'Features', exact: true }).click();
  const example = page.locator('#tree-table-lazy');
  const rows = example.locator('tbody tr');
  const nav = example.locator('aeris-paginator nav');
  await expect(rows).toHaveCount(5);
  await nav.getByRole('button', { name: 'Next page' }).click();
  await expect(rows.first()).toContainText('Remote workspace 6');
  await expect(rows.last()).toContainText('Remote workspace 10');
  await nav.locator('[aria-haspopup]').click();
  await page.getByRole('option', { name: '20', exact: true }).click();
  await expect(rows).toHaveCount(20);
  await expect(rows.first()).toContainText('Remote workspace 1');
  await expect(nav.locator('[aria-live]')).toHaveText('1–20 of 100');
});
