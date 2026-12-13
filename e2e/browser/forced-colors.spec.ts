import { expect, test } from './fixtures';

test('forced colors preserve selection, masked icons and focus in standard contrast', async ({
  page, browserName,
}) => {
  test.skip(browserName !== 'chromium', 'Windows forced-colors emulation runs in Chromium.');
  await page.emulateMedia({ forcedColors: 'active' });
  await page.goto('/');
  await page.locator('html').evaluate(el => el.dataset.aerisControlContrast = 'standard');
  const forms = page.locator('[data-fixture="forms"]');
  const checkbox = forms.getByRole('checkbox', { name: 'Include research' });
  await checkbox.focus();
  await checkbox.press('Space');
  await expect(checkbox).toBeChecked();
  const box = forms.locator('.aeris-checkbox__control');
  const colors = await box.evaluate(el => {
    const css = getComputedStyle(el);
    const icon = el.querySelector('.aeris-checkbox__check-mark');
    return { fill: css.backgroundColor, ink: icon && getComputedStyle(icon).backgroundColor };
  });
  expect(colors.ink).toBeTruthy();
  expect(colors.ink).not.toBe('rgba(0, 0, 0, 0)');
  expect(colors.fill).not.toBe(colors.ink);
  await expect(forms.locator('.aeris-checkbox')).toHaveCSS('outline-style', 'solid');
  const toggle = forms.locator('.aeris-toggle-switch__input');
  await toggle.focus();
  if (!(await toggle.isChecked())) await toggle.press('Space');
  const track = forms.locator('.aeris-toggle-switch__control');
  const fill = await track.evaluate(el => getComputedStyle(el).backgroundColor);
  await expect(track.locator('.aeris-toggle-switch__thumb')).not.toHaveCSS('background-color', fill);
  const trigger = page.getByRole('button', { name: 'Open dialog', exact: true });
  await trigger.press('Enter');
  await expect(page.locator('.aeris-dialog__panel').first()).toHaveCSS('outline-style', 'solid');
  await page.keyboard.press('Escape');
  await expect(trigger).toBeFocused();
});
