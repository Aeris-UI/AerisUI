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

test('a constrained Badge ellipsizes long text without losing the value', async ({ page }) => {
  await page.goto('/components/badge');
  const badge = page.locator('#badge-basic [preview] aeris-badge').first();
  const label = badge.locator('.aeris-badge__label');
  const value = 'InternationalOperationsReview2026'.repeat(4);
  await expect(label).toHaveText('New');
  await label.evaluate((element, text) => {
    if (!element.parentElement?.parentElement) return;
    element.parentElement.parentElement.style.inlineSize = '7rem';
    element.textContent = text;
  }, value);

  await expect(label).toHaveText(value);
  await expect(label).toHaveCSS('text-overflow', 'ellipsis');
  expect(await label.evaluate((element) => element.scrollWidth > element.clientWidth)).toBe(true);
  expect(
    await badge.evaluate(
      (element) => element.clientWidth <= (element.parentElement?.clientWidth ?? 0),
    ),
  ).toBe(true);
});
