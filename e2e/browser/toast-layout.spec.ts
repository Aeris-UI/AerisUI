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

test('a hovered stack stays expanded while a dismissed toast is replaced', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.getByRole('button', { name: 'Show five toasts' }).click();
  const region = page.locator('aeris-toast[group="browser"] .aeris-toast__region');
  const items = region.locator('.aeris-toast__item');
  const remaining = items.filter({ hasText: 'Update 3' }).locator('.aeris-toast__body');
  await items.first().hover();
  await expect(remaining).toHaveCSS('opacity', '1');

  // Record even a brief loss of hover that would be missed once the next toast slides in.
  const leaves = await region.evaluateHandle((element) => {
    const events: string[] = [];
    element.addEventListener('pointerleave', (event) => events.push(event.type));
    return events;
  });
  for (const summary of ['Update 5', 'Update 3']) {
    const toast = items.filter({ hasText: summary });
    await toast.getByRole('button', { name: 'Close notification' }).click();
    await expect(toast).toHaveCount(0);
    expect(await leaves.jsonValue()).toEqual([]);
  }

  const behind = items.filter({ hasText: 'Update 2' }).locator('.aeris-toast__body');
  await expect(behind).toHaveCSS('opacity', '1');
  await page.mouse.move(0, 0);
  await expect(behind).toHaveCSS('opacity', '0');
});

test('timers resume after leaving a stack whose focused toast was removed without motion', async ({
  page,
}) => {
  await page.clock.install({ time: new Date('2026-01-01T00:00:00Z') });
  await page.clock.pauseAt(new Date('2026-01-01T00:01:00Z'));
  await page.getByRole('button', { name: 'Show timed toast' }).dblclick();
  await page.clock.runFor(100);
  const items = page.locator('aeris-toast[group="browser-timeout"] .aeris-toast__item');
  await expect(items).toHaveCount(2);
  const close = items.first().getByRole('button', { name: 'Close notification' });
  await close.hover();
  await close.press('Enter');
  await page.clock.runFor(1000);
  await expect(items).toHaveCount(1);
  await page.mouse.move(0, 0);
  await page.clock.runFor(1000);
  await expect(items).toHaveCount(0);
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

async function seekExit(toast: Locator, time: number): Promise<void> {
  await toast.evaluate((item, currentTime) => {
    const animation = item.getAnimations().find((candidate) => candidate.constructor === Animation);
    if (!animation) throw new Error('Missing toast exit animation');
    animation.currentTime = currentTime;
  }, time);
}

function readExit(toast: Locator) {
  return toast.evaluate((item) => {
    const card = item.querySelector('.aeris-toast__message') ?? item;
    const { left, top } = card.getBoundingClientRect();
    return { left, top, opacity: Number(getComputedStyle(item).opacity) };
  });
}

test('a timed-out toast leaves the viewport without drifting sideways', async ({ page }) => {
  await holdToastExits(page);
  // Keep the CSS entrance independent of the real dismissal timer on a slow runner.
  await page.addStyleTag({
    content: 'aeris-toast[group="browser-timeout"] .aeris-toast__item { transition: none; }',
  });
  await page.getByRole('button', { name: 'Show timed toast' }).click();
  const exiting = page.locator('.aeris-toast__item--leaving');
  await expect(exiting).toHaveCount(1);
  const viewportHeight = await page.evaluate(() => innerHeight);
  const start = await readExit(exiting);
  expect(start.top).toBeLessThan(viewportHeight);
  await seekExit(exiting, 150);
  // The exit stays paused at the requested time while the browser renders the frame.
  await expect.poll(async () => (await readExit(exiting)).top).toBeGreaterThan(start.top);
  const moving = await readExit(exiting);
  expect(moving.left).toBeCloseTo(start.left, 0);
  await seekExit(exiting, 499);
  await expect
    .poll(async () => (await readExit(exiting)).top)
    .toBeGreaterThanOrEqual(viewportHeight - 1);
  expect((await readExit(exiting)).opacity).toBeLessThan(0.01);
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
  const start = await readExit(exiting);

  await page.mouse.move(0, 0);
  await page
    .locator('.aeris-toast__item[data-primary]:not(.aeris-toast__item--leaving) button')
    .evaluate((button) => button.click());
  await expect(page.locator('.aeris-toast__item--leaving')).toHaveCount(2);
  const stationary = await readExit(exiting);
  expect(stationary.top).toBeCloseTo(start.top, 0);
  expect(stationary.left).toBeCloseTo(start.left, 0);
  await seekExit(exiting, 150);
  await expect.poll(async () => (await readExit(exiting)).top).toBeGreaterThan(start.top);
  expect((await readExit(exiting)).left).toBeCloseTo(start.left, 0);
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
  const distance = 65;
  await page.mouse.move(box.x + box.width / 2 + distance, box.y + box.height / 2, { steps: 4 });
  await expect(item).toHaveAttribute('data-swiping');
  // Pointer moves are coalesced; data-swiping can describe an earlier drag frame.
  await expect.poll(async () => (await readExit(item)).left).toBeCloseTo(box.x + distance, 0);
  const release = await readExit(item);
  await page.mouse.up();

  const exiting = page.locator('.aeris-toast__item--leaving');
  await expect(exiting).toHaveCount(1);
  const start = await readExit(exiting);
  expect(start.left).toBeCloseTo(release.left, 0);
  await seekExit(exiting, 150);
  await expect.poll(async () => (await readExit(exiting)).left).toBeGreaterThan(start.left);
  expect((await readExit(exiting)).top).toBeCloseTo(start.top, 0);
  await seekExit(exiting, 499);
  const rightEdge = (await page.evaluate(() => innerWidth)) - 1;
  await expect.poll(async () => (await readExit(exiting)).left).toBeGreaterThanOrEqual(rightEdge);
  expect((await readExit(exiting)).top).toBeCloseTo(start.top, 0);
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
