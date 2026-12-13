import { expect, test } from './fixtures';
import { aerisContrastRatio } from '../../projects/aeris-ui/theme-builder/aeris-color';

for (const mode of ['light', 'dark']) {
  test(`control contrast respects system and explicit settings in ${mode}`, async ({
    page,
    browserName,
  }) => {
    await page.emulateMedia({ contrast: 'no-preference' });
    await page.goto('/?mode=' + mode);
    const root = page.locator('html');
    const field = page.getByRole('textbox', { name: 'Required name' });
    const contrast = (value: string) =>
      root.evaluate((el, preference) => (el.dataset.aerisControlContrast = preference), value);
    for (const palette of ['monochrome', 'coastal', 'earth', 'orchid']) {
      const url = `/?mode=${mode}&palette=${palette}`;
      await page.goto(url);
      await expect(field).toBeVisible();
      const border = () => field.evaluate((el) => getComputedStyle(el).borderTopColor);
      const standard = await border();
      const size = await field.boundingBox();
      await contrast('enhanced');
      await expect.poll(border).not.toBe(standard);
      const enhanced = await border();
      const form = page.locator('[data-fixture="forms"]');
      for (const selector of [
        '.aeris-select__trigger',
        '.aeris-date-picker__trigger',
        'textarea',
        '.aeris-checkbox__control',
      ]) {
        await expect(form.locator(selector)).toHaveCSS('border-top-color', enhanced);
      }
      const surfaces = await root.evaluate((el) =>
        ['page', 'surface', 'surface-2', 'surface-3'].map((name) =>
          getComputedStyle(el)
            .getPropertyValue('--aeris-' + name)
            .trim(),
        ),
      );
      for (const surface of surfaces) {
        expect(
          aerisContrastRatio(enhanced, surface),
          palette + ' ' + surface,
        ).toBeGreaterThanOrEqual(3);
      }
      expect(await field.boundingBox()).toEqual(size);
      const action = form.getByRole('button', { name: 'Make valid' });
      await field.press('Tab');
      await action.focus();
      await expect(action).toHaveCSS('outline-style', 'solid');
      const ring = await action.evaluate((el) => getComputedStyle(el).outlineColor);
      expect(aerisContrastRatio(ring, surfaces[1]), palette + ' focus ring').toBeGreaterThanOrEqual(
        3,
      );
      await action.click();
      await contrast('system');
      await expect.poll(border).toBe(standard);
      await page.emulateMedia({ contrast: 'more' });
      // Firefox's emulation updates matchMedia immediately but applies CSS on navigation.
      if (browserName === 'firefox') await page.goto(url);
      await expect.poll(border).toBe(enhanced);
      await contrast('standard');
      await expect.poll(border).toBe(standard);
      await page.emulateMedia({ contrast: 'no-preference' });
    }
  });
}
