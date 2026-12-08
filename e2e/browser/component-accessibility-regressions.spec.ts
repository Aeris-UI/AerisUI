import { expect, test } from './fixtures';

test.use({ baseURL: 'http://127.0.0.1:4301' });

test('custom text and selection fields have accessible names from visible labels', async ({ page }) => {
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
