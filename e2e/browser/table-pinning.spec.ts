import { AccessibilityScan } from './accessibility-scan';
import { type Locator } from '@playwright/test';
import { expect, test } from './fixtures';

test.use({ baseURL: 'http://127.0.0.1:4301' });

async function bounds(locator: Locator) {
  return locator.evaluate((element) => {
    const box = element.getBoundingClientRect();
    return { left: box.left, right: box.right, top: box.top, bottom: box.bottom, width: box.width };
  });
}

for (const component of ['table', 'tree-table']) {
  test(`${component} measures sticky header and filter offsets`, async ({ page }) => {
    await page.setViewportSize({ width: 1160, height: 900 });
    await page.goto(`/components/${component}`);
    const example = page.locator(`#${component}-sticky-headers`);
    const viewport = example.locator('[data-sticky-header]');
    const header = viewport.locator('thead tr').first().locator('th').first();
    const filter = viewport.locator('thead tr').nth(1).locator('th').first();
    await viewport.scrollIntoViewIfNeeded();
    expect((await bounds(viewport.locator('tbody tr').first())).top).toBeGreaterThanOrEqual(
      (await bounds(filter)).bottom - 1,
    );
    await viewport.evaluate((element) => {
      element.scrollTop = 200;
    });
    await expect
      .poll(async () => Math.abs((await bounds(header)).top - (await bounds(viewport)).top))
      .toBeLessThan(2);
    await expect
      .poll(async () => Math.abs((await bounds(filter)).top - (await bounds(header)).bottom))
      .toBeLessThan(2);
    await header.evaluate((element) => {
      element.style.height = '90px';
    });
    await expect
      .poll(async () => (await bounds(header)).bottom - (await bounds(header)).top)
      .toBeGreaterThan(85);
    await expect
      .poll(async () => Math.abs((await bounds(filter)).top - (await bounds(header)).bottom))
      .toBeLessThan(2);
    await example.getByRole('button', { name: 'Sticky headers: on', exact: true }).click();
    await expect(viewport).toHaveAttribute('data-sticky-header', 'false');
    expect((await bounds(header)).top).toBeLessThan((await bounds(viewport)).top - 30);
    await example.getByRole('button', { name: 'Sticky headers: off', exact: true }).click();
    await expect
      .poll(async () => Math.abs((await bounds(header)).top - (await bounds(viewport)).top))
      .toBeLessThan(2);
    expect(
      (await new AccessibilityScan({ page }).include(`#${component}-sticky-headers`).analyze()).violations,
    ).toEqual([]);
    await viewport.evaluate((element) => {
      element.style.maxHeight = '100px';
    });
    await expect(viewport).toHaveAttribute('data-pin-header-disabled', '');
    await expect
      .poll(async () => (await bounds(header)).top - (await bounds(viewport)).top)
      .toBeLessThan(-30);
  });

  test(`${component} combines row and column pins with editing and resizing`, async ({ page }) => {
    await page.setViewportSize({ width: 1160, height: 900 });
    await page.goto(`/components/${component}`);
    const example = page.locator(`#${component}-combined-pinning`);
    const viewport = example.locator('[data-sticky-header]');
    const row = viewport.locator('tr[data-row-key="pin-3"]');
    const name = row.locator('td[data-field="name"]');
    const status = row.locator('td[data-field="status"]');
    const bottom = viewport.locator('tr[data-row-key="pin-18"] td[data-field="name"]');
    const filter = viewport.locator('thead tr').nth(1).locator('th').first();
    const nameHeader = viewport.locator('thead tr').first().locator('th[data-field="name"]');
    const unpinnedHeader = viewport.locator('thead tr').first().locator('th[data-field="details"]');
    await viewport.scrollIntoViewIfNeeded();
    expect(await viewport.evaluate((element) => element.scrollWidth > element.clientWidth)).toBe(
      true,
    );
    await expect(viewport).not.toHaveAttribute('data-pin-block-disabled');
    await expect(viewport).not.toHaveAttribute('data-pin-inline-disabled');
    await viewport.evaluate((element) => {
      element.scrollTop = 220;
      element.scrollLeft = 260;
    });
    expect(
      await nameHeader.evaluate((element) => Number(getComputedStyle(element).zIndex)),
    ).toBeGreaterThan(
      await unpinnedHeader.evaluate((element) => Number(getComputedStyle(element).zIndex)),
    );
    await expect
      .poll(async () => Math.abs((await bounds(name)).left - (await bounds(viewport)).left))
      .toBeLessThan(2);
    await expect
      .poll(async () => Math.abs((await bounds(name)).top - (await bounds(filter)).bottom))
      .toBeLessThan(2);
    await expect
      .poll(async () =>
        Math.abs(
          (await bounds(status)).right -
            (await viewport.evaluate(
              (element) => element.getBoundingClientRect().left + element.clientWidth,
            )),
        ),
      )
      .toBeLessThan(2);
    await expect
      .poll(async () =>
        Math.abs(
          (await bounds(bottom)).bottom -
            (await viewport.evaluate(
              (element) => element.getBoundingClientRect().top + element.clientHeight,
            )),
        ),
      )
      .toBeLessThan(2);
    expect(await name.evaluate((element) => getComputedStyle(element).backgroundColor)).not.toBe(
      'rgba(0, 0, 0, 0)',
    );
    expect(
      await name.evaluate((element) => {
        const context = document.createElement('canvas').getContext('2d');
        if (!context) return 0;
        context.fillStyle = getComputedStyle(element).backgroundColor;
        context.fillRect(0, 0, 1, 1);
        return context.getImageData(0, 0, 1, 1).data[3];
      }),
    ).toBe(255);
    await name.dblclick();
    const editor = example.getByRole('textbox', { name: 'Edit Name', exact: true });
    await expect(editor).toBeFocused();
    await editor.fill('Pinned edit');
    await editor.press('Enter');
    await expect(name).toHaveText('Pinned edit');
    const before = (await bounds(nameHeader)).width;
    await nameHeader.getByRole('separator').press('ArrowRight');
    await expect.poll(async () => (await bounds(nameHeader)).width).toBeGreaterThan(before + 5);
    await expect
      .poll(async () => Math.abs((await bounds(name)).left - (await bounds(viewport)).left))
      .toBeLessThan(2);
    expect(
      (await new AccessibilityScan({ page }).include(`#${component}-combined-pinning`).analyze())
        .violations,
    ).toEqual([]);
  });

  test(`${component} resizes and reorders columns by keyboard in LTR and RTL`, async ({ page }) => {
    await page.setViewportSize({ width: 1160, height: 900 });
    await page.goto(`/components/${component}`);
    const viewport = page.locator(`#${component}-combined-pinning [data-sticky-header]`);
    const headers = viewport.locator('thead tr:first-child th[data-field]');
    const team = headers.filter({ hasText: 'Team' });
    const details = headers.filter({ hasText: 'Details' });
    const teamLabel = team.getByText('Team', { exact: true });
    const originalOrder = ['name', 'team', 'details', 'status'];
    const columnOrder = () =>
      headers.evaluateAll((elements) =>
        elements.map((element) => element.getAttribute('data-field')),
      );
    const widths = () =>
      Promise.all([team, details].map(async (header) => (await bounds(header)).width));

    await expect(headers).toHaveCount(4);
    await expect.poll(columnOrder).toEqual(originalOrder);

    for (const direction of ['ltr', 'rtl'] as const) {
      await page
        .locator('html')
        .evaluate((root, value) => root.setAttribute('dir', value), direction);
      await expect(team).toHaveCSS('direction', direction);
      await teamLabel.press(direction === 'ltr' ? 'Alt+ArrowLeft' : 'Alt+ArrowRight');
      await expect.poll(columnOrder).toEqual(originalOrder);

      const [teamBefore, detailsBefore] = await widths();
      await team.getByRole('separator').press(direction === 'ltr' ? 'ArrowRight' : 'ArrowLeft');
      await expect.poll(async () => (await bounds(team)).width).toBeGreaterThan(teamBefore + 5);
      const [teamAfter, detailsAfter] = await widths();
      expect(detailsAfter).toBeLessThan(detailsBefore - 5);
      expect(Math.abs(teamAfter + detailsAfter - teamBefore - detailsBefore)).toBeLessThan(2);

      await teamLabel.press(direction === 'ltr' ? 'Alt+ArrowRight' : 'Alt+ArrowLeft');
      await expect.poll(columnOrder).toEqual(['name', 'details', 'team', 'status']);
      await teamLabel.press(direction === 'ltr' ? 'Alt+ArrowLeft' : 'Alt+ArrowRight');
      await expect.poll(columnOrder).toEqual(originalOrder);
    }
  });

  test(`${component} preserves pinned branches and logical RTL columns`, async ({ page }) => {
    await page.setViewportSize({ width: 1160, height: 900 });
    await page.goto(`/components/${component}`);
    const viewport = page.locator(`#${component}-combined-pinning [data-sticky-header]`);
    const row = viewport.locator('tr[data-row-key="pin-3"]');
    const name = row.locator('td[data-field="name"]');
    const status = row.locator('td[data-field="status"]');
    await viewport.scrollIntoViewIfNeeded();
    await viewport.evaluate((element) => {
      element.scrollTop = 220;
      element.scrollLeft = 260;
    });
    const nameHeader = viewport.locator('thead tr').first().locator('th[data-field="name"]');
    const before = (await bounds(nameHeader)).width;
    await nameHeader.getByRole('separator').press('ArrowRight');
    await expect.poll(async () => (await bounds(nameHeader)).width).toBeGreaterThan(before + 5);
    if (component === 'tree-table') {
      await expect(viewport.locator('tr[data-pinned-row="top"]')).toHaveCount(3);
      await name.locator('button[aria-expanded]').click();
      await expect(viewport.locator('tr[data-pinned-row="top"]')).toHaveCount(1);
      await name.locator('button[aria-expanded]').click();
      await expect(viewport.locator('tr[data-pinned-row="top"]')).toHaveCount(3);
    }
    await page.locator('html').evaluate((element) => element.setAttribute('dir', 'rtl'));
    await viewport.evaluate((element) => {
      element.scrollLeft = -260;
    });
    await expect
      .poll(async () =>
        Math.abs(
          (await bounds(name)).right -
            (await viewport.evaluate(
              (element) =>
                element.getBoundingClientRect().left + element.clientLeft + element.clientWidth,
            )),
        ),
      )
      .toBeLessThan(2);
    await expect
      .poll(async () =>
        Math.abs(
          (await bounds(status)).left -
            (await viewport.evaluate(
              (element) => element.getBoundingClientRect().left + element.clientLeft,
            )),
        ),
      )
      .toBeLessThan(2);
    expect(
      (await new AccessibilityScan({ page }).include(`#${component}-combined-pinning`).analyze())
        .violations,
    ).toEqual([]);
  });

  test(`${component} adapts pinning to theme and density presets`, async ({ page }, testInfo) => {
    await page.setViewportSize({ width: 1160, height: 900 });
    await page.goto(`/components/${component}`);
    const example = page.locator(`#${component}-combined-pinning`);
    const viewport = example.locator('[data-sticky-header]');
    const name = viewport
      .locator('tbody tr[data-pinned-row="top"]')
      .first()
      .locator('td[data-field="name"]');
    const filter = viewport.locator('thead tr').nth(1).locator('th').first();
    await viewport.scrollIntoViewIfNeeded();
    await page.getByRole('button', { name: 'Switch to dark theme', exact: true }).click();
    await expect(page.locator('html')).toHaveAttribute('data-aeris-theme', 'dark');
    await page.locator('html').evaluate((element) => element.setAttribute('dir', 'rtl'));
    await viewport.evaluate((element) => {
      element.scrollTop = 220;
      element.scrollLeft = -260;
    });
    for (const [density, radius] of [
      ['compact', 'soft'],
      ['comfortable', 'pill'],
    ] as const) {
      await example.evaluate(
        (element, preset) => {
          element.setAttribute('data-aeris-density', preset[0]);
          element.setAttribute('data-aeris-radius', preset[1]);
        },
        [density, radius],
      );
      await expect
        .poll(async () => Math.abs((await bounds(name)).top - (await bounds(filter)).bottom))
        .toBeLessThan(2);
    }
    await viewport.screenshot({ path: testInfo.outputPath('pinning-dark-rtl.png') });
    expect(
      (await new AccessibilityScan({ page }).include(`#${component}-combined-pinning`).analyze())
        .violations,
    ).toEqual([]);
  });

  test(`${component} falls back safely in constrained viewports`, async ({ page }) => {
    await page.setViewportSize({ width: 1160, height: 900 });
    await page.goto(`/components/${component}`);
    const viewport = page.locator(`#${component}-combined-pinning [data-sticky-header]`);
    const name = viewport
      .locator('tbody tr[data-pinned-row="top"]')
      .first()
      .locator('td[data-field="name"]');
    await viewport.scrollIntoViewIfNeeded();
    await page.getByRole('button', { name: 'Switch to dark theme', exact: true }).click();
    await expect(page.locator('html')).toHaveAttribute('data-aeris-theme', 'dark');
    await page.locator(`#${component}-combined-pinning`).evaluate((element) => {
      element.setAttribute('data-aeris-density', 'comfortable');
      element.setAttribute('data-aeris-radius', 'pill');
    });
    await page.locator('html').evaluate((element) => element.setAttribute('dir', 'rtl'));
    await viewport.evaluate((element) => {
      element.style.maxHeight = '130px';
    });
    await expect(viewport).toHaveAttribute('data-pin-block-disabled', '');
    await expect.poll(() => name.evaluate((element) => getComputedStyle(element).top)).toBe('auto');
    await page.setViewportSize({ width: 320, height: 740 });
    await expect(viewport).toHaveAttribute('data-pin-inline-disabled', '');
    expect(await viewport.evaluate((element) => element.scrollWidth > element.clientWidth)).toBe(
      true,
    );
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1)).toBe(
      true,
    );
  });
}

for (const component of ['table', 'tree-table']) {
  test(`${component} reveals partially clipped editable cells on Tab`, async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 840 });
    await page.goto('/components/' + component);
    const example = page.locator('#' + component + '-combined-pinning');
    const viewport = example.locator('[data-sticky-header]');
    const fields = viewport.locator('td[data-editable]');
    await fields.first().focus();
    await page.keyboard.press('Tab');
    await expect(fields.nth(1)).toBeFocused();
    await expect.poll(() => fields.nth(1).evaluate(cell => {
      const rect = cell.getBoundingClientRect();
      const middle = document.elementFromPoint(rect.x + rect.width / 2, rect.y + rect.height / 2);
      return cell.contains(middle);
    })).toBe(true);
  });
}
