# Accessibility verification record

This record describes the repeatable evidence provided by the Aeris browser suite. It is not a
certification of every component, consumer application, browser, or assistive-technology pairing.

## Automated coverage

- Axe WCAG A/AA scans for Earth, Coastal, Orchid, and Monochrome in light and dark modes.
- Deliberate sampling of comfortable/compact density, soft/rounded/pill corners, and LTR/RTL.
- Separate scans with Select, Menu, Dialog, and Toast overlays open.
- Assertions for accessible validation, keyboard focus, dialog focus containment and restoration,
  320 CSS pixel reflow, reduced motion, target geometry, shared control radius, and menu hover state.
- Visual fixture screenshots retained in Playwright reports for fields, selection controls, menus,
  cards, panels, tables, scroll containers, overlays, actions, and icons.

## Additional verification

- The catalog matrix checks the 88 current component pages in light mode at 320 CSS pixels and
  dark mode at 1280 CSS pixels. It checks the rendered Features previews, horizontal page
  containment and the presence of keyboard guidance. It does not exercise every possible value,
  open overlay or projected template. See [the browser suite](README.md#accessibility-and-visual-verification).
- The theme matrix measures enhanced boundaries against the page and three surfaces in both
  modes of all four palettes. Standard boundaries can fall below 3:1; choose enhanced when
  the edge is required to distinguish the control.
- Browser tests separately cover increased text spacing, text sizing, keyboard recovery, RTL,
  compact targets and emulated forced colors. A narrow viewport is not a real browser zoom test.
- Review the [non-text contrast](https://www.w3.org/WAI/WCAG22/Understanding/non-text-contrast.html),
  [target size](https://www.w3.org/WAI/WCAG22/Understanding/target-size-minimum.html),
  [dragging alternatives](https://www.w3.org/WAI/WCAG22/Understanding/dragging-movements.html)
  and [focus visibility](https://www.w3.org/WAI/WCAG22/Understanding/focus-not-obscured-minimum.html)
  criteria when evaluating a specific interaction.

## Keyboard workflows covered by browser automation

- Select opening, option selection, Escape dismissal, and returned focus.
- Menu and nested-menu traversal, hover exit, Escape dismissal, and trigger restoration.
- Dialog initial focus, focus containment, nested Select use, and focus restoration.
- Tabs activation, overflow navigation, deferred panels, and keyboard movement.
- Table resize and reorder keyboard controls.
- Toast rapid creation, dismissal, stacking, and swipe behavior.

## Manual release checks

Use the current production build and a clean profile. Record the build revision, OS version,
browser, assistive technology and version, theme, steps, expected result, actual output, and
a pass, fail or not-tested result. Capture the spoken words or a short recording for failures.
Report defects with a minimal reproduction. Repeat the affected task after a fix.

| Environment | Workflows | Evidence for this pass |
| --- | --- | --- |
| Windows, NVDA with Firefox and Chrome | Forms, navigation, tables, status updates | Not tested |
| macOS, VoiceOver with Safari | Dialogs, trees, date entry, editor and charts | Not tested |
| iOS, VoiceOver with Safari on a phone | Touch exploration, dismissal, zoom and virtual keyboard | Not tested |
| Android 16, Chrome 158 on a phone (384 × 671 CSS pixels) | Virtual keyboard input, nested Dialog and Select, Drawer, virtualized MultiSelect | Passed targeted touch checks with TalkBack off |
| Android, TalkBack with Chrome on a phone | Spoken feedback, touch exploration, drag alternatives and Back | Not tested |
| Windows, native contrast themes | Check indicators, focus, selection, overlays and icons in light and dark system schemes | Not tested; Chromium emulation only |
| Chromium browser zoom | 100%, 200% and 400% at a starting width of 1280 CSS pixels | Passed page-width checks on 88 component pages at all three zoom levels |

The December 2026 beta.0 candidate was checked using browser zoom, not a CSS transform.
At 400% (320 × 216 CSS pixels), the keyboard-active option stayed inside the visible list
in Select, MultiSelect, TreeSelect and a Select inside Dialog. Page-width checks do not
detect every instance of clipped content within a component. The Android touch checks on
the pre-beta build and the automated browser checks do not verify screen-reader speech.

### Workflows and pass criteria

1. **Forms.** Read a required field, leave it empty, submit and correct it. Check that its label,
   requirement, error and hint are announced once and that obsolete error references disappear.
   Navigate Select and MultiSelect with arrows, Home and End. Confirm the active option stays
   visible, its position and selection are understandable, and Escape restores focus.
2. **Overlays and navigation.** Open a Dialog, then a DatePicker. Change month, enter a date
   and time, and cancel. Escape must dismiss only the top layer. Check confinement, restoration
   and reading order in a Drawer, nested menu and command palette with Tab and Shift+Tab.
3. **Structured content.** Read header associations in Table and TreeTable. Tab to partially
   hidden editable cells, change and cancel a value, sort and navigate pinned rows. Expand and
   collapse a tree and an organization chart; distinguish the current node from its descendants.
4. **Dynamic updates.** Check Toast, progress and loading states without moving focus. Verify
   polite updates are understandable, urgent errors are not repeated and offscreen items are
   not announced as interactive. Check selection and pressed states in the rich-text editor.
5. **Visual and pointer access.** Check filled and empty fields, focus and error indicators in
   both schemes and contrast settings. Inspect text on gradients and image-backed controls,
   particularly gallery controls, against actual media. Confirm chart values and units are
   available without relying on color. Try touch, click-only and keyboard routes for moving rows,
   resizing panels and operating sliders. Verify that the virtual keyboard does not hide focus.
6. **Reflow and localization.** Check long translated names and errors in LTR and RTL, reduced
   motion and larger text. At browser zoom, require no lost content or page-level horizontal
   scrolling; two-dimensional data may scroll within its own keyboard-accessible viewport.

For each release, review both axe attachment types in the catalog report. Incomplete checks
require human judgment, especially contrast involving transparency, canvas and images. A
passing browser run is not evidence of screen-reader speech or hardware behavior.
