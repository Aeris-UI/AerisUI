import type { Locator, Page } from '@playwright/test';
import { expect, test } from './fixtures';

test.beforeEach(async ({ page }) => {
  await page.goto('/');
});

test('rapid toast creation, stacking, dismissal, and final geometry remain stable', async ({
  page,
}) => {
  await page.getByRole('button', { name: 'Show five toasts' }).click();
  const items = page.locator('.aeris-toast__item');
  await expect(items).toHaveCount(4);
  await expect(page.locator('.aeris-toast__overflow')).toHaveText('+1');

  const initialWidth = (await items.first().boundingBox())?.width;
  for (const expectedCount of [4, 3, 2, 1]) {
    await items.first().getByRole('button', { name: 'Close notification' }).click();
    await expect(items).toHaveCount(expectedCount);
  }
  const finalWidth = (await items.first().boundingBox())?.width;
  expect(initialWidth).toBeDefined();
  expect(finalWidth).toBeDefined();
  if (initialWidth && finalWidth) expect(Math.abs(finalWidth - initialWidth)).toBeLessThan(2);
});

test('toast supports pointer swipe dismissal', async ({ page }) => {
  await page.getByRole('button', { name: 'Show toast' }).click();
  const item = page.locator('.aeris-toast__item');
  await expect(item).toHaveCount(1);
  await item.hover();
  const box = await item.boundingBox();
  expect(box).not.toBeNull();
  if (!box) return;

  await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
  await page.mouse.down();
  const viewportWidth = await page.evaluate(() => window.innerWidth);
  await page.mouse.move(
    Math.min(box.x + box.width + 80, viewportWidth - 1),
    box.y + box.height / 2,
    { steps: 4 },
  );
  await page.mouse.up();
  await expect(item).toHaveCount(0);
});

async function holdToastExits(page: Page): Promise<void> {
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.evaluate(() => {
    const animate = Element.prototype.animate;
    Element.prototype.animate = function (...args: Parameters<Element['animate']>) {
      const animation = animate.apply(this, args);
      if (this.classList.contains('aeris-toast__item--leaving')) {
        animation.pause();
        animation.currentTime = 0;
      }
      return animation;
    };
  });
}

async function sampleExit(toast: Locator, time: number) {
  return toast.evaluate((item, currentTime) => {
    const animation = item.getAnimations()[0];
    if (!animation) throw new Error('Missing toast exit animation');
    animation.currentTime = currentTime;
    const card = item.querySelector('.aeris-toast__message') ?? item;
    const { left, top } = card.getBoundingClientRect();
    return { left, top, opacity: Number(getComputedStyle(item).opacity) };
  }, time);
}

test('a timed-out toast leaves the viewport without drifting sideways', async ({ page }) => {
  await holdToastExits(page);
  await page.getByRole('button', { name: 'Show timed toast' }).click();
  const exiting = page.locator('.aeris-toast__item--leaving');
  await expect(exiting).toHaveCount(1);
  const start = await sampleExit(exiting, 0);
  const moving = await sampleExit(exiting, 150);
  const end = await sampleExit(exiting, 499);
  expect(moving.left).toBeCloseTo(start.left, 0);
  expect(moving.top).toBeGreaterThan(start.top);
  expect(end.top).toBeGreaterThanOrEqual((await page.evaluate(() => innerHeight)) - 1);
  expect(end.opacity).toBeLessThan(0.01);
  await exiting.evaluate((item) => item.getAnimations()[0]?.finish());
  await expect(exiting).toHaveCount(0);
});

test('an exiting card keeps its position when the stack collapses or another card closes', async ({
  page,
}) => {
  await holdToastExits(page);
  await page.getByRole('button', { name: 'Show five toasts' }).click();
  const second = page.locator('.aeris-toast__item').filter({ hasText: 'Update 4' });
  await page.locator('.aeris-toast__item[data-primary] .aeris-toast__message').hover();
  await expect(second.locator('.aeris-toast__body')).toHaveCSS('opacity', '1');
  await second
    .getByRole('button', { name: 'Close notification' })
    .evaluate((button) => button.click());
  const exiting = second.and(page.locator('.aeris-toast__item--leaving'));
  await expect(exiting).toHaveCount(1);
  const start = await sampleExit(exiting, 0);

  await page.mouse.move(0, 0);
  await page
    .locator('.aeris-toast__item[data-primary]:not(.aeris-toast__item--leaving) button')
    .evaluate((button) => button.click());
  await expect(page.locator('.aeris-toast__item--leaving')).toHaveCount(2);
  const stationary = await sampleExit(exiting, 0);
  expect(stationary.top).toBeCloseTo(start.top, 0);
  expect(stationary.left).toBeCloseTo(start.left, 0);
  const moving = await sampleExit(exiting, 150);
  expect(moving.top).toBeGreaterThan(start.top);
  expect(moving.left).toBeCloseTo(start.left, 0);
});

test('a centered toast continues a right swipe from its release point past the viewport edge', async ({
  page,
}) => {
  await holdToastExits(page);
  await page.getByRole('button', { name: 'Show centered toast' }).click();
  const item = page.locator('.aeris-toast__item');
  await expect(item).toHaveCount(1);
  await expect.poll(() => item.evaluate((element) => element.getAnimations().length)).toBe(0);
  const box = await item.locator('.aeris-toast__message').boundingBox();
  if (!box) throw new Error('Missing centered toast geometry');
  await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
  await page.mouse.down();
  await page.mouse.move(box.x + box.width / 2 + 65, box.y + box.height / 2, { steps: 4 });
  await expect(item).toHaveAttribute('data-swiping');
  const release = await item.locator('.aeris-toast__message').boundingBox();
  if (!release) throw new Error('Missing swipe release geometry');
  await page.mouse.up();

  const exiting = page.locator('.aeris-toast__item--leaving');
  await expect(exiting).toHaveCount(1);
  const start = await sampleExit(exiting, 0);
  const moving = await sampleExit(exiting, 150);
  const end = await sampleExit(exiting, 499);
  expect(start.left).toBeCloseTo(release.x, 0);
  expect(moving.top).toBeCloseTo(start.top, 0);
  expect(end.top).toBeCloseTo(start.top, 0);
  expect(moving.left).toBeGreaterThan(start.left);
  expect(end.left).toBeGreaterThanOrEqual((await page.evaluate(() => innerWidth)) - 1);
  await exiting.evaluate((element) => element.getAnimations()[0]?.finish());
  await expect(exiting).toHaveCount(0);
});

test('density, corner, and direction settings reach the document root', async ({ page }) => {
  await page.getByRole('button', { name: 'RTL' }).click();
  await expect(page.locator('html')).toHaveAttribute('dir', 'rtl');
  await page.getByRole('button', { name: 'Compact' }).click();
  await expect(page.locator('html')).toHaveAttribute('data-aeris-density', 'compact');
  await page.getByRole('button', { name: 'Rounded' }).click();
  await expect(page.locator('html')).toHaveAttribute('data-aeris-radius', 'rounded');
});
