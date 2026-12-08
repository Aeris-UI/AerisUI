import { expect, test } from './fixtures';

test.use({ baseURL: 'http://127.0.0.1:4301' });

test('custom text and selection fields have accessible names from visible labels', async ({
  page,
}) => {
  await page.goto('/components/multi-select');
  const skills = page.getByRole('combobox', { name: 'Project skills', exact: true });
  await expect(skills).toBeVisible();
  await skills.press('Enter');
  await expect(page.getByRole('listbox')).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(skills).toBeFocused();

  await page.goto('/components/editor');
  const editor = page.getByRole('textbox', { name: 'Product notes', exact: true });
  await expect(editor).toBeVisible();
  await editor.fill('New product notes');
  await expect(editor).toHaveAccessibleName('Product notes');
});

test('the basic FocusTrap demo wraps only when active and offers a keyboard exit', async ({
  page,
}) => {
  await page.goto('/components/focus-trap');
  const example = page.locator('#focus-trap-basic');
  const start = example.getByRole('button', { name: 'Start focus trap' });
  const name = example.getByRole('textbox', { name: 'Display name' });
  const exit = example.getByRole('button', { name: 'Exit focus trap' });
  const after = example.getByRole('button', { name: 'After trapped region' });

  await start.press('Enter');
  await expect(name).toBeFocused();
  await page.keyboard.press('Shift+Tab');
  await expect(exit).toBeFocused();
  await page.keyboard.press('Escape');
  await expect(start).toBeFocused();
  await exit.focus();
  await page.keyboard.press('Tab');
  await expect(after).toBeFocused();
});

test('an overflowing horizontal Timeline can be scrolled with the keyboard', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 800 });
  await page.goto('/components/timeline');
  const example = page.locator('#timeline-horizontal');
  const region = example.getByRole('region', { name: 'Horizontal release milestones' });
  await expect(region).toHaveAttribute('tabindex', '0');
  await region.focus();
  await expect(region).toBeFocused();
  await region.press('ArrowRight');
  await expect.poll(() => region.evaluate((element) => element.scrollLeft)).toBeGreaterThan(0);
  await expect(page.locator('#timeline-basic .aeris-timeline')).not.toHaveAttribute('tabindex');
});

test('MultiSelect chips have a full 24px remove target', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 800 });
  await page.goto('/components/multi-select');
  const remove = page.locator('#multi-select-chips').getByRole('button', { name: /^Remove / });
  const target = remove.first();
  await expect(target).toBeVisible();
  const count = await remove.count();
  const bounds = await target.boundingBox();
  expect(bounds?.width ?? 0).toBeGreaterThanOrEqual(24);
  expect(bounds?.height ?? 0).toBeGreaterThanOrEqual(24);
  await target.click();
  await expect(remove).toHaveCount(count - 1);
});

test('icon-only templated breadcrumbs expose text without adding interactive items', async ({
  page,
}) => {
  await page.goto('/components/breadcrumb');
  const nav = page.getByRole('navigation', { name: 'Product path with icons' });
  await expect(nav).toBeVisible();
  const snapshot = await nav.ariaSnapshot();
  expect(snapshot).toContain('Home');
  expect(snapshot).toContain('More sections');
  await expect(nav.getByRole('link').or(nav.getByRole('button'))).toHaveCount(0);
});

test('the required ColorPicker trigger preserves help text without unsupported ARIA', async ({
  page,
}) => {
  await page.goto('/components/color-picker');
  const example = page.locator('#color-picker-validation');
  const trigger = example.getByRole('button', { name: 'Required color' });
  await expect(trigger).toBeVisible();
  await expect(trigger).not.toHaveAttribute('aria-required');
  await expect(trigger).toHaveAccessibleDescription(/Required field\./);
  await expect(trigger).toHaveAttribute('aria-describedby', /^color-validation-message /);
  await expect(example.getByRole('textbox', { name: 'Color value' })).toHaveAttribute('required');
});
