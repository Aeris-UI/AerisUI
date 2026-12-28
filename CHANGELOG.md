# Changelog

All notable Aeris UI changes are recorded here. The project follows the structure of
[Keep a Changelog](https://keepachangelog.com/en/1.1.0/). Aeris major versions align with Angular
major versions; minor and patch numbers retain their semantic-version meanings within that Angular
release line.

## [Unreleased]

## [22.0.0-beta.3] - 2026-12-28

### Fixed

- Keep hovered Toast stacks expanded when dismissing a notification. Timers resume
  when the pointer and keyboard focus leave the stack, including with reduced motion.
- Render expanded Inplace content in an Aeris Card. Move focus into the content
  when it opens and return focus to the trigger when it closes.
- Keep pill corners from growing around wrapped MultiSelect chips, multiline
  fields and Editor quotes. Align vertical ButtonGroup and InputNumber corners.
- Prevent AnimateOnScroll effects such as Fade down from repeatedly restarting
  near the viewport edge.
- Keep an open Sidebar drawer visible when switching from mobile to automatic
  mode on a narrow screen. Preserve keyboard focus when the documentation
  navigation switches to mobile.
- Keep disabled Editor content readable and expose its disabled state to
  assistive technology.

### Maintenance

- Update the Angular 22 toolchain, MCP SDK and browser test dependencies.
  Refresh the workspace dependencies, including Hono, SAX and Shiki.

### Updating from beta.2

- Angular support remains `>=22.0.6 <23.0.0`. No template or TypeScript changes
  are required.
- If you styled the expanded Inplace panel by targeting its internal `div`,
  use `--aeris-inplace-radius` and the `--aeris-inplace-content-*` tokens instead.

## [22.0.0-beta.2] - 2026-12-20

### Fixed

- Keep focus inside the visible Checkbox, RadioButton, ToggleSwitch and FileUpload
  controls without shifting scrolled dialogs or drawers.
- Make the full InputNumber field focusable by click or tap, including its padding,
  prefix and suffix. Keep unit labels legible on disabled fields.
- Focus the Select, MultiSelect and TreeSelect search fields when pressing their
  search icons or padding, and keep the dropdown open when clearing a search.
- Remove the solid background behind ProgressBar values. The text changes color
  where the fill crosses the label.

### Security

- Remove a workspace override that pinned Vite to 8.3.3. Angular now resolves
  Vite 8.3.8, which fixes [GHSA-p4f5-76q4-ffq7](https://github.com/advisories/GHSA-p4f5-76q4-ffq7)
  in the development server. Neither published package ships Vite.

### Updating from beta.1

- Angular support remains `>=22.0.6 <23.0.0`. No template or TypeScript changes
  are required.
- You can remove CSS workarounds that position Checkbox to prevent scroll jumps
  or stretch InputNumber’s native input to enlarge its tap target.

## [22.0.0-beta.1] - 2026-12-13

### Changed

- Selected pill tabs now use a solid theme color and matching text. Toolbar toggles,
  Paginator pages, selectable chips, CodeBlock tabs and ColorPicker format buttons
  keep their selected colors on hover.
- Align single-line buttons and fields across sizes and densities. Local control heights
  and touch targets now apply inside nested layouts without shrinking larger controls.

### Fixed

- Keep nested tabs, tables and other components from picking up the surrounding
  component’s layout or selection styles.
- Keep long labels and add-ons inside narrow forms. Stacked InputGroup add-ons leave
  more space for typing, and disabled fields no longer dim twice inside wrappers.
- Improve layout with enlarged text in ColorPicker, floating toolbars and the docs.
- Keep scrolled Listbox options under the pointer so the first click or tap selects
  the intended option.

### Documentation

- Explore the [roadmap](https://aeris-ui.dev/roadmap) by category and status.
- See the theming guide for scoped sizing examples. The dashboard and mail showcases
  now use Aeris Sidebar.

### Updating from beta.0

- Angular support remains `>=22.0.6 <23.0.0`. No Angular template or TypeScript changes
  are required.
- If your CSS reads `--aeris-action-height`, use
  `var(--aeris-action-height, var(--aeris-control-height))`. The override still works,
  but its default now resolves at the control instead of on the theme root.
- If you customize pill tabs, check `--aeris-tabs-active-text` against
  `--aeris-tabs-active-background` in both light and dark modes.

## [22.0.0-beta.0] - 2026-12-13

### Added

- Set up an Angular app with a quick preset, guided customization or a Design Lab export.
  Preview file changes, choose optional Chart, Editor and CodeBlock dependencies, and use
  `ng generate @aeris-ui/core:configure` or `ng generate @aeris-ui/core:doctor` after installation.
- Configure locale and built-in messages with `provideAerisI18n`. English is included.
  Applications can switch translations at runtime and override labels on individual controls.
- Choose system, standard or enhanced control boundaries with `controlContrast`. Design Lab
  previews and checks the contrast of field edges against themed surfaces.
- Paginator adapts page links and the rows selector to its container, including inside Table
  and TreeTable. Customize report text, navigation labels and control visibility, and use
  arrow keys, Home and End to choose a page size. Both tables accept these settings through
  `paginatorOptions`.

### Fixed

- Table and TreeTable now show the last available local page when fewer records remain
  than the requested offset, keeping the rows and page report in sync.
- Keep keyboard-active options visible in short viewports and forced colors. Improve
  MultiSelect dismissal, SpeedDial focus restoration, menu semantics and control names.
- Improve keyboard access to overflowing timelines, non-drag Splitter controls and compact
  targets including InputNumber steppers and MultiSelect chip removal.
- Include visible descriptions in CascadeSelect leaf names and expose the text of custom
  OrganizationChart cards without repeating avatar labels.
- Reduce Drawer handle spacing at small snap points. Keep fluid Password fields, long Badge
  labels and large Rating scales within constrained containers.

### Updating from alpha.15

- Angular support stays at `>=22.0.6 <23.0.0`. Pin matching Core and MCP versions.
- Existing template bindings remain valid. Localized label properties now expose the resolved
  text as `Signal<string>`. Change explicit TypeScript references from `InputSignal<string>`
  to `Signal<string>` for these properties. Calls such as `select.placeholder()` are unchanged.
- Regenerate build-time theme CSS for the new control border tokens. The default system mode
  follows the user's contrast preference.

## [22.0.0-alpha.15] - 2026-12-07

### Fixed

- Keep the keyboard-active option in view in virtualized Select and MultiSelect lists when a
  queued scroll event arrives during keyboard navigation.
- Keep Menu, TieredMenu, and button-triggered ContextMenu popups closed after a second click on
  their trigger.
- Give multiline Buttons consistent heights across variants and center their labels.
- Make ScrollPanel's horizontal edge fades, start/end state, and `scrollToEnd()` respect RTL.
- Keep an earlier CodeBlock copy request from overwriting the current feedback after switching
  code tabs or starting a new copy.

### Changed

- Simplify Table and TreeTable internals by separating their templates and sharing column
  reordering and width calculations. Add regression tests for keyboard resizing and reordering.
- Update the Angular workspace packages to 22.3.2 and refresh compatible dependencies.
- Make browser tests measure Toast exit geometry after the requested animation frame is rendered.

Angular support remains `>=22.0.6 <23.0.0`. No public API removals are required when updating from
alpha.14. Aeris remains alpha software and is not yet recommended for production.

## [22.0.0-alpha.14] - 2026-12-06

### Added

- Add an opt-in Chart **View data** disclosure with a native table for app-supplied captions,
  headings, units, and values.
- Add 11 Skeleton presets for bar, line, area, donut, and pie charts, gauges, KPIs with sparklines,
  tables, lists, media cards, and calendars. Chart placeholders do not require Chart.js.

### Fixed

- Keep keyboard-active options visible in long Select, AutoComplete, MultiSelect, and TreeSelect
  popups, including virtualized lists where supported.
- Keep popup and submenu ARIA relationships in sync with rendered content, and preserve focus
  restoration and ownership when popups are portaled.
- Honor `rows="1"` on native and wrapped Textarea controls without changing the default height.
- Keep departing toasts on a single path as the stack changes. Continue committed swipes from
  their release point and beyond the viewport edge without changing Aeris's animation timings.

### Changed

- Update the development toolchain to Angular 22.3, refresh compatible dependencies, and patch
  the critical `cross-spawn` development dependency advisory.
- Stabilize browser tests for drawer gestures, overlay reopening, documentation navigation and
  search, and Sidebar label animation without weakening assertions.

Angular support remains `>=22.0.6 <23.0.0`. No public API removals are required when updating from
alpha.13. Aeris remains alpha software and is not yet recommended for production.

## [22.0.0-alpha.13] - 2026-11-13

### Changed

- Style DatePicker popup time steppers with Aeris chevrons and replace the native AM/PM menu with
  a period toggle. Touch devices use animated, draggable time wheels with keyboard support.
- Use Aeris components for documentation disclosures, navigation, reference tables, and composed
  examples, with synchronized copyable sources.
- Enforce strict TypeScript and Angular template checking in library builds.
- Refresh repository guidance, package README examples, and editor test configuration.
- Patch existing Hono and Node server development-tool dependencies to address current security
  advisories.

### Fixed

- Keep Accordion content aligned with its header on mobile by separating block and inline padding.
- Keep DatePicker time controls open when their buttons are activated in Safari.
- Give OrganizationChart tree items ownership of their child groups while retaining node focus,
  selection, and collapse controls. Complete roving focus, directional keys, Home/End, and typeahead
  navigation, including RTL and focus restoration after collapse.
- Keep modal focus inside native radio groups while preserving their expected tab stops.
- Omit disabled Aeris controls from native form submissions.
- Preserve fractional Slider bounds when aligning values to their step.
- Allow spaces in MultiSelect and TreeSelect filter queries.
- Forward blur from portaled picker panels so form interaction state remains synchronized.
- Prevent pasting into disabled or read-only InputOtp fields.
- Generate collision-free TreeSelect node identities for accessible option references.
- Release service-owned dialog hosts, content injectors, toast timers, and event streams when their
  owning injector is destroyed.
- Deduplicate Toast batches by notification ID, retaining each ID's last occurrence and order.
- Verify active showcase tabs rather than retained hidden panels, and stabilize quick-link
  navigation checks without raising timeouts or adding retries.

Angular support remains `>=22.0.6 <23.0.0`. No public API removals are required when updating from
alpha.12. Aeris remains alpha software and is not yet recommended for production.

## [22.0.0-alpha.12] - 2026-11-05

### Fixed

- Preserve MultiSelect checkbox-label spacing, dropdown padding, and filter sizing when panels
  are appended to the document body, a custom container, or automatically moved to avoid clipping.
- Stabilize Toast touch gestures and stack animations. Taps no longer interrupt entry animations,
  swipes track the initial touch position, and cancelled gestures restore the stack correctly.
- Prevent touch focus from keeping Toast stacks expanded while preserving keyboard interaction.

### Changed

- Update the Angular development toolchain to 22.2.4/22.2.5 and refresh compatible dependencies,
  including MCP SDK 1.32.2 and development-tool security fixes.
- Improve cross-browser CI reliability and accessibility regression coverage without relaxing
  test assertions, screenshot references, or bundle-size limits.

No public API changes. Aeris remains alpha software and is not yet recommended for production.

## [22.0.0-alpha.11] - 2026-10-25

### Added

- Listbox with single and multiple selection, filtering, groups, and custom templates.
- CommandPalette with searchable commands, keyboard navigation, and inline or dialog presentation.
- Sidebar and Navbar with responsive navigation, nested groups, active states, and compact layouts.
- Kbd with accessible key symbols and composed shortcut hints.
- Application-wide and per-component default-icon customization, with icon-library-independent APIs.
- Optional Button toggle and ButtonGroup selection, including Signal Forms integration through
  `@aeris-ui/core/button/forms`.
- Native Select styling through `@aeris-ui/core/select/native`.
- Checkbox and RadioButton card appearances, Chip selection groups, and cancellable Chip removal.
- DatePicker localized typed date, month, year, time, and date-time entry.
- ColorPicker opacity, named presets, inline palettes, color areas, and channel sliders.
- Drawer swipe dismissal and bottom-drawer snap points; Popover hover and focus triggering.
- Chart presentation helpers, gradient area fills, shared multi-series tooltips, radial charts,
  and gauges. Rendering resolution remains consumer-configurable.
- Table row reordering, plus Table and TreeTable custom cell editors, editing permissions, and
  consistent row and column pinning APIs.
- Toolbar actions, selection groups, separators, vertical and attached layouts, overflow dragging,
  automatic item reveal, and nonmodal floating action bars scoped to the viewport or a container.
- Reviewed bundle baselines, isolated consumer measurements, and CI performance reports.

### Changed

- Simplify custom-theme setup and the Design Lab with starter controls, advanced scheme editing,
  saved drafts, actionable contrast reports, and generated configuration.
- Use CommandPalette for documentation search and Sidebar for documentation navigation.
- Polish product showcases, component examples, copyable code, and quick-link navigation.
- Update compatible Angular tooling and development dependencies, including security patches.
- Make theme inheritance consistent: empty and geometry-only configurations retain Monochrome.
  Presets retain their identity separately from explicit light/dark overrides. Seed and tone-base
  changes regenerate inherited interaction colors without discarding explicit overrides.
- Add `theme.preset`, `resolveAerisThemeScheme()`, and serializable `null` resets for whole semantic
  tones or individual tone properties. Switching presets resets colors while retaining geometry.
- **Breaking:** Advance the color derivation contract to v2 for the new custom-theme inheritance
  behavior. Official preset colors are unchanged. Review custom themes before regenerating CSS
  with `derivationVersion: 2`.
- **Breaking:** `theme().light` and `theme().dark` now contain explicit overrides, not flattened
  preset defaults. Use `resolveAerisThemeScheme()` for the effective scheme.

### Removed

- **Breaking:** Remove the legacy palette names `mist`, `sage`, `cloud`, `sand`, and `umber` and
  their `--aeris-palette-*` aliases. Use `surface`, `primary`, `secondary`, `accent`, and `contrast`.

### Fixed

- Apply runtime theme attributes in Angular's server DOM without requiring the browser `dataset` API.
- Keep mobile Navbar outside dismissal from moving another control before its click completes.
- Remove unintended inherited-text transitions when reduced motion is enabled in the documentation.
- Normalize default SVG icons, focus treatment, touch targets, corners, and disabled behavior.
- Preserve unfinished IME text composition and improve native disabled-fieldset handling.
- Animate Accordion content correctly and align Checkbox labels and Timeline markers.
- Match BlockUI corners to the blocked element and stabilize ButtonGroup shared borders.
- Keep chart area fills behind every series instead of covering other lines.
- Improve mobile and RTL table containment, editable DatePicker sizing, and active navigation contrast.
- Correct Toolbar wrapping geometry and overflow interactions, Sidebar pill spacing, catalog image
  corners, and Editor formatting-action visibility.

### Updating from alpha.10

- Review custom-theme inheritance and the derivation-v2 changes above before regenerating theme CSS.
- Replace removed palette aliases with semantic palette names.
- **Breaking:** Splitter replaces `divider` with `showHandle`; its divider is always visible.
  Compare also supports `showHandle`. Review custom divider/handle styling against the updated APIs.
- **Breaking:** Toolbar has a redesigned action and grouping API. Review projected actions and
  custom Toolbar styles against the current documentation.
- Use `AerisChipModule` for Chip and ChipGroup together; review existing Chip imports.
- Install Shiki when importing `@aeris-ui/core/code-block`, including when highlighting is disabled.
  It remains optional for applications that do not import CodeBlock; highlighting loads lazily.

Aeris remains alpha software and is not yet recommended for production.

## [22.0.0-alpha.10] - 2026-10-13

This release adds CodeBlock, refreshes the visual foundation and documentation, and improves
motion, mobile interactions, and overlay behavior.

### Added

- **CodeBlock:** syntax highlighting, language labels, source tabs, line numbers, highlighted lines,
  wrapping, and copy actions. Shiki is an optional dependency, loaded only when highlighting is used.
- Shared motion tokens for consistent durations, easing, movement, and reduced-motion behavior.
- `dismissTopAerisOverlay()` for application-controlled dismissal of the top overlay, including
  native Back-button integration.
- Visual regression baselines, catalog performance budgets, and expanded cross-browser, responsive,
  accessibility, and animation-interruption tests.

### Changed

- Make **Monochrome the default theme** for Aeris, the installer, and new documentation visitors.
  Existing saved documentation palette choices are preserved.
- Standardize component spacing, sizing, corners, icons, focus treatment, surfaces, and elevation.
- Refine component animations, including tab indicators, menu transitions, expanding content,
  selection states, and progress indicators.
- Improve touch targets, hover behavior, safe-area handling, and overlay sizing and positioning when
  the visual viewport changes.
- Redesign the documentation landing page around live interfaces, copyable examples, and interactive
  theme controls.
- Add visual component catalog previews and responsive product showcases.
- Improve component-page preview actions and use Aeris CodeBlock throughout the documentation.
- Update Angular to **22.2.2**, MCP SDK to **1.32.1**, and refresh compatible dependencies.

### Fixed

- Preserve multiple selections during touch interaction in MultiSelect and TreeSelect.
- Correct Paginator dropdown anchoring, repeated-click dismissal, and chevron animation.
- Correct ContextMenu positioning and improve CascadeSelect submenu sizing and alignment.
- Keep Table scrolling from trapping page scrolling when its content does not need to scroll.
- Improve Skeleton visibility and Badge and Chip text contrast.
- Reveal MeterGroup segments as one continuous track.
- Allow tapping stacked Toasts to expand and collapse them on touch devices.
- Align PickList mobile controls and normalize list-navigation, clear-button, and toggle icons.
- Fit Galleria fullscreen images without cropping and keep the viewer within narrow containers.
- Stabilize Galleria image taps, support panning zoomed images, and allow native thumbnail scrolling.
- Improve Galleria and Carousel gesture handling while preserving page scrolling, interactive slide
  content, and browser pinch zoom.
- Enlarge Carousel indicator hit areas without enlarging their visual dots.
- Correct Editor toolbar separators and Textarea automatic sizing.

### Removed

- **Breaking:** Remove Galleria indicators, including `showIndicators`, `indicatorsOverlay`,
  `indicatorsAriaLabel`, indicator design tokens, and the `indicator` change reason.

### Updating from alpha.9

- Remove any Galleria indicator bindings or token overrides. Use thumbnails or previous/next
  navigation instead.
- Install Shiki when importing CodeBlock, including for plain code rendering. Highlighting is loaded
  lazily; unrelated Aeris components do not require Shiki.
- Explicitly configure Earth, Coastal, or Orchid if you want to retain a colored preset rather than
  the new Monochrome default.
- Review custom component styling against the updated geometry and visual tokens.

Aeris remains alpha software and is not yet recommended for production.

## [22.0.0-alpha.9] - 2026-10-05

### Changed

- Upgrade the Angular framework and development toolchain to the 22.2 release line and refresh
  routine project dependencies.
- Prefetch lazy documentation routes from navigation intent so first-time component page visits
  respond more quickly.
- Keep production performance verification compatible with Angular's current build statistics
  output while retaining support for the previous filename.

### Fixed

- Keep DatePicker open while choosing a month or year so period selection can be completed without
  reopening the overlay.
- Make horizontal Divider fill its available width by default and support explicit width
  customization without truncating the rendered line.
- Make trusted npm publishing verification tolerate registry propagation delays more reliably.

### Security

- Resolve audited Angular Router, Piscina, fast-uri, and undici advisories and restore a clean
  moderate-or-higher dependency audit.

## [22.0.0-alpha.8] - 2026-09-18

### Changed

- Refine the Sky, Earth, and Violet palettes with clearer visual identities while keeping dark-mode
  surfaces neutral and maintaining WCAG AA contrast targets.
- Build the documentation search experience from Aeris components and keep copied examples aligned
  with their rendered output.
- Reuse shared Button styling for SplitButton and FileUpload actions so variants, severities,
  sizing, icon geometry, and interaction states remain consistent.

### Fixed

- Keep projected IconField and embedded InputGroup icons positioned inside their controls and align
  attached InputGroup actions without doubled borders or mismatched heights.
- Preserve SplitButton severity colors and readable foreground contrast across solid, outline,
  ghost, and link variants and interaction states.
- Keep ProgressBar edge-step labels readable and contained on narrow layouts, including RTL.
- Keep the ScrollTop events example contained within its preview instead of rendering an extra
  viewport-level button.
- Normalize generated component example closing tags so copied templates remain clean and readable.

## [22.0.0-alpha.7] - 2026-09-14

### Added

- Add deterministic cross-browser, mobile-emulation, accessibility, visual-consistency, and
  component-page browser regression coverage with documented physical-device checks.
- Add strict isolated compilation for every generated documentation example and run all existing
  library, documentation, and MCP test suites in CI.
- Add reproducible production-consumer bundle checks for core controls, forms, data overlays, Chart,
  and Editor, including optional-dependency isolation and documentation payload budgets.
- Add nullable `touched` inputs to validation-aware controls so Angular Signal Forms can defer
  visible errors until interaction while preserving immediate manual `invalid` behavior.
- Add a shared `AerisSeverity` contract across Button, SplitButton, Badge, Message, and Toast.

### Changed

- Generate displayed examples from verified documentation sources and include the imports,
  providers, component state, handlers, and styling required by a clean consumer application.
- Separate Button and SplitButton presentation (`solid`, `outline`, `ghost`, `link`) from semantic
  color, remove redundant appearance aliases, and make loading suppress native activation whether
  or not the built-in spinner is shown.
- Standardize semantic severity terminology on `danger`, ARIA input casing on `ariaLabelledBy` and
  `ariaDescribedBy`, and model notifications on their implicit `valueChange`, `checkedChange`, or
  `selectedChange` outputs.
- Standardize overlay lifecycle events on `opened` and `closed`, dismissal inputs on
  `closeOnBackdropClick` or `closeOnOutsideClick`, and honor global `appendTo` configuration before
  family defaults. Anchored panels default to local mounting while viewport overlays default to
  `body`.

### Fixed

- Generate stable, collision-safe option IDs for AutoComplete and CascadeSelect across case,
  punctuation, whitespace, Unicode, filtering, rerendering, and server rendering.
- Keep every visible notification in a Toast stack the same width while preserving compact,
  content-sized presentation for individual toasts.
- Keep pointer-swipe regression coverage inside the browser viewport across engines.
- Keep Select options focusable during touch interaction so Mobile WebKit can complete selection
  before blur handling closes the panel.

### Migration from alpha.6

- Replace Button color variants with `variant="solid"` plus `severity`; replace `text` with
  `variant="ghost"`, `outlined` with `variant="outline"`, and remove `plain` in favor of
  `severity="neutral"`.
- Replace the `error` severity with `danger`, old camel-cased ARIA inputs with `ariaLabelledBy` and
  `ariaDescribedBy`, and redundant `valueInput`, `checkedInput`, or `selectedInput` listeners with
  the corresponding model change output.
- Replace overlay `shown`, `hidden`, and `visibilityChanged` listeners with `opened` and `closed`;
  replace legacy backdrop or outside-dismissal input names with `closeOnBackdropClick` or
  `closeOnOutsideClick`.

## [22.0.0-alpha.6] - 2026-09-05

### Added

- Add theme-aware `primary`, `secondary`, and high-contrast Toast severities, optional Toast icons,
  configurable Select minimum width, and responsive Dialog and Drawer footer layouts.
- Automatically move floating panels outside clipping ancestors while retaining explicit
  `appendTo` control and viewport-aware placement.

### Changed

- Use neutral styling as the default Toast presentation and refine severity borders, background
  tints, compact content sizing, stacking, and mobile safe-area positioning.
- Align Menubar item sizing, spacing, icon geometry, and interaction states with Aeris buttons.
- Show native required-field invalid styling only after user interaction or an explicit invalid
  state instead of marking pristine controls immediately.
- Refresh the Angular 22 toolchain and compatible development dependencies.

### Fixed

- Clear Menubar hover backgrounds when the pointer leaves an item.
- Restore reliable Select and related dropdown interactions on touch devices, including chevron
  dismissal, option selection, compact layouts, and dynamic disabled state changes.
- Prevent Dialog and Drawer backdrop dismissal from activating content beneath the overlay.
- Keep appended dropdowns anchored during scrolling and constrain oversized overlays without
  unstable width or height oscillation.
- Normalize projected SVG icon dimensions in buttons regardless of the consumer's icon library.
- Sanitize InputNumber typing and pasted values without corrupting scientific notation into an
  unrelated number.
- Keep nested popup Escape handling from closing its parent Dialog, preserve DatePicker focus while
  tabbing through time controls, and exclude unavailable elements from focus traps.

### Migration from alpha.5

- Toasts without an explicit `severity` now use `neutral`; set `severity="primary"` to preserve an
  emphasized theme-colored presentation.
- Overlays now escape detected clipping ancestors automatically. Set `appendTo="self"` when an
  overlay must remain inside its local container.

## [22.0.0-alpha.5] - 2026-08-21

### Added

- Add collision-aware overlay positioning with viewport margins, safe-area and exclusion-zone
  support, edge flipping, and coalesced scroll or resize repositioning.
- Add first-class Menubar item appearance, severity, active-route, and `aria-current` APIs.
- Add the accessible FormField composition component for labels, controls, hints, errors, and
  stable responsive field layouts.
- Add explicit deferred Tabs content with preserve-state and active-only rendering strategies.
- Add automated consumer-composition, server-rendering, bundle-size, and packed-install release
  gates.

### Changed

- Make `--aeris-avatar-size` the final per-instance Avatar size override and keep avatars square in
  flex and grid layouts.
- Close menu submenus when pointer focus leaves the menu by default, with an opt-out for persistent
  submenu workflows.
- Render ordinary Tabs panel content eagerly. Deferred content now uses an explicit Angular
  template boundary so components are not instantiated before activation.

### Fixed

- Keep popup menus anchored to their trigger rather than moving with the page viewport.
- Keep overlays inside constrained and mobile viewports while preserving body-mounted and local
  overlay accessibility relationships.

### Migration from alpha.4

- Tabs that contain charts, API resources, or other expensive content should wrap that content in
  `<ng-template aerisTabContent>`. Use `aerisTabContent="active"` when content should be destroyed
  every time its panel becomes inactive. Plain projected panel content is eager in alpha.5.

## [22.0.0-alpha.4] - 2026-08-07

### Added

- Add configurable `appendTo` support for overlay-producing components, with local targets and a
  global default for panels that must escape clipping containers.

### Changed

- Unify structural and selectable-item corner radii across themes and components while preserving
  intentional circular, media, and checkbox geometry.
- Synchronize Design Lab appearance choices with the documentation theme controls.
- Upgrade the development stack to Angular 22.1.1, Angular tooling 22.1.3, Lexical 0.49, Lucide
  Angular 1.30, MCP SDK 1.30, and jsdom 30 without changing the supported Angular 22 peer range.
- Refresh transitive dependencies and security overrides to resolve newly disclosed advisories.

### Fixed

- Keep appended tooltips positioned against their owning element while the document scrolls.
- Restore visible, consistently sized close controls in Drawer examples.
- Match hovered and selected item corners to their containing Menu, TieredMenu, ContextMenu,
  Select, tree, and list surfaces.

## [22.0.0-alpha.3] - 2026-07-28

### Changed

- Refine the Coastal, Earth, and Orchid palettes with more cohesive, role-based color systems.
- Use subtle neutral boundaries consistently across components, controls, overlays, tables, and
  documentation surfaces.
- Synchronize generated examples, AI documentation, and theme metadata with the updated tokens.
- Refresh the Angular toolchain and routine development dependencies without changing the supported
  Angular 22 peer range.
- Show guided and package-only installation commands directly on the landing page.

## [22.0.0-alpha.2] - 2026-07-28

### Added

- Trusted npm publishing for `@aeris-ui/core` and `@aeris-ui/mcp` from versioned GitHub Releases.
- Discreet sponsorship and supporter-recognition guidance for the project and documentation site.

### Changed

- Refresh the Earth theme with olive, forest, cornsilk, caramel, and copper tones.
- Centralize component fallback colors so future built-in palette changes remain focused in the
  theming layer.
- Clarify Aeris UI's open-source positioning across the landing page and documentation.
- Update development dependencies while preserving the supported Angular 22 peer range.

### Fixed

- Render Tabs correctly on the first lazy navigation without reading required panel inputs too
  early.
- Match ContextMenu item corner radii to the containing menu surface.
- Polish Toast stacking, entry and exit motion, rapid interactions, and pointer or touch swipe
  dismissal.
- Animate MeterGroup fills from the logical start edge in both LTR and RTL layouts.
- Keep canonical URLs consistent after production-domain redirects.

## [22.0.0-alpha.1] - 2026-07-23

### Fixed

- Prevent touch taps from leaving buttons in a persistent hover appearance while preserving active
  press feedback, pointer hover, and keyboard focus visibility.

## [22.0.0-alpha.0] - 2026-07-22

### Added

- Angular-aligned versioning beginning with the Aeris 22 release line.
- Clear alpha and not-production-ready status across package and documentation metadata.
- Angular 22 peer dependencies constrained to `>=22.0.6 <23.0.0`.
- Public Aeris-to-Angular compatibility, changelog, and updating documentation.
- Automated validation that package and documentation version metadata remain aligned.
- Versioned canonical AI documentation with a JSON schema, structured corpus, focused component
  Markdown, `llms.txt`, and a self-contained `llms-full.txt` context file.
- The separately published `@aeris-ui/mcp` package with read-only documentation resources,
  focused search and retrieval tools, and bundled version-matched documentation.
- Angular 22 component library with standalone secondary entry points.
- Semantic theming with palettes, light and dark modes, density, corner styles, and RTL.
- Component documentation covering APIs, accessibility, tokens, examples, and responsive behavior.

### Changed

- Verify production package exports, dependencies, CSS preservation, and tarball contents in CI.

### Fixed

- Align the published Lexical peer range with the version Aeris uses and declare the required
  Angular platform-browser and RxJS peers.

[Unreleased]: https://github.com/Aeris-UI/AerisUI/compare/v22.0.0-beta.3...HEAD
[22.0.0-beta.3]: https://github.com/Aeris-UI/AerisUI/compare/v22.0.0-beta.2...v22.0.0-beta.3
[22.0.0-beta.2]: https://github.com/Aeris-UI/AerisUI/compare/v22.0.0-beta.1...v22.0.0-beta.2
[22.0.0-beta.1]: https://github.com/Aeris-UI/AerisUI/compare/v22.0.0-beta.0...v22.0.0-beta.1
[22.0.0-beta.0]: https://github.com/Aeris-UI/AerisUI/compare/v22.0.0-alpha.15...v22.0.0-beta.0
[22.0.0-alpha.15]: https://github.com/Aeris-UI/AerisUI/compare/v22.0.0-alpha.14...v22.0.0-alpha.15
[22.0.0-alpha.14]: https://github.com/Aeris-UI/AerisUI/compare/v22.0.0-alpha.13...v22.0.0-alpha.14
[22.0.0-alpha.13]: https://github.com/Aeris-UI/AerisUI/compare/v22.0.0-alpha.12...v22.0.0-alpha.13
[22.0.0-alpha.12]: https://github.com/Aeris-UI/AerisUI/compare/v22.0.0-alpha.11...v22.0.0-alpha.12
[22.0.0-alpha.11]: https://github.com/Aeris-UI/AerisUI/compare/v22.0.0-alpha.10...v22.0.0-alpha.11
[22.0.0-alpha.10]: https://github.com/Aeris-UI/AerisUI/compare/v22.0.0-alpha.9...v22.0.0-alpha.10
[22.0.0-alpha.9]: https://github.com/Aeris-UI/AerisUI/compare/v22.0.0-alpha.8...v22.0.0-alpha.9
[22.0.0-alpha.8]: https://github.com/Aeris-UI/AerisUI/compare/v22.0.0-alpha.7...v22.0.0-alpha.8
[22.0.0-alpha.7]: https://github.com/Aeris-UI/AerisUI/compare/v22.0.0-alpha.6...v22.0.0-alpha.7
[22.0.0-alpha.6]: https://github.com/Aeris-UI/AerisUI/compare/v22.0.0-alpha.5...v22.0.0-alpha.6
[22.0.0-alpha.5]: https://github.com/Aeris-UI/AerisUI/compare/v22.0.0-alpha.4...v22.0.0-alpha.5
[22.0.0-alpha.4]: https://github.com/Aeris-UI/AerisUI/compare/v22.0.0-alpha.3...v22.0.0-alpha.4
[22.0.0-alpha.3]: https://github.com/Aeris-UI/AerisUI/compare/v22.0.0-alpha.2...v22.0.0-alpha.3
[22.0.0-alpha.2]: https://github.com/Aeris-UI/AerisUI/compare/v22.0.0-alpha.1...v22.0.0-alpha.2
[22.0.0-alpha.1]: https://github.com/Aeris-UI/AerisUI/compare/v22.0.0-alpha.0...v22.0.0-alpha.1
[22.0.0-alpha.0]: https://github.com/Aeris-UI/AerisUI/releases/tag/v22.0.0-alpha.0
