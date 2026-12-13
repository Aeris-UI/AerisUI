import { expect, test } from './fixtures';

test('small controls retain usable targets without changing icon dimensions', async ({ page }) => {
  for (const [route, selector] of [
    ['chip', '#chip-removable .aeris-chip__remove'],
    ['rating', '.aeris-rating__control'],
    ['input-number', '.aeris-input-number__input'],
    ['slider', '.aeris-slider[data-orientation="horizontal"] .aeris-slider__track'],
    ['splitter', '#splitter-basic .aeris-splitter__gutter'],
  ]) {
    await page.goto('http://127.0.0.1:4301/components/' + route);
    const controls = page.locator(selector + ':visible');
    await expect(controls.first()).toBeVisible();
    const sizes = await controls.evaluateAll((items) =>
      items.map((item) => Math.min(item.clientHeight, item.clientWidth)),
    );
    expect(Math.min(...sizes), route).toBeGreaterThanOrEqual(24);
  }
});

test('splitter supports step actions without dragging and mirrors physical movement in RTL', async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 820 });
  await page.goto('http://127.0.0.1:4301/components/splitter');
  const region = page.locator('#splitter-controlled .preview');
  const status = region.getByRole('status');
  for (const [name, sizes] of [
    ['Narrow first', '25 / 50 / 25'],
    ['Widen last', '25 / 45 / 30'],
    ['Widen first', '30 / 40 / 30'],
    ['Narrow last', '30 / 45 / 25'],
  ]) {
    await region.getByRole('button', { name, exact: true }).click();
    await expect(status).toContainText(sizes);
  }
  await region.evaluate((element) => (element.dir = 'rtl'));
  const separator = region.getByRole('separator').first();
  await separator.press('ArrowLeft');
  await expect(separator).toHaveAttribute('aria-valuenow', '35');
  const bounds = await separator.boundingBox();
  if (!bounds) throw new Error('Expected a visible separator');
  const x = bounds.x + bounds.width / 2;
  const y = bounds.y + bounds.height / 2;
  await page.mouse.move(x, y);
  await page.mouse.down();
  await page.mouse.move(x + 25, y);
  await page.mouse.up();
  expect(Number(await separator.getAttribute('aria-valuenow'))).toBeLessThan(35);
});
