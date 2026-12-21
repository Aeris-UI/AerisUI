import { AccessibilityScan } from './accessibility-scan';
import { expect, test } from './fixtures';

test('language example updates accessible names and preserves pagination', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/guides/i18n');
  const example = page.locator('app-language-example');
  await example.getByRole('button', { name: 'Next page' }).click();
  await example.getByRole('button', { name: 'Switch to German' }).click();
  const nav = example.getByRole('navigation', { name: 'Seitennavigation' });
  await expect(nav).toContainText('Seite 2 von 8');
  await expect(nav.locator('[aria-current="page"]')).toHaveAccessibleName('Seite 2');
  await expect(nav.getByRole('button', { name: 'Nächste Seite' })).toBeVisible();
  const audit = await new AccessibilityScan({ page }).include('app-language-example').analyze();
  expect(audit.violations).toEqual([]);
  await example.getByRole('button', { name: 'Switch to English' }).click();
  await expect(example.locator('[aria-current="page"]')).toHaveAccessibleName('Page 2');
  await expect(page.getByRole('heading', { name: 'Internationalization', level: 1 })).toBeVisible();
});

test('component API references render through Aeris Table without page overflow', async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  for (const path of ['input-text', 'button', 'navbar']) {
    await page.goto(`/components/${path}`);
    await page.getByRole('tab', { name: 'API', exact: true }).click();
    const panel = page.getByRole('tabpanel', { name: 'API', exact: true });
    const reference = panel.locator('app-reference-table').first();
    await expect(reference.locator('aeris-table table')).toHaveCount(1);
    await expect(reference.locator('thead th').first()).toContainText('Name');
    await expect(reference.locator('tbody tr').first()).toBeVisible();
    const viewport = reference.locator('.aeris-table__viewport');
    expect(await viewport.evaluate((element) => element.scrollWidth > element.clientWidth)).toBe(
      true,
    );
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(
      391,
    );
    await page.getByRole('tab', { name: 'Accessibility', exact: true }).click();
    const accessibility = page.getByRole('tabpanel', { name: 'Accessibility', exact: true });
    await expect(accessibility.locator('aeris-table table')).toHaveCount(1);
    await expect(accessibility.locator('aeris-table tbody tr').first()).toBeVisible();
  }
});

test.use({ baseURL: 'http://127.0.0.1:4301' });

test('quick links and Sidebar keep wrapped labels inset under every corner preset', async ({
  page,
}) => {
  await page.setViewportSize({ width: 1440, height: 1000 });
  await page.goto('/components/button');
  const navigation = page.getByRole('navigation', { name: 'Documentation', exact: true });
  const sidebarLink = navigation.locator('a[aria-current="page"]');
  await expect(sidebarLink).toHaveAccessibleName('Button');
  const tocLink = page.locator('app-page-toc:visible a').first();

  for (const preset of ['soft', 'rounded', 'pill']) {
    const appearance = page.getByRole('button', { name: /^Customize appearance\./ });
    await appearance.click();
    await page
      .getByRole('group', { name: 'Documentation corner style' })
      .getByRole('button', { name: new RegExp(`^${preset}\\b`, 'i') })
      .click();
    await appearance.click();
    await expect(page.locator('html')).toHaveAttribute('data-aeris-radius', preset);
    const item = sidebarLink.locator('.aeris-sidebar__item-content');
    for (const link of [tocLink, item]) {
      const padding = await link.evaluate((element) => {
        const style = getComputedStyle(element);
        return [parseFloat(style.paddingInlineStart), parseFloat(style.paddingInlineEnd)];
      });
      expect(padding.every((value) => value >= (preset === 'pill' ? 15 : 8))).toBe(true);
    }
  }

  // Exercise two-line labels without depending on the current section names.
  await sidebarLink.evaluate((element) => {
    element.style.inlineSize = '160px';
    const label = element.querySelector('.aeris-sidebar__label');
    if (!label) throw new Error('Expected Sidebar label.');
    label.textContent = 'Component navigation and keyboard behavior';
  });
  await tocLink.evaluate((element) => {
    element.style.inlineSize = '160px';
    element.textContent = 'Component navigation and keyboard behavior';
  });
  for (const direction of ['ltr', 'rtl']) {
    await page.locator('html').evaluate((element, direction) => {
      element.setAttribute('dir', direction);
    }, direction);
    for (const label of [sidebarLink.locator('.aeris-sidebar__label'), tocLink]) {
      const geometry = await label.evaluate((element) => {
        const range = document.createRange();
        range.selectNodeContents(element);
        const lines = Array.from(range.getClientRects());
        const item = element.closest('.aeris-sidebar__item') ?? element;
        const bounds = item.getBoundingClientRect();
        return {
          lines: lines.length,
          inset: Math.min(
            ...lines.map((line) => Math.min(line.left - bounds.left, bounds.right - line.right)),
          ),
          height: bounds.height,
          textHeight: range.getBoundingClientRect().height,
        };
      });
      expect(geometry.lines).toBeGreaterThan(1);
      expect(geometry.inset).toBeGreaterThanOrEqual(14);
      expect(geometry.height - geometry.textHeight).toBeGreaterThanOrEqual(10);
    }
  }
});

// Bound repeated touch scrolling per case without skipping any section or raising timeouts.
for (const { route, parts, tocLabel } of [
  { route: '/components/table', parts: 8, tocLabel: 'Table features on this page' },
  { route: '/components/tree-table', parts: 8, tocLabel: 'TreeTable features on this page' },
  { route: '/components/button', parts: 1, tocLabel: 'Button features on this page' },
  { route: '/guides/installation', parts: 1, tocLabel: 'Guide sections' },
]) {
  for (let part = 0; part < parts; part++) {
    test(`quick links follow every section on ${route} (${part + 1}/${parts})`, async ({
      page,
    }) => {
      await page.setViewportSize({ width: 1440, height: 1000 });
      await page.goto(route);
      if (route.startsWith('/components/')) {
        // Wait for an actionable feature panel, not just the initial route shell.
        await page.getByRole('tab', { name: 'Features', exact: true }).click();
      }
      const toc = page.getByRole('complementary', { name: tocLabel, exact: true });
      await expect(toc).toBeVisible();
      const links = toc.locator('a');
      const count = await links.count();
      expect(count).toBeGreaterThan(2);
      for (
        let index = Math.floor((count * part) / parts);
        index < Math.floor((count * (part + 1)) / parts);
        index++
      ) {
        const link = links.nth(index);
        await link.click();
        await expect
          .poll(() =>
            link.evaluate((element) => {
              const href = element.getAttribute('href');
              const target = href?.startsWith('#') ? document.getElementById(href.slice(1)) : null;
              const top = target?.getBoundingClientRect().top;
              return {
                targetInView:
                  href === '#'
                    ? window.scrollY === 0
                    : top !== undefined && top >= 0 && top < window.innerHeight,
                current: element.getAttribute('aria-current'),
                activeCount: element
                  .closest('app-page-toc')
                  ?.querySelectorAll('a[aria-current="location"]').length,
              };
            }),
          )
          .toEqual({ targetInView: true, current: 'location', activeCount: 1 });
      }
      await links.first().click();
      await expect(links.first()).toHaveAttribute('aria-current', 'location');
    });
  }
}

for (const { route, tocLabel } of [
  { route: '/components/table', tocLabel: 'Table features on this page' },
  { route: '/guides/installation', tocLabel: 'Guide sections' },
]) {
  test(`quick links track manual scrolling in both directions on ${route}`, async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 1000 });
    await page.goto(route);
    if (route.startsWith('/components/')) {
      await page.getByRole('tab', { name: 'Features', exact: true }).click();
    }
    const toc = page.getByRole('complementary', { name: tocLabel, exact: true });
    await expect(toc).toBeVisible();
    const destinations = await toc
      .locator('a[href]:not([href="#"])')
      .evaluateAll((links) => links.map((link) => link.getAttribute('href')));
    expect(destinations.length).toBeGreaterThan(2);
    for (const index of [Math.floor(destinations.length / 2), destinations.length - 1, 0]) {
      const destination = destinations[index];
      if (!destination) throw new Error('Expected a section quick link');
      await page.locator(destination).evaluate((element) => {
        element.scrollIntoView({ block: 'start', behavior: 'instant' });
        // Move past the section's scroll margin without activating its quick link.
        window.scrollBy({ top: 16, behavior: 'instant' });
      });
      await expect(toc.locator(`a[href="${destination}"]`)).toHaveAttribute(
        'aria-current',
        'location',
      );
      await expect(toc.locator('a[aria-current="location"]')).toHaveCount(1);
    }
  });
}

test('header appearance controls still restore native button focus after Escape', async ({
  page,
}) => {
  await page.goto('/components/button');
  const trigger = page.getByRole('button', { name: /^Customize appearance/ });
  await trigger.click();
  await expect(page.locator('.docs-appearance-menu')).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(page.locator('.docs-appearance-menu')).not.toBeVisible();
  await expect(trigger).toBeFocused();
});

test('appearance choices use Aeris Buttons and retain their projected mobile layout', async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/components/button');
  await page.getByRole('button', { name: /^Customize appearance/ }).click();
  const appearance = page.locator('.docs-appearance-menu');
  const choices = appearance.locator('.docs-palette-options button, .docs-choice-grid button');
  for (const button of await choices.all()) {
    await expect(button).toHaveClass(/aeris-button/);
  }
  const palette = appearance.locator('.docs-palette-option').first();
  const swatches = await palette.locator('.docs-palette-swatches').boundingBox();
  const copy = await palette.locator('.docs-palette-copy').boundingBox();
  if (!swatches || !copy) throw new Error('Expected palette preview and description.');
  expect(swatches.width).toBeGreaterThan(250);
  expect(copy.y).toBeGreaterThanOrEqual(swatches.y + swatches.height);
  const density = appearance.getByRole('group', { name: 'Documentation density', exact: true });
  const option = density.locator('.docs-choice-option').first();
  const preview = await option.locator('.docs-density-preview').boundingBox();
  const label = await option.locator('strong').boundingBox();
  if (!preview || !label) throw new Error('Expected density preview and label.');
  expect(label.y).toBeGreaterThanOrEqual(preview.y + preview.height);
  await density.getByRole('button', { name: /Compact/ }).click();
  await expect(density.getByRole('button', { name: /Compact/ })).toHaveAttribute(
    'aria-pressed',
    'true',
  );
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(391);
});

test('documentation uses one Sidebar and preserves native routes, categories and scroll position', async ({
  page,
}) => {
  await page.setViewportSize({ width: 1440, height: 1000 });
  await page.goto('/components/button');
  const navigation = page.getByRole('navigation', { name: 'Documentation', exact: true });
  await expect(navigation).toHaveCount(1);
  await expect(navigation.getByRole('link', { name: 'Button', exact: true })).toHaveAttribute(
    'aria-current',
    'page',
  );
  const form = navigation.getByRole('button', { name: /^Form \(/ });
  await form.click();
  const input = navigation.getByRole('link', { name: 'InputText', exact: true });
  await input.scrollIntoViewIfNeeded();
  const body = page.locator('app-docs-navigation .aeris-sidebar__body');
  const top = await body.evaluate((element) => element.scrollTop);
  await body.evaluate(
    (element) => ((element as HTMLElement).dataset['navigationIdentity'] = 'retained'),
  );
  await input.click();
  await expect(page).toHaveURL(/\/components\/input-text$/);
  await expect(input).toHaveAttribute('aria-current', 'page');
  await expect(body).toHaveAttribute('data-navigation-identity', 'retained');
  expect(await body.evaluate((element) => element.scrollTop)).toBeCloseTo(top, 0);
  expect(await input.evaluate((element) => getComputedStyle(element, '::before').width)).toBe(
    '2px',
  );
  await form.click();
  await expect(input).toHaveCount(0);
  await form.click();
  await expect(input).toHaveAttribute('aria-current', 'page');
  await expect(navigation.getByRole('link', { name: /^All components/ })).toBeVisible();
  const accessibility = await new AccessibilityScan({ page })
    .include('app-docs-navigation')
    .analyze();
  expect(accessibility.violations).toEqual([]);
});

test('documentation mobile navigation keeps disclosures open, closes on navigation and restores focus', async ({
  page,
  isMobile,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/components/button');
  const launcher = page.getByRole('button', { name: 'Open documentation navigation', exact: true });
  await expect(page.getByRole('navigation', { name: 'Documentation', exact: true })).toHaveCount(0);
  await expect(launcher).not.toHaveAttribute('aria-controls');
  if (isMobile) await launcher.tap();
  else await launcher.click();
  const dialog = page.getByRole('dialog', { name: 'Documentation', exact: true });
  await expect(dialog).toBeVisible();
  const navigation = dialog.getByRole('navigation', { name: 'Documentation', exact: true });
  await expect(navigation).toHaveCount(1);
  const navigationId = await navigation.getAttribute('id');
  expect(navigationId).toBeTruthy();
  await expect(page.locator('[data-docs-menu]')).toHaveAttribute(
    'aria-controls',
    navigationId ?? '',
  );
  const group = dialog.getByRole('button', { name: /^Getting started \(/ });
  await group.click();
  await expect(group).toHaveAttribute('aria-expanded', 'true');
  await expect(dialog).toBeVisible();
  await dialog.getByRole('link', { name: 'Installation', exact: true }).click();
  await expect(page).toHaveURL(/\/guides\/installation$/);
  await expect(dialog).not.toBeVisible();
  await expect(launcher).toBeFocused();
  await expect(launcher).not.toHaveAttribute('aria-controls');
  expect(await page.evaluate(() => document.body.style.overflow)).not.toBe('hidden');
  await launcher.click();
  await expect(dialog.getByRole('link', { name: 'Installation', exact: true })).toHaveAttribute(
    'aria-current',
    'page',
  );
  const accessibility = await new AccessibilityScan({ page })
    .include('.aeris-drawer__panel[aria-label="Documentation"]')
    .analyze();
  expect(accessibility.violations).toEqual([]);
  await dialog.getByRole('button', { name: 'Close documentation navigation', exact: true }).click();
  await expect(dialog).not.toBeVisible();
  await expect(launcher).toBeFocused();
});

test('documentation navigation shares the header breakpoint and survives RTL and responsive transitions', async ({
  page,
}) => {
  await page.setViewportSize({ width: 1040, height: 900 });
  await page.goto('/components/button');
  const launcher = page.getByRole('button', { name: 'Open documentation navigation', exact: true });
  await launcher.click();
  const dialog = page.getByRole('dialog', { name: 'Documentation', exact: true });
  await expect(dialog).toBeVisible();
  await page.setViewportSize({ width: 1050, height: 900 });
  await expect(dialog).toBeVisible();
  await expect
    .poll(() => dialog.evaluate((element) => element.contains(document.activeElement)))
    .toBe(true);
  await page.evaluate(() => (document.documentElement.dir = 'rtl'));
  await expect(dialog).toHaveAttribute('data-position', 'right');
  await page.setViewportSize({ width: 1440, height: 1000 });
  await expect(dialog).toHaveCount(0);
  const navigation = page.getByRole('navigation', { name: 'Documentation', exact: true });
  await expect(navigation).toHaveCount(1);
  await expect(navigation).toBeVisible();
  expect(await page.evaluate(() => document.body.style.overflow)).not.toBe('hidden');
  await navigation.getByRole('link', { name: 'Button', exact: true }).focus();
  await expect(navigation.getByRole('link', { name: 'Button', exact: true })).toBeFocused();
  await page.setViewportSize({ width: 390, height: 844 });
  await expect(launcher).toBeVisible();
  await expect(launcher).toBeFocused();
  await launcher.click();
  await expect(dialog).toBeVisible();
  await dialog.getByRole('button', { name: 'Close documentation navigation', exact: true }).click();
  await expect(dialog).not.toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(390);
});

test('the navigation breakpoint transfers only sidebar focus to the launcher', async ({
  page,
  browserName,
}) => {
  if (browserName === 'webkit') {
    // Reproduce WebKit applying the media query before delivering window resize.
    await page.addInitScript(() => {
      window.addEventListener('resize', (event) => event.stopImmediatePropagation(), true);
    });
  }
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/components/button');
  const navigation = page.getByRole('navigation', { name: 'Documentation', exact: true });
  const link = navigation.getByRole('link', { name: 'Button', exact: true });
  const launcher = page.getByRole('button', { name: 'Open documentation navigation', exact: true });
  await link.focus();
  await expect(link).toBeFocused();
  await page.setViewportSize({ width: 390, height: 844 });
  await expect(navigation).toHaveCount(0);
  await expect(launcher).toBeFocused();
  if (test.info().project.name === 'mobile-webkit') {
    await test.info().attach('mobile-navigation-focus', {
      body: await page.screenshot(),
      contentType: 'image/png',
    });
  }

  await page.setViewportSize({ width: 1440, height: 900 });
  await expect(navigation).toBeVisible();
  const search = page.getByRole('button', { name: 'Search documentation', exact: true });
  await search.focus();
  await expect(search).toBeFocused();
  await page.setViewportSize({ width: 390, height: 844 });
  await expect(navigation).toHaveCount(0);
  await expect(search).toBeFocused();
});

test('landing page has no desktop sidebar but retains mobile documentation navigation', async ({
  page,
}) => {
  await page.setViewportSize({ width: 1440, height: 1000 });
  await page.goto('/');
  await expect(page.getByRole('navigation', { name: 'Documentation', exact: true })).toHaveCount(0);
  await page.setViewportSize({ width: 390, height: 844 });
  await page.getByRole('button', { name: 'Open documentation navigation', exact: true }).click();
  const dialog = page.getByRole('dialog', { name: 'Documentation', exact: true });
  await expect(dialog).toBeVisible();
  await dialog.getByRole('link', { name: 'All components', exact: false }).click();
  await expect(page).toHaveURL(/\/components$/);
  await expect(dialog).not.toBeVisible();
});
