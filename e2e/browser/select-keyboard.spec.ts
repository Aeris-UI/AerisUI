import { AccessibilityScan } from './accessibility-scan';
import type { Locator } from '@playwright/test';
import { expect, test } from './fixtures';

async function expectActiveOptionInView(controller: Locator, label: string): Promise<void> {
  await expect
    .poll(() =>
      controller.evaluate((element) => {
        const listbox = document.getElementById(element.getAttribute('aria-controls') ?? '');
        const option = document.getElementById(element.getAttribute('aria-activedescendant') ?? '');
        if (!listbox || !option || !listbox.contains(option)) return null;
        const top = listbox.getBoundingClientRect().top + listbox.clientTop;
        const bounds = option.getBoundingClientRect();
        if (bounds.top < top - 1 || bounds.bottom > top + listbox.clientHeight + 1) return null;
        const panel = listbox.closest('[data-viewport-constrained]');
        const viewport = window.visualViewport;
        const edge = viewport?.offsetTop ?? 0;
        const limit = edge + (viewport?.height ?? innerHeight);
        if (bounds.top < edge - 1 || bounds.bottom > limit + 1) return null;
        if (panel) {
          const frame = panel.getBoundingClientRect();
          if (bounds.top < frame.top - 1 || bounds.bottom > frame.bottom + 1) return null;
        }
        return option.textContent?.trim();
      }),
    )
    .toBe(label);
}

test('a long portaled Select scrolls the active option without moving focus or the page', async ({
  page,
}) => {
  await page.goto('/');
  const trigger = page.getByRole('combobox', { name: 'On this page' });
  await expect(trigger).not.toHaveAttribute('aria-controls');
  await trigger.scrollIntoViewIfNeeded();
  await trigger.focus();
  await page.keyboard.press('ArrowDown');
  const listbox = page.getByRole('listbox');
  await expect(listbox).toBeVisible();
  await expect(trigger).toHaveAttribute('aria-controls', (await listbox.getAttribute('id')) ?? '');
  await expectActiveOptionInView(trigger, 'Section 1');
  // Scrolling rows underneath a stationary pointer must not override keyboard navigation.
  await page.getByRole('option', { name: 'Section 3', exact: true }).hover();
  await expectActiveOptionInView(trigger, 'Section 3');
  const scrollY = await page.evaluate(() => window.scrollY);

  await page.keyboard.press('End');
  await expectActiveOptionInView(trigger, 'Section 40');
  expect(await listbox.evaluate((element) => element.scrollTop)).toBeGreaterThan(0);
  await page.keyboard.press('ArrowUp');
  await expectActiveOptionInView(trigger, 'Section 39');
  await page.keyboard.press('ArrowDown');
  await expectActiveOptionInView(trigger, 'Section 40');
  expect(await page.evaluate(() => window.scrollY)).toBe(scrollY);

  const results = await new AccessibilityScan({ page })
    .include('.aeris-select__list')
    .withRules(['scrollable-region-focusable'])
    .analyze();
  expect(results.violations).toEqual([]);

  await page.keyboard.press('Home');
  await expectActiveOptionInView(trigger, 'Section 1');
  expect(await listbox.evaluate((element) => element.scrollTop)).toBe(0);
  await page.keyboard.press('ArrowUp');
  await expectActiveOptionInView(trigger, 'Section 40');
  await page.keyboard.press('ArrowDown');
  await expectActiveOptionInView(trigger, 'Section 1');
  await page.keyboard.press('Escape');
  await expect(listbox).toHaveCount(0);
  await expect(trigger).not.toHaveAttribute('aria-controls');
  await expect(trigger).not.toHaveAttribute('aria-activedescendant');
  await expect(trigger).toBeFocused();

  await page.keyboard.press('ArrowDown');
  await expect(listbox).toBeVisible();
  await page.keyboard.press('Tab');
  await expect(listbox).toHaveCount(0);
  await expect(page.getByRole('button', { name: 'After section select' })).toBeFocused();
});

test('virtual Select keyboard navigation renders distant options and Escape restores focus from the filter', async ({
  page,
}) => {
  await page.goto('/');
  const trigger = page.getByRole('combobox', { name: 'Find a section' });
  await trigger.click();
  const filter = page.getByRole('searchbox');
  await expect(filter).toBeFocused();
  await expect(page.getByRole('option').last()).not.toHaveText('Section 40');
  await page.keyboard.press('End');
  await expectActiveOptionInView(filter, 'Section 40');
  await page.keyboard.press('Home');
  await expectActiveOptionInView(filter, 'Section 1');
  await page.keyboard.press('ArrowUp');
  await expectActiveOptionInView(filter, 'Section 40');
  await page.keyboard.press('Escape');
  await expect(trigger).toBeFocused();
  await expect(filter).toHaveCount(0);
});

for (const name of ['Find a section', 'Choose several sections']) {
  test(`${name}: a queued scroll cannot discard the keyboard destination`, async ({ page }) => {
    await page.goto('/');
    const trigger = page.getByRole('combobox', { name, exact: true });
    await trigger.scrollIntoViewIfNeeded();
    await trigger.press('ArrowDown');
    const controller = page.getByRole('searchbox');
    await expect(controller).toBeFocused();
    await controller.press('End');
    await expectActiveOptionInView(controller, 'Section 40');
    await controller.press('Home');
    await expectActiveOptionInView(controller, 'Section 1');

    await controller.evaluate((element) => {
      const listbox = document.getElementById(element.getAttribute('aria-controls') ?? '');
      if (!listbox) throw new Error('The filter must control the virtual listbox');
      element.dispatchEvent(
        new KeyboardEvent('keydown', { key: 'ArrowUp', bubbles: true, cancelable: true }),
      );
      // The scroll notification from Home can arrive before the wraparound target renders.
      listbox.dispatchEvent(new Event('scroll'));
    });

    await expectActiveOptionInView(controller, 'Section 40');
    await expect(controller).toBeFocused();
  });
}

for (const [name, role, filter] of [
  ['Suggest a section', 'listbox', false],
  ['Choose several sections', 'listbox', true],
  ['Browse section tree', 'tree', false],
] as const) {
  test(`${name}: keeps keyboard focus visible and references only the open popup`, async ({
    page,
  }) => {
    await page.goto('/');
    const trigger = page.getByRole('combobox', { name, exact: true });
    await expect(trigger).not.toHaveAttribute('aria-controls');
    await trigger.scrollIntoViewIfNeeded();
    await trigger.press('ArrowDown');
    const popup = page.getByRole(role, role === 'tree' ? { name: 'Tree options' } : {});
    await expect(popup).toBeVisible();
    await expect(trigger).toHaveAttribute('aria-controls', (await popup.getAttribute('id')) ?? '');
    const controller = filter ? page.getByRole('searchbox') : trigger;
    await expect(controller).toBeFocused();
    await page.keyboard.press('End');
    await expectActiveOptionInView(controller, 'Section 40');
    await page.keyboard.press('Home');
    await expectActiveOptionInView(controller, 'Section 1');
    await page.keyboard.press('ArrowUp');
    await expectActiveOptionInView(controller, 'Section 40');
    await page.keyboard.press('Escape');
    await expect(trigger).toBeFocused();
    await expect(trigger).not.toHaveAttribute('aria-controls');
    await expect(popup).toHaveCount(0);
  });
}

for (const [name, filtered] of [
  ['On this page', false],
  ['Find a section', true],
  ['Choose several sections', true],
  ['Browse section tree', false],
] as const) {
  test(`${name}: the last option stays inside a short popup`, async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 216 });
    await page.goto('/');
    const trigger = page.getByRole('combobox', { name, exact: true });
    await trigger.evaluate((el) => el.scrollIntoView({ block: 'center' }));
    await trigger.press('ArrowDown');
    const controller = filtered ? page.getByRole('searchbox') : trigger;
    await expect(controller).toBeFocused();
    await controller.press('End');
    await expectActiveOptionInView(controller, 'Section 40');
    await controller.press('Home');
    await expectActiveOptionInView(controller, 'Section 1');
    await controller.press('Escape');
    await expect(trigger).toBeFocused();
  });
}

test('a Select in a short dialog reveals the keyboard destination', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 216 });
  await page.goto('/');
  await page.getByRole('button', { name: 'Open dialog', exact: true }).press('Enter');
  const trigger = page.getByRole('combobox', { name: 'Owner role' });
  await trigger.press('ArrowDown');
  await trigger.press('End');
  await expectActiveOptionInView(trigger, 'Researcher');
});

test('an open MultiSelect keeps the active option visible when the viewport shrinks', async ({
  page,
}) => {
  await page.setViewportSize({ width: 384, height: 900 });
  await page.goto('/');
  const trigger = page.getByRole('combobox', { name: 'Choose several sections' });
  await trigger.evaluate((el) => el.scrollIntoView({ block: 'start' }));
  await trigger.press('ArrowDown');
  const filter = page.getByRole('searchbox');
  await filter.press('End');
  await expectActiveOptionInView(filter, 'Section 40');
  await page.setViewportSize({ width: 384, height: 310 });
  await expectActiveOptionInView(filter, 'Section 40');
  await expect(filter).toBeInViewport({ ratio: 1 });
});
