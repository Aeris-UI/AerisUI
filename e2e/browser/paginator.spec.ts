import AxeBuilder from '@axe-core/playwright';
import { expect, test } from './fixtures';
import type { Locator } from '@playwright/test';

const widths = [280, 320, 360, 375, 390, 412, 480, 600, 768, 1024, 1440];
const fixture = '/?fixture=paginator';

async function resize(nav: Locator, width: number) {
  await nav.evaluate(async (element, size) => {
    element.style.width = size + 'px';
    // Allow the resize observer and Angular render to complete.
    await new Promise<void>((resolve) =>
      requestAnimationFrame(() => requestAnimationFrame(() => resolve())),
    );
  }, width);
}

async function checkLayout(nav: Locator, width: number, inline = true) {
  await resize(nav, width);
  await expect
    .poll(
      () =>
        nav.evaluate((element, expectInline) => {
          const bounds = element.getBoundingClientRect();
          const current = element.querySelector('[aria-current="page"]')?.getBoundingClientRect();
          if (!current || element.scrollWidth > element.clientWidth) return false;
          return [...element.querySelectorAll('button')].every((button) => {
            const box = button.getBoundingClientRect();
            return (
              box.left >= bounds.left - 1 &&
              box.right <= bounds.right + 1 &&
              box.width >= 32 &&
              box.height >= 32 &&
              (!expectInline || (Math.abs(box.y - current.y) <= 1 && box.height === current.height))
            );
          });
        }, inline),
      { message: 'Paginator controls at ' + width + 'px' },
    )
    .toBe(true);
}

test('resizes inside a container and keeps focus and the current page', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 800 });
  await page.goto(fixture);
  const nav = page.getByRole('navigation');
  const links = nav.locator('[data-page]');
  await resize(nav, 1024);
  await expect(links).toHaveCount(5);
  await nav.getByRole('button', { name: 'Page 4', exact: true }).click();
  await nav.getByRole('button', { name: 'Page 6', exact: true }).focus();
  await resize(nav, 375);
  await expect(links).toHaveCount(3);
  const current = nav.locator('[aria-current]');
  await expect(current).toBeFocused();
  await resize(nav, 320);
  await expect(links).toHaveCount(1);
  await expect(current).toHaveText('4');
  await expect(current).toBeFocused();
  await expect(nav.locator('.aeris-paginator__label')).toBeHidden();
  await expect(nav.locator('[aria-haspopup]')).toHaveAccessibleName('Rows per page 10');
  await resize(nav, 1024);
  await expect(links).toHaveCount(5);
  await expect(nav.locator('.aeris-paginator__label')).toBeVisible();
  const centerOffset = await nav.evaluate((element) => {
    const box = element.getBoundingClientRect();
    const pages = element.querySelector('.aeris-paginator__pages')?.getBoundingClientRect();
    return pages && pages.x + pages.width / 2 - box.x - box.width / 2;
  });
  expect(centerOffset).toBeCloseTo(0, 0);
});

test('fits short and long page numbers, translated labels and changing record sets', async ({
  page,
}) => {
  await page.setViewportSize({ width: 1440, height: 800 });
  await page.goto(fixture + '&translated&direction=rtl&mode=dark&density=compact');
  const nav = page.getByRole('navigation');
  for (const total of [0, 10, 20, 1500, 120000]) {
    await page.getByRole('button', { name: total + ' records', exact: true }).click();
    if (total > 10) {
      await resize(nav, 1024);
      await nav.getByRole('button', { name: 'Last page' }).click();
    }
    await expect(nav.locator('[aria-current]')).toHaveText(String(Math.max(1, total / 10)));
    await checkLayout(nav, 280);
  }
  for (const index of [0, 1, 2, 3]) {
    await page.getByRole('button', { name: 'Sizes ' + index }).click();
    await resize(nav, 1024);
    await nav.getByRole('button', { name: 'Last page' }).click();
    for (const width of widths) await checkLayout(nav, width);
  }
  await expect(nav.locator('[aria-haspopup]')).toHaveCount(0);
  await page.getByRole('button', { name: '20 records' }).click();
  await expect(nav.locator('[aria-current]')).toHaveText('2');
  await expect(nav).toContainText('11–20');
});

test('sizes the selector for the widest option and supports a portaled keyboard listbox', async ({
  page,
}) => {
  await page.goto(fixture);
  await page.getByRole('button', { name: 'Sizes 2' }).click();
  const nav = page.getByRole('navigation');
  await checkLayout(nav, 320);
  const trigger = nav.locator('[aria-haspopup]');
  await trigger.press('ArrowDown');
  const panel = page.getByRole('listbox');
  await resize(nav, 280);
  await expect
    .poll(async () => {
      const anchor = await trigger.boundingBox();
      const popup = await panel.boundingBox();
      return anchor && popup && Math.abs(anchor.x - popup.x);
    })
    .toBeLessThan(1);
  await expect(panel.getByRole('option', { name: '10', exact: true })).toBeFocused();
  const width = await trigger.evaluate((button) => button.offsetWidth);
  await page.keyboard.press('End');
  await expect(panel.getByRole('option', { name: '1000' })).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(trigger).toBeFocused();
  await expect(trigger).toHaveAccessibleName('Rows per page 1000');
  expect(await trigger.evaluate((button) => button.offsetWidth)).toBe(width);
  await trigger.press('Space');
  await expect(panel).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(trigger).toBeFocused();
  await trigger.click();
  await expect(panel).toBeVisible();
  await trigger.click();
  await expect(panel).toHaveCount(0);
  await trigger.click();
  await panel.getByRole('option', { name: '25', exact: true }).click();
  await expect(trigger).toHaveAccessibleName('Rows per page 25');
  await expect(nav).toContainText('1–25 of 1500');
  await trigger.press('Enter');
  await page.keyboard.press('Tab');
  await expect(page.getByRole('button', { name: 'After paginator' })).toBeFocused();
  await expect(panel).toHaveCount(0);
});

test('keeps the local menu inside the viewport above reserved bottom space', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 560 });
  await page.goto(fixture + '&local');
  const nav = page.getByRole('navigation');
  await nav.evaluate((element) =>
    Object.assign(element.style, { position: 'fixed', bottom: '70px', right: '0px' }),
  );
  await checkLayout(nav, 320);
  const trigger = nav.locator('[aria-haspopup]');
  await trigger.click();
  const panel = nav.getByRole('listbox');
  await expect(panel).toHaveAttribute('data-placement', 'top');
  const box = await panel.boundingBox();
  if (!box) throw new Error('Rows listbox is not visible');
  expect(box.x).toBeGreaterThanOrEqual(7);
  expect(box.x + box.width).toBeLessThanOrEqual(383);
  expect(box.y + box.height).toBeLessThanOrEqual(496);
  const result = await new AxeBuilder({ page })
    .include('aeris-paginator')
    .withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa'])
    .analyze();
  expect(result.violations).toEqual([]);
});

test('large fonts and always-visible translations wrap without horizontal scrolling', async ({
  page,
}) => {
  await page.setViewportSize({ width: 1024, height: 768 });
  await page.goto(fixture + '&translated&always&palette=orchid');
  const nav = page.getByRole('navigation');
  await page.evaluate(() => (document.documentElement.style.fontSize = '24px'));
  for (const width of [280, 375, 600, 1024]) {
    await checkLayout(nav, width, false);
    await expect(nav.locator('.aeris-paginator__label')).toBeVisible();
  }
});
