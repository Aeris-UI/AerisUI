import { expect, test } from './fixtures';

test.use({ baseURL: 'http://127.0.0.1:4301' });

test('a ten-star Rating stays inside a narrow RTL preview', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 800 });
  await page.addInitScript(() => localStorage.setItem('aeris-docs-direction', 'rtl'));
  await page.goto('/components/rating');
  const preview = page.locator('#rating-formatting [preview]');
  const slider = preview.getByRole('slider', { name: 'Score' });
  await expect(slider).toBeVisible();

  const stars = preview.locator('.aeris-rating__layer--empty .aeris-rating__star');
  await expect(stars).toHaveCount(10);
  await expect
    .poll(async () => {
      const bounds = await preview.boundingBox();
      if (bounds === null) return false;
      return stars.evaluateAll(
        (elements, { x, width }) =>
          elements.every((element) => {
            const rect = element.getBoundingClientRect();
            return rect.width > 0 && rect.left >= x - 1 && rect.right <= x + width + 1;
          }),
        bounds,
      );
    })
    .toBe(true);

  await slider.press('End');
  await expect(slider).toHaveAttribute('aria-valuenow', '10');
});
