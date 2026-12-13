import type { Page } from '@playwright/test';
import { aerisContrastRatio } from '../../projects/aeris-ui/theme-builder/aeris-color';
import { expect, test } from './fixtures';

const densities = [
  ['compact', 4.5, 11.5, 16, 22, 12],
  ['medium', 6, 14, 20, 28, 16],
  ['comfortable', 7.5, 16.5, 24, 34, 20],
] as const;

for (const [route, selector, paddingRole] of [
  ['toolbar', '#toolbar-basic .aeris-toolbar__content', 'chrome'],
  ['menu', '#menu-basic .aeris-menu__panel', 'chrome'],
  ['card', '#card-basic [preview] .aeris-card__body', 'content'],
  ['panel', '#panel-basic .aeris-panel__content', 'content'],
] as const) {
  test(`${route} surfaces share density-aware geometry and keep local overrides`, async ({
    page,
  }) => {
    await page.goto(`/components/${route}`);
    const target = page.locator(selector).first();
    await expect(target).toBeVisible();
    for (const [density, chrome, small, medium, large, gap] of densities) {
      // Use a nested density boundary to exercise inheritance, not only the root preset.
      await target.evaluate(
        (element, density) =>
          element
            .closest('app-form-demo, app-button-demo')
            ?.setAttribute('data-aeris-density', density),
        density,
      );
      await expect(target).toHaveCSS(
        'padding-left',
        `${paddingRole === 'chrome' ? chrome : medium}px`,
      );
      await expect(target).toHaveCSS(
        'padding-right',
        `${paddingRole === 'chrome' ? chrome : medium}px`,
      );
      if (route === 'card') {
        await expect(target).toHaveCSS('gap', `${gap}px`);
        const card = target.locator('..');
        await card.evaluate((element) => element.setAttribute('data-padding', 'sm'));
        await expect(target).toHaveCSS('padding-left', `${small}px`);
        await card.evaluate((element) => element.setAttribute('data-padding', 'lg'));
        await expect(target).toHaveCSS('padding-left', `${large}px`);
        await card.evaluate((element) => element.setAttribute('data-padding', 'md'));
      }
    }
    if (route === 'toolbar') {
      await target.evaluate((element) =>
        element
          .closest<HTMLElement>('aeris-toolbar')
          ?.style.setProperty('--aeris-toolbar-padding-inline', '23px'),
      );
      await expect(target).toHaveCSS('padding-left', '23px');
      await expect(target).toHaveCSS('padding-right', '23px');
    }
    await page.locator('html').evaluate((element) => element.setAttribute('dir', 'rtl'));
    const box = await target.boundingBox();
    expect(box?.width).toBeGreaterThan(0);
    await page.setViewportSize({ width: 320, height: 800 });
    await expect
      .poll(() =>
        target.evaluate((element) => {
          const bounds = element.getBoundingClientRect();
          return (
            bounds.left >= 0 &&
            bounds.right <= innerWidth &&
            element.scrollWidth <= element.clientWidth + 1
          );
        }),
      )
      .toBe(true);
    await page.setViewportSize({ width: 1280, height: 900 });
  });
}

for (const [route, selector] of [
  ['input-text', '.aeris-input-text--sm'],
  ['select', '.aeris-select[data-size="sm"] .aeris-select__trigger'],
  ['auto-complete', '.aeris-auto-complete[data-size="sm"] .aeris-auto-complete__input'],
  ['tree-select', '.aeris-tree-select[data-size="sm"] .aeris-tree-select__trigger'],
  ['cascade-select', '.aeris-cascade-select[data-size="sm"] .aeris-cascade-select__trigger'],
  ['date-picker', '.aeris-date-picker[data-size="sm"] .aeris-date-picker__trigger'],
]) {
  test(`${route} small fields share height and padding across densities`, async ({ page }) => {
    await page.goto(`/components/${route}`);
    const input = page.locator(`main ${selector}`).first();
    await expect(input).toBeVisible();
    for (const [density, padding, height] of [
      ['compact', 8.5, 28],
      ['medium', 10.2, 34],
      ['comfortable', 11.9, 42],
    ] as const) {
      await input.evaluate(
        (element, density) =>
          element.closest('app-form-demo')?.setAttribute('data-aeris-density', density),
        density,
      );
      await expect(input).toHaveCSS('padding-left', `${padding}px`);
      await expect(input).toHaveCSS('min-height', `${height}px`);
    }
  });
}

for (const [route, selector] of [
  ['input-group', '.aeris-input-text'],
  ['icon-field', '.aeris-input-text'],
  [
    'input-number',
    '.aeris-input-number[data-disabled] :is(input, button), .aeris-input-number__input[readonly]',
  ],
  ['slider', '.aeris-slider__thumb'],
  ['multi-select', '.aeris-multi-select__trigger'],
  ['input-mask', '.aeris-input-mask__input'],
  ['input-otp', '.aeris-input-otp__slot'],
  ['password', 'input'],
  ['auto-complete', '.aeris-auto-complete__input'],
  ['color-picker', '.aeris-color-picker__trigger'],
]) {
  test(`${route} applies the disabled token once and keeps read-only text legible`, async ({
    page,
  }) => {
    await page.goto(`/components/${route}`);
    const fields = page.locator('main [preview]').locator(selector);
    // MultiSelect is an ARIA combobox. ColorPicker also locks its button when read-only.
    const disabled = fields
      .and(page.locator(':is(:disabled, [aria-disabled="true"]):not([data-readonly] *)'))
      .filter({ visible: true });
    await expect(disabled.first()).toBeVisible();
    await page
      .locator('main')
      .evaluate((main) => main.style.setProperty('--aeris-disabled-opacity', '0.65'));
    for (const [controls, expectedOpacity, cursor] of [
      [disabled, 0.65, 'not-allowed'],
      [
        fields
          .and(
            page.locator(
              '[readonly]:enabled, [aria-readonly="true"], [data-readonly] .aeris-color-picker__trigger',
            ),
          )
          .filter({ visible: true }),
        1,
        'default',
      ],
    ] as const) {
      const states = await controls.evaluateAll((nodes) =>
        nodes.map((node) => {
          let opacity = 1;
          for (let e: Element | null = node; e; e = e.parentElement) {
            opacity *= Number(getComputedStyle(e).opacity);
          }
          return { opacity, cursor: getComputedStyle(node).cursor };
        }),
      );
      for (const state of states) {
        expect(state.opacity).toBeCloseTo(expectedOpacity);
        expect(state.cursor).toBe(cursor);
      }
    }
  });
}

const fieldHeights = {
  compact: [24, 28, 34, 42],
  medium: [28, 34, 42, 50],
  comfortable: [36, 42, 50, 58],
};

const sizedControls = [
  ['button', '#feature-sizes [preview] .aeris-button'],
  ['split-button', '#split-sizes [preview] .aeris-split-button__control'],
  ['input-text', '#input-sizes [preview] .aeris-input-text'],
  ['input-mask', '#mask-sizes [preview] .aeris-input-mask__input'],
  ['input-number', '#number-sizes [preview] .aeris-input-number__field'],
  ['input-otp', '#otp-sizes [preview] .aeris-input-otp__slot:first-child'],
  ['input-group', '#input-group-sizes [preview] .aeris-input-group'],
  ['icon-field', '#icon-field-sizes [preview] .aeris-icon-field'],
  ['multi-select', '#multi-select-sizes [preview] .aeris-multi-select__trigger'],
  ['password', '#password-sizes [preview] input[type=password]'],
  ['color-picker', '#color-picker-sizes [preview] .aeris-color-picker__trigger'],
  [
    'select',
    '#select-native-sizes [preview] select:is(#native-xs, #native-sm, #native-md, #native-lg)',
  ],
  ['select', '#select-sizes [preview] .aeris-select__trigger'],
  ['tree-select', '#tree-select-sizes [preview] .aeris-tree-select__trigger'],
  ['auto-complete', '#autocomplete-sizes [preview] .aeris-auto-complete__control'],
  ['cascade-select', '#cascade-sizes [preview] .aeris-cascade-select__trigger'],
  ['date-picker', '#date-picker-sizes [preview] .aeris-date-picker__trigger'],
] as const;

for (const [route, selector] of sizedControls) {
  const control = selector.startsWith('#select-native') ? 'native select' : route;
  test(`${control} renders the four single-line control heights`, async ({ page }) => {
    await page.goto(`/components/${route}`);
    const controls = page.locator(selector);
    await expect(controls).toHaveCount(4);
    for (const [density, heights] of Object.entries(fieldHeights)) {
      await page.locator('main').evaluate((main, value) => {
        main.setAttribute('data-aeris-density', value);
      }, density);
      expect(
        await controls.evaluateAll((nodes) =>
          nodes.map((node) => node.getBoundingClientRect().height),
        ),
        density,
      ).toEqual(heights);
    }

    // A scope inside the density boundary must resolve both the base and the override.
    await controls.first().evaluate((el) => {
      const scope = el.closest<HTMLElement>('[preview]');
      if (!scope) throw new Error('Missing control preview');
      scope.style.setProperty('--aeris-control-height', '48px');
      scope.style.setProperty('--aeris-control-height-sm', '43px');
    });
    expect(
      await controls.evaluateAll((nodes) =>
        nodes.map((node) => node.getBoundingClientRect().height),
      ),
    ).toEqual([34, 43, 48, 56]);
  });

  test(`${control} respects local touch minimums without shrinking larger sizes`, async ({
    createContext,
    baseURL,
  }) => {
    const context = await createContext({
      baseURL,
      hasTouch: true,
      viewport: { width: 375, height: 812 },
    });
    const page = await context.newPage();
    await page.goto(`/components/${route}`);
    const controls = page.locator(selector);
    await expect(controls).toHaveCount(4);
    await page
      .locator('main')
      .evaluate((main) => main.setAttribute('data-aeris-density', 'comfortable'));
    const heights = () =>
      controls.evaluateAll((nodes) => nodes.map((node) => node.getBoundingClientRect().height));
    expect(await heights()).toEqual([44, 44, 50, 58]);
    await page.locator('main').evaluate((main) => {
      main.removeAttribute('data-aeris-density');
      main.style.setProperty('--aeris-control-height', '50px');
      main.style.setProperty('--aeris-touch-target-size', '52px');
    });
    expect(await heights()).toEqual([52, 52, 52, 58]);
  });
}

for (const [route, selector] of [
  ['checkbox', '#checkbox-sizes [preview] .aeris-checkbox'],
  ['radio-button', '#radio-sizes [preview] .aeris-radio'],
  ['toggle-switch', '#toggle-switch-sizes [preview] .aeris-toggle-switch'],
]) {
  test(`${route} aligns with the choice row scale`, async ({ page }) => {
    await page.goto(`/components/${route}`);
    const rows = page.locator(selector);
    await expect(rows).toHaveCount(4);
    expect(
      await rows.evaluateAll((nodes) => nodes.map((node) => node.getBoundingClientRect().height)),
    ).toEqual([24, 28, 32, 36]);
  });
}

test('stacked add-ons leave room for editing in narrow containers', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 720 });
  await page.goto('/components/input-group');
  const field = page.locator('#stacked-addons');
  await field.fill('aeris-ui');
  for (const density of ['medium', 'comfortable']) {
    await page.locator('main').evaluate((main, value) => {
      main.setAttribute('data-aeris-density', value);
    }, density);
    const bounds = await field.evaluate((input: HTMLInputElement) => {
      const group = input.closest('aeris-input-group');
      if (!group) throw new Error('Expected a stacked input group');
      return [
        input.scrollWidth - input.clientWidth,
        group.scrollWidth - group.clientWidth,
        group.clientHeight - input.offsetHeight,
      ];
    });
    expect(bounds, density).toEqual([0, 0, 0]);
  }
});

test('comparison states fit a narrow example without horizontal overflow', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 780 });
  await page.goto('/components/compare');
  const preview = page.locator('#compare-states [preview]');
  await expect(preview).toBeVisible();
  expect(await preview.evaluate((node) => node.scrollWidth - node.clientWidth)).toBe(0);
});

const selectedControls = [
  ['toolbar', '.aeris-toolbar__item[data-pressed]'],
  ['paginator', 'button[aria-current="page"]'],
  ['chip', '.aeris-chip-group__chip[data-selected]'],
  ['code-block', 'aeris-code-block button[aria-selected="true"]'],
  ['color-picker', '.aeris-color-picker__formats button[aria-pressed="true"]'],
] as const;

async function selectedControl(page: Page, route: string, selector: string) {
  if (route === 'color-picker') {
    await page.locator('main [preview] .aeris-color-picker__trigger').first().click();
  }
  const selected = page.locator(`${selector}:visible`).first();
  await expect(selected).toBeVisible();
  return selected;
}

for (const [route, selector] of selectedControls) {
  test(`${route} keeps the selected foreground and fill together on hover`, async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto(`/components/${route}`);
    const selected = await selectedControl(page, route, selector);
    // Contrasting local tokens catch both hard-coded colors and reversed foregrounds.
    await selected.evaluate((item) => {
      item.style.setProperty('--aeris-primary', 'rgb(12, 42, 63)');
      item.style.setProperty('--aeris-on-primary', 'rgb(252, 249, 247)');
    });
    await expect(selected).toHaveCSS('background-color', 'rgb(12, 42, 63)');
    await expect(selected).toHaveCSS('color', 'rgb(252, 249, 247)');
    await selected.hover();
    await expect(selected).toHaveCSS('background-color', 'rgb(12, 42, 63)');
    await expect(selected).toHaveCSS('color', 'rgb(252, 249, 247)');
  });
}

for (const palette of ['monochrome', 'earth', 'coastal', 'orchid']) {
  test(`${palette} dark selected controls keep readable text on hover`, async ({
    page,
    browserName,
  }) => {
    test.skip(
      browserName !== 'chromium' && palette !== 'monochrome',
      'Run the full palette matrix once.',
    );
    await page.addInitScript((palette) => {
      localStorage.setItem('aeris-docs-palette', palette);
      localStorage.setItem('aeris-ui-theme-mode', 'dark');
    }, palette);
    for (const [route, selector] of [
      ...selectedControls,
      ['tabs', 'aeris-tabs[data-variant="pill"] button[aria-selected="true"]'],
    ]) {
      await test.step(route, async () => {
        await page.goto(`/components/${route}`);
        await expect(page.locator('html')).toHaveAttribute('data-aeris-theme', 'dark');
        const selected = await selectedControl(page, route, selector);
        const colors = () =>
          selected.evaluate((element) => {
            // Pill tabs draw the fill on the moving indicator behind the label.
            const indicator = element
              .closest('aeris-tabs[data-variant="pill"]')
              ?.querySelector('.aeris-tabs__indicator');
            return {
              text: getComputedStyle(element).color,
              fill: getComputedStyle(indicator ?? element).backgroundColor,
            };
          });
        const normal = await colors();
        expect(aerisContrastRatio(normal.text, normal.fill)).toBeGreaterThanOrEqual(4.5);
        await selected.hover();
        expect(await colors()).toEqual(normal);
      });
    }
  });
}

test('long labels, errors and add-ons stay inside narrow forms', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 720 });
  const longText = 'Benachrichtigungseinstellungen ' + 'x'.repeat(80);
  for (const [route, selector] of [
    ['form-field', '.aeris-form-field__label, .aeris-form-field__hint, .aeris-form-field__error'],
    ['button-group', 'aeris-button:first-child .aeris-button__content'],
    ['input-group', 'span.aeris-input-group__addon, .aeris-button__content'],
  ]) {
    await page.goto(`/components/${route}`);
    const previews = page.locator('main [preview]');
    await expect(previews.first()).toBeVisible();
    const labels = previews.locator(selector).filter({ visible: true });
    await expect(labels.first()).toBeVisible();
    await labels.evaluateAll((nodes, text) => {
      for (const node of nodes) node.textContent = text;
    }, longText);
    expect(
      await previews.evaluateAll((nodes) =>
        nodes
          .filter((node) => node.scrollWidth > node.clientWidth + 1)
          .map((node) => node.closest('[id]')?.id),
      ),
    ).toEqual([]);
  }
});

for (const route of [
  'button-group',
  'cascade-select',
  'color-picker',
  'input-group',
  'split-button',
  'toolbar',
]) {
  test(`${route} reflows at narrow widths and with enlarged text`, async ({ page }) => {
    await page.setViewportSize({ width: 640, height: 420 });
    await page.goto(`/components/${route}`);
    const previews = page.locator('main [preview]');
    await expect(previews.first()).toBeVisible();
    for (const [width, fontSize] of [
      [640, 16],
      [320, 20],
      [320, 32],
    ]) {
      await page.setViewportSize({ width, height: 720 });
      await page.locator('html').evaluate((root, size) => {
        root.style.fontSize = `${size}px`;
      }, fontSize);
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(
        width + 1,
      );
      expect(
        await previews.evaluateAll((nodes) =>
          nodes
            .filter((node) => node.scrollWidth > node.clientWidth + 1)
            .map((node) => node.closest('[id]')?.id),
        ),
      ).toEqual([]);
    }
  });
}
