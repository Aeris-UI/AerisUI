import { AccessibilityScan } from './accessibility-scan';
import { expect, test } from './fixtures';

test.use({ baseURL: 'http://127.0.0.1:4301' });

for (const direction of ['ltr', 'rtl']) {
  test(`Signal Forms bounds, typing and button geometry work in ${direction}`, async ({ page }) => {
    await page.addInitScript((dir) => localStorage.setItem('aeris-docs-direction', dir), direction);
    await page.goto('/components/input-number');
    const demo = page.locator('#number-signals');
    const input = demo.getByRole('spinbutton', { name: 'Value (1–5)', exact: true });
    const increment = demo.getByRole('button', { name: 'Increase value' });
    const decrement = demo.getByRole('button', { name: 'Decrease value' });
    await expect(input).toHaveValue('3');
    await expect(input).toHaveAttribute('aria-valuemin', '1');
    await expect(input).toHaveAttribute('aria-valuemax', '5');
    await increment.click();
    await expect(demo.locator('small')).toHaveText('Current value: 4');
    await input.press('End');
    await expect(input).toHaveValue('5');
    await expect(increment).toBeDisabled();
    await input.press('Home');
    await expect(decrement).toBeDisabled();
    await input.fill('99');
    await input.press('Tab');
    await expect(input).toHaveValue('5');
    await input.fill('2');
    await input.press('Tab');
    await expect(demo.locator('small')).toHaveText('Current value: 2');
    const root = demo.locator('aeris-input-number');
    expect(await root.evaluate((element) => element.scrollWidth > element.clientWidth + 1)).toBe(
      false,
    );
    const coarse = await page.evaluate(() => matchMedia('(pointer: coarse)').matches);
    const stack = page.locator('#number-buttons [data-button-layout="stacked"] button');
    await expect(stack).toHaveCount(2);
    const [up, down] = await stack.evaluateAll((buttons) =>
      buttons.map((button) => {
        const { top, bottom, width, height } = button.getBoundingClientRect();
        return { top, bottom, width, height };
      }),
    );
    for (const bounds of [up, down]) {
      expect(bounds.width).toBeGreaterThanOrEqual(coarse ? 44 : 24);
      expect(bounds.height).toBeGreaterThanOrEqual(24);
    }
    expect(down.top).toBeGreaterThanOrEqual(up.bottom);
    if (coarse) {
      for (const layout of ['horizontal', 'vertical']) {
        const buttons = page.locator(`#number-buttons [data-button-layout="${layout}"] button`);
        expect(await buttons.count()).toBe(2);
        for (const button of await buttons.all()) {
          const bounds = await button.boundingBox();
          expect(bounds?.width).toBeGreaterThanOrEqual(44);
          expect(bounds?.height).toBeGreaterThanOrEqual(44);
        }
      }
    }
    expect(
      (await new AccessibilityScan({ page }).include('#number-signals').analyze()).violations,
    ).toEqual([]);
  });
}

for (const palette of ['monochrome', 'earth', 'coastal', 'orchid']) {
  for (const mode of ['light', 'dark']) {
    test(`Signal Forms example remains accessible with ${palette} in ${mode}`, async ({ page }) => {
      // Set the scheme before Angular starts; reloading during lazy-route imports cancels them.
      await page.addInitScript(
        ({ palette, mode }) => {
          localStorage.setItem('aeris-docs-palette', palette);
          localStorage.setItem('aeris-ui-theme-mode', mode);
        },
        { palette, mode },
      );
      await page.goto('/components/input-number');
      await expect(page.locator('#number-signal')).toHaveValue('3');
      expect(
        (await new AccessibilityScan({ page }).include('#number-signals').analyze()).violations,
      ).toEqual([]);
    });
  }
}
