import { expect, test } from './fixtures';

test('native and wrapped textareas honor one row without clipping text', async ({ page }) => {
  await page.goto('/');

  for (const name of ['Native one-row textarea', 'Wrapped one-row textarea']) {
    const textarea = page.getByRole('textbox', { name });
    await expect(textarea).toHaveAttribute('rows', '1');
    await textarea.fill('One line');
    const { contentHeight, lineHeight } = await textarea.evaluate((element) => {
      const { lineHeight, paddingTop, paddingBottom } = getComputedStyle(element);
      return {
        contentHeight: element.clientHeight - parseFloat(paddingTop) - parseFloat(paddingBottom),
        lineHeight: parseFloat(lineHeight),
      };
    });
    expect(Math.abs(contentHeight - lineHeight)).toBeLessThanOrEqual(1);
  }

  const defaultTextarea = page.getByRole('textbox', { name: 'Default textarea' });
  await expect(defaultTextarea).toHaveAttribute('rows', '3');
  await expect(defaultTextarea).toHaveCSS('min-height', '88px');
});
