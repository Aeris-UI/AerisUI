import { expect, test } from './fixtures';

test.use({ hasTouch: true, isMobile: true, viewport: { width: 390, height: 844 } });

test('pill corners stop growing when selected chips wrap', async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem('aeris-docs-radius', 'pill'));
  await page.setViewportSize({ width: 320, height: 844 });
  await page.goto('/components/multi-select');
  const trigger = page.locator('#skills-chips');
  await trigger.tap();
  await page.getByRole('option', { selected: false }).first().tap();
  await expect(trigger.locator('.aeris-multi-select__chip')).toHaveCount(3);

  const { height, rowHeight, radius } = await trigger.evaluate((element) => {
    const style = getComputedStyle(element);
    return {
      height: element.offsetHeight,
      rowHeight: parseFloat(style.minHeight),
      radius: parseFloat(style.borderTopLeftRadius),
    };
  });
  expect(height).toBeGreaterThan(rowHeight);
  expect(radius).toBeCloseTo(rowHeight / 2);
});

for (const inputId of ['skills-basic', 'skills-filter']) {
  test(`MultiSelect ${inputId} stays open across mobile selections`, async ({ page }) => {
    // Selection behavior must not depend on downloading the docs web font.
    await page.route('https://fonts.googleapis.com/**', (route) =>
      route.fulfill({ contentType: 'text/css', body: '' }),
    );
    await page.goto('/components/multi-select');
    const trigger = page.locator(`#${inputId}`);
    await trigger.tap();
    const panel = page.locator('.aeris-multi-select__panel');
    const options = panel.getByRole('option');
    const first = options.nth(0);
    const second = options.nth(1);
    const initiallySelected = await first.getAttribute('aria-selected');
    await first.tap();
    await expect(trigger).toHaveAttribute('aria-expanded', 'true');
    await expect(first).toHaveAttribute(
      'aria-selected',
      initiallySelected === 'true' ? 'false' : 'true',
    );
    await second.tap();
    await expect(trigger).toHaveAttribute('aria-expanded', 'true');
    await expect(panel).toBeVisible();
    await first.tap();
    await expect(first).toHaveAttribute('aria-selected', initiallySelected ?? 'false');
    await expect(trigger).toHaveAttribute('aria-expanded', 'true');
    await page.locator('h1').tap();
    await expect(panel).toHaveCount(0);
  });
}

test('hardware Escape dismisses the portaled virtual list after a touch selection', async ({ page }) => {
  await page.goto('http://127.0.0.1:4300/');
  const trigger = page.getByRole('combobox', { name: 'Choose several sections', exact: true });
  await trigger.tap();
  const panel = page.getByRole('listbox');
  const option = panel.getByRole('option').first();
  await option.tap();
  await expect(trigger).toHaveAttribute('aria-expanded', 'true');
  await expect(panel).toBeFocused();
  await page.keyboard.press('Escape');
  await expect(panel).toHaveCount(0);
  await expect(trigger).toBeFocused();
});
