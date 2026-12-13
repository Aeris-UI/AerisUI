import { expect, test } from './fixtures';

for (const direction of ['ltr', 'rtl'] as const) {
  test(`form focus survives reflow, validation and popup dismissal in ${direction}`, async ({
    page,
  }) => {
    await page.setViewportSize({ width: 320, height: 640 });
    await page.goto('/');
    const forms = page.locator('[data-fixture="forms"]');
    await forms.evaluate((element, dir) => (element.dir = dir), direction);
    await page.addStyleTag({
      content: `
      [data-fixture="forms"] * {
        line-height: 1.5 !important;
        letter-spacing: .12em !important;
        word-spacing: .16em !important;
      }
      [data-fixture="forms"] p { margin-block-end: 2em !important; }
    `,
    });
    const input = forms.getByRole('textbox', { name: 'Required name' });
    await input.focus();
    await page.keyboard.press('Tab');
    const role = forms.getByRole('combobox', { name: 'Role' });
    await expect(role).toBeFocused();
    await expect(input).toHaveAccessibleDescription('Enter a name.');
    await role.press('ArrowDown');
    await expect(page.getByRole('listbox')).toBeVisible();
    await page.keyboard.press('End');
    await page.keyboard.press('Escape');
    await expect(role).toBeFocused();
    await expect(role).toBeInViewport({ ratio: 0.99 });
    await page.keyboard.press('Shift+Tab');
    await expect(input).toBeFocused();
    await expect(input).toBeInViewport({ ratio: 0.99 });

    for (const size of ['100%', '200%']) {
      await page
        .locator('html')
        .evaluate((element, value) => (element.style.fontSize = value), size);
      const overflow = await forms.evaluate((el) => el.scrollWidth - el.clientWidth);
      expect(overflow, 'Form overflow at ' + size).toBeLessThanOrEqual(1);
    }
  });
}
