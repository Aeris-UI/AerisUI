import type { Locator } from '@playwright/test';
import { AccessibilityScan } from './accessibility-scan';
import { expect, test } from './fixtures';

async function pressEdge(
  field: Locator,
  edge: 'top' | 'bottom' | 'left' | 'right',
  touch: boolean,
) {
  await field.scrollIntoViewIfNeeded();
  const box = await field.boundingBox();
  if (!box) throw new Error('Missing field');
  const x = box.x + (edge === 'left' ? 3 : edge === 'right' ? box.width - 3 : box.width / 2);
  const y = box.y + (edge === 'top' ? 3 : edge === 'bottom' ? box.height - 3 : box.height / 2);
  if (touch) await field.page().touchscreen.tap(x, y);
  else await field.page().mouse.click(x, y);
}

for (const density of ['compact', 'medium', 'comfortable']) {
  test(`InputNumber covers the editable surface at ${density} density`, async ({
    page,
    hasTouch,
  }) => {
    const mode = density === 'medium' ? 'dark' : 'light';
    await page.goto(`/?density=${density}&mode=${mode}`);
    const area = page.locator('[data-fixture="number-targets"]');
    await expect(area).toBeVisible();
    for (const size of ['xs', 'sm', 'md', 'lg']) {
      const input = area.getByRole('spinbutton', { name: 'Weight ' + size });
      const field = input.locator('..');
      const insets = await input.evaluate((el) => {
        const r = el.getBoundingClientRect();
        const f = el.parentElement?.getBoundingClientRect();
        if (!f) throw new Error('Missing field');
        return [r.top - f.top, f.bottom - r.bottom, r.left - f.left, f.right - r.right];
      });
      for (const inset of insets) expect(inset).toBeLessThanOrEqual(1.1);
      await expect(input).toHaveAttribute('inputmode', 'decimal');
      if (hasTouch) await expect(input).toHaveCSS('font-size', '16px');
      for (const edge of ['top', 'bottom', 'left', 'right'] as const) {
        await pressEdge(field, edge, hasTouch);
        await expect(input).toBeFocused();
        await input.blur();
      }
      const amount = area.getByRole('spinbutton', { name: 'Price ' + size });
      const price = amount.locator('..');
      const affixes = price.locator('.aeris-input-number__affix');
      await expect(affixes).toHaveCount(2);
      for (const affix of await affixes.all()) {
        await pressEdge(affix, 'left', hasTouch);
        await expect(amount).toBeFocused();
        await amount.blur();
      }
      await pressEdge(price, 'top', hasTouch);
      await expect(amount).toBeFocused();
      await expect(amount).toHaveValue('24');
    }
  });
}

test('enlarged text and zoom keep the input centered and the edges interactive', async ({
  page,
  hasTouch,
}) => {
  await page.goto('/?density=compact');
  const area = page.locator('[data-fixture="number-targets"]');
  await area.evaluate((el) => {
    document.documentElement.style.fontSize = '125%';
    el.style.zoom = '1.5';
  });
  const input = area.getByRole('spinbutton', { name: 'Weight md' });
  const field = input.locator('..');
  await pressEdge(field, 'bottom', hasTouch);
  await expect(input).toBeFocused();
  await input.press('ArrowUp');
  await expect(input).toHaveValue('13');
  const offset = await input.evaluate((el) => {
    const r = el.getBoundingClientRect();
    const parent = el.parentElement?.getBoundingClientRect();
    if (!parent) throw new Error('Missing field');
    return (r.top + r.bottom - parent.top - parent.bottom) / 2;
  });
  expect(Math.abs(offset)).toBeLessThanOrEqual(1);
});

test('steppers, clear, selection and form states retain their own behavior', async ({
  page,
  hasTouch,
}) => {
  await page.goto('/?mode=dark&direction=rtl');
  const area = page.locator('[data-fixture="number-targets"]');
  const activate = (target: Locator) => (hasTouch ? target.tap() : target.click());
  for (const layout of ['horizontal', 'vertical', 'stacked']) {
    const control = area.locator(`[data-button-layout="${layout}"]`).filter({
      has: page.getByRole('spinbutton', { name: 'Count ' + layout }),
    });
    const input = control.getByRole('spinbutton');
    await pressEdge(input.locator('..'), 'top', hasTouch);
    await expect(input).toBeFocused();
    await activate(control.getByRole('button', { name: 'Increase value' }));
    await expect(input).toHaveValue('4');
    await activate(control.getByRole('button', { name: 'Decrease value' }));
    await expect(input).toHaveValue('3');
    await activate(control.locator('.aeris-input-number__clear'));
    await expect(input).toHaveValue('');
    await expect(input).toBeFocused();
  }
  const fixed = area.getByRole('spinbutton', { name: 'Fixed' });
  await pressEdge(fixed.locator('..'), 'right', hasTouch);
  await expect(fixed).toBeFocused();
  await fixed.press('ArrowUp');
  await expect(fixed).toHaveValue('8');
  const locked = area.getByRole('spinbutton', { name: 'Locked' });
  await pressEdge(locked.locator('..'), 'left', hasTouch);
  await expect(locked).not.toBeFocused();
  await expect(locked).toBeDisabled();

  const quantity = area.getByRole('spinbutton', { name: 'Quantity' });
  await pressEdge(quantity.locator('..'), 'bottom', hasTouch);
  await expect(quantity).toBeFocused();
  await expect(quantity).toHaveAttribute('aria-invalid', 'true');
  await quantity.evaluate((el: HTMLInputElement) => el.setSelectionRange(2, 3));
  await quantity.press('6');
  await expect(quantity).toHaveValue('126');
  const scan = await new AccessibilityScan({ page })
    .include('[data-fixture="number-targets"]')
    .wcag()
    .analyze();
  expect(scan.violations).toEqual([]);
});

for (const direction of ['ltr', 'rtl']) {
  test(`dropdown search icons and padding focus the filter in ${direction}`, async ({
    page,
    hasTouch,
  }) => {
    await page.goto(`/?density=compact&direction=${direction}`);
    const activate = (target: Locator) => (hasTouch ? target.tap() : target.click());
    for (const name of ['Find a section', 'Choose several sections', 'Search section tree']) {
      const trigger = page.getByRole('combobox', { name, exact: true });
      await activate(trigger);
      const filter = page.getByRole('searchbox');
      const wrapper = filter.locator('..');
      await expect(filter).toBeVisible();
      if (hasTouch) await expect(filter).toHaveCSS('font-size', '16px');
      await pressEdge(wrapper.locator('> span'), 'left', hasTouch);
      await expect(filter).toBeFocused();
      await filter.fill('Section');
      await pressEdge(wrapper, direction === 'ltr' ? 'left' : 'right', hasTouch);
      await expect(filter).toBeFocused();
      await expect(filter).toHaveValue('Section');
      await activate(wrapper.getByRole('button'));
      await expect(filter).toHaveValue('');
      await expect(filter).toBeFocused();
      await page.keyboard.press('Escape');
      await expect(trigger).toHaveAttribute('aria-expanded', 'false');
    }
  });
}
