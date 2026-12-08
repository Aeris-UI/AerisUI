import { Component, computed, signal } from '@angular/core';
import { FormControl, FormsModule, ReactiveFormsModule } from '@angular/forms';
import {
  AerisColorPicker,
  type AerisColorFormat,
  type AerisColorPickerChangeEvent,
  type AerisColorPickerPreset,
} from '@aeris-ui/core/color-picker';
import { AerisTabsModule } from '@aeris-ui/core/tabs';

import { ReferenceTableImports } from '../../../../shared/documentation/reference-table.component';
import { CodeBlockComponent } from '../../../../shared/code-block.component';
import { ComponentPageHeaderComponent } from '../../../../shared/documentation/component-page-header/component-page-header.component';
import {
  PageTocComponent,
  type PageTocLink,
} from '../../../../shared/documentation/page-toc/page-toc.component';
import { ProjectedCode } from '../../../../shared/projected-code.directive';
import { FormDemoComponent } from '../shared/form-demo.component';

interface ApiRow {
  readonly name: string;
  readonly type: string;
  readonly defaultValue: string;
  readonly description: string;
}

@Component({
  selector: 'app-color-picker-page',
  imports: [
    ReferenceTableImports,
    AerisColorPicker,
    FormsModule,
    ReactiveFormsModule,
    AerisTabsModule,
    CodeBlockComponent,
    ComponentPageHeaderComponent,
    PageTocComponent,
    ProjectedCode,
    FormDemoComponent,
  ],
  templateUrl: './color-picker.page.html',
  styleUrl: './color-picker.page.scss',
})
export class ColorPickerPage {
  protected readonly brandColor = signal('#2c694b');
  protected readonly areaColor = signal('#336699');
  protected readonly hueColor = signal('#336699');
  protected readonly saturationColor = signal('#336699');
  protected readonly brightnessColor = signal('#336699');
  protected readonly lightnessColor = signal('#336699');
  protected readonly rgbColor = signal('#336699');
  protected readonly sliderOpacity = signal('#33669980');
  protected readonly accentColor = signal('#a88245');
  protected readonly formatColor = signal('#2c694b');
  protected readonly selectedFormat = signal<AerisColorFormat>('hex');
  protected readonly translucentColor = signal('rgba(51, 102, 153, 0.5)');
  protected readonly paletteColor = signal('#2c694b');
  protected readonly paletteOpacity = signal('rgba(51, 102, 153, 0.5)');
  protected readonly namedPresets: readonly AerisColorPickerPreset[] = [
    { value: '#2c694b', label: 'Forest' },
    { value: '#bc6c25', label: 'Copper' },
    { value: '#336699', label: 'Ocean' },
    { value: '#171717', label: 'Ink' },
    { value: '#fafafa', label: 'Paper' },
    { value: '#dda15e', label: 'Caramel (unavailable)', disabled: true },
  ];
  protected readonly invalidColor = signal('');
  protected readonly touched = signal(false);
  protected readonly lastChange = signal('No color change yet');
  protected readonly reactiveColor = new FormControl('#52685b');
  protected templateColor = '#343b37';
  protected readonly invalid = computed(
    () => this.touched() && this.invalidColor().trim().length === 0,
  );

  protected readonly presets: readonly string[] = [
    '#f1f4f2',
    '#2c694b',
    '#52685b',
    '#a88245',
    '#343b37',
  ];

  protected readonly featureLinks: readonly PageTocLink[] = [
    { id: 'color-picker-basic', label: 'Basic' },
    { id: 'color-picker-area', label: 'Color area' },
    { id: 'color-picker-channels', label: 'Color sliders' },
    { id: 'color-picker-rgb', label: 'RGB sliders' },
    { id: 'color-picker-slider-opacity', label: 'Opacity slider' },
    { id: 'color-picker-slider-states', label: 'Slider layout and states' },
    { id: 'color-picker-signal', label: 'Signal value' },
    { id: 'color-picker-formats', label: 'Selectable formats' },
    { id: 'color-picker-opacity', label: 'Opacity' },
    { id: 'color-picker-eyedropper', label: 'Screen sampling' },
    { id: 'color-picker-presets', label: 'Presets' },
    { id: 'color-picker-palette', label: 'Inline palette' },
    { id: 'color-picker-palette-opacity', label: 'Palette opacity' },
    { id: 'color-picker-swatch-only', label: 'Swatch only' },
    { id: 'color-picker-sizes', label: 'Sizes' },
    { id: 'color-picker-appearances', label: 'Appearances' },
    { id: 'color-picker-clear', label: 'Clear button' },
    { id: 'color-picker-states', label: 'States' },
    { id: 'color-picker-validation', label: 'Validation' },
    { id: 'color-picker-forms', label: 'Angular Forms' },
    { id: 'color-picker-events', label: 'Events' },
  ];

  protected readonly apiLinks: readonly PageTocLink[] = [
    { id: 'color-picker-api-inputs', label: 'Inputs' },
    { id: 'color-picker-api-outputs', label: 'Outputs' },
    { id: 'color-picker-api-methods', label: 'Methods' },
  ];

  protected readonly importCode = `import { AerisColorPicker } from '@aeris-ui/core/color-picker';`;

  protected readonly signalCode = `protected readonly brandColor = signal('#2c694b');`;

  protected readonly formatCode = `protected readonly formatColor = signal('#2c694b');
protected readonly selectedFormat = signal<AerisColorFormat>('hex');`;

  protected readonly opacityCode = `protected readonly translucentColor = signal('rgba(51, 102, 153, 0.5)');`;

  protected readonly presetsCode = `protected readonly presets: readonly string[] = [
  '#f1f4f2',
  '#2c694b',
  '#52685b',
  '#a88245',
  '#343b37',
];`;

  protected readonly validationCode = `protected readonly invalidColor = signal('');
protected readonly touched = signal(false);
protected readonly invalid = computed(
  () => this.touched() && this.invalidColor().trim().length === 0,
);`;

  protected readonly formsCode = `protected readonly reactiveColor =
  new FormControl('#52685b');

protected templateColor = '#343b37';`;

  protected readonly eventsCode = `protected readonly lastChange = signal('No color change yet');

protected recordChange(event: AerisColorPickerChangeEvent): void {
  this.lastChange.set(\`Selected \${event.value}\`);
}`;

  protected readonly interfacesCode = `type AerisColorPickerSize = 'xs' | 'sm' | 'md' | 'lg';
type AerisColorPickerAppearance = 'outline' | 'filled';
type AerisColorFormat = 'hex' | 'rgb' | 'hsl';
type AerisColorPickerPresentation = 'picker' | 'palette' | 'area' | 'slider';
type AerisColorPickerChannel = 'hue' | 'saturation' | 'brightness' | 'lightness'
  | 'red' | 'green' | 'blue' | 'alpha';
type AerisColorPickerOrientation = 'horizontal' | 'vertical';

interface AerisColorPickerPreset {
  readonly value: string;
  readonly label?: string;
  readonly disabled?: boolean;
}

interface AerisColorPickerChangeEvent {
  readonly originalEvent: Event;
  readonly value: string;
  readonly hex: string;
}`;

  protected readonly inputs: readonly ApiRow[] = [
    {
      name: 'presentation',
      type: "AerisColorPickerPresentation: 'picker' | 'palette' | 'area' | 'slider'",
      defaultValue: "'picker'",
      description:
        "Options: 'picker', 'palette', 'area', 'slider'. Picker opens the full editor; palette shows preset choices; area shows the saturation/brightness plane; slider edits one color channel. Inline presentations have no trigger or overlay and share value, format, events and forms support.",
    },
    {
      name: 'channel',
      type: 'AerisColorPickerChannel',
      defaultValue: "'hue'",
      description:
        "Channel edited by the slider presentation. Options: 'hue', 'saturation' (HSV), 'brightness' (HSV), 'lightness' (HSL), 'red', 'green', 'blue', 'alpha'. Alpha enables transparent values without requiring the alpha input. Other channels preserve the current opacity when alpha is enabled.",
    },
    {
      name: 'orientation',
      type: 'AerisColorPickerOrientation',
      defaultValue: "'horizontal'",
      description:
        "Slider layout. Options: 'horizontal', 'vertical'. Values increase left to right horizontally and bottom to top vertically, including in RTL layouts.",
    },
    {
      name: 'showDots',
      type: 'boolean',
      defaultValue: 'false',
      description:
        'Shows a decorative precision grid on the area, inline or in the popup. The grid does not change color values.',
    },
    {
      name: 'alpha',
      type: 'boolean',
      defaultValue: 'false',
      description:
        'Enables opacity editing and transparent colors. HEX output uses #RRGGBBAA below full opacity; RGB and HSL use rgba() and hsla(). Opaque values keep their existing format.',
    },
    {
      name: 'opacityLabel',
      type: 'string',
      defaultValue: "'Opacity'",
      description: 'Visible label above the optional opacity slider.',
    },
    {
      name: 'alphaAriaLabel',
      type: 'string',
      defaultValue: "'Opacity'",
      description:
        'Accessible name for the optional opacity slider, which reports its value as a percentage.',
    },
    {
      name: 'clearIconTemplate',
      type: 'TemplateRef<void> | undefined',
      defaultValue: 'undefined',
      description:
        'Replaces only the clear icon artwork. Keep the icon decorative and non-interactive; Aeris retains the control behavior.',
    },
    {
      name: 'eyedropperIconTemplate',
      type: 'TemplateRef<void> | undefined',
      defaultValue: 'undefined',
      description:
        'Replaces only the eyedropper icon artwork. Keep the icon decorative and non-interactive; Aeris retains the control behavior.',
    },
    {
      name: 'closeIconTemplate',
      type: 'TemplateRef<void> | undefined',
      defaultValue: 'undefined',
      description:
        'Replaces only the close icon artwork. Keep the icon decorative and non-interactive; Aeris retains the control behavior.',
    },
    {
      name: 'appendTo',
      type: "'self' | 'body' | HTMLElement | ElementRef<HTMLElement> | TemplateRef<unknown> | null | undefined",
      defaultValue: "global config or 'self'",
      description:
        "Mounts the overlay locally by default and automatically moves it to document.body when a clipping ancestor is detected. Set 'self', 'body', or a DOM/template target explicitly to override detection.",
    },
    {
      name: 'viewportMargin',
      type: 'number | AerisOverlayCollisionPadding',
      defaultValue: '8',
      description:
        'Keeps the panel inside the visual viewport. Per-edge values reserve fixed interface regions.',
    },
    {
      name: 'value',
      type: 'string (model)',
      defaultValue: "'#2c694b'",
      description: 'Current color value with two-way binding and Forms support.',
    },
    {
      name: 'format',
      type: 'AerisColorFormat (model)',
      defaultValue: "'hex'",
      description:
        "Active output format. Users can change it from the panel when format selection is enabled. Options: 'hex', 'rgb', 'hsl'.",
    },
    {
      name: 'inputId',
      type: 'string',
      defaultValue: 'generated',
      description:
        'ID assigned to the trigger, slider input, inline area, or palette group. Use ariaLabelledBy to label a non-native area or palette.',
    },
    {
      name: 'name',
      type: 'string',
      defaultValue: "''",
      description: 'Native form field name submitted through a hidden input.',
    },
    {
      name: 'formats',
      type: 'readonly AerisColorFormat[]',
      defaultValue: "['hex', 'rgb', 'hsl']",
      description: "Formats offered by the panel format selector. Options: 'hex', 'rgb', 'hsl'.",
    },
    {
      name: 'placeholder',
      type: 'string',
      defaultValue: "'Enter color'",
      description: 'Placeholder for the optional text input.',
    },
    {
      name: 'ariaLabel',
      type: 'string | undefined',
      defaultValue: 'undefined',
      description:
        'Accessible name for the trigger or inline control when no visible label is available. Sliders otherwise use their channel label.',
    },
    {
      name: 'ariaLabelledBy',
      type: 'string | undefined',
      defaultValue: 'undefined',
      description: 'IDs of visible elements that label the trigger or inline control.',
    },
    {
      name: 'ariaDescribedBy',
      type: 'string | undefined',
      defaultValue: 'undefined',
      description: 'IDs of help and validation messages.',
    },
    {
      name: 'triggerAriaLabel',
      type: 'string',
      defaultValue: "'Choose color'",
      description: 'Accessible name for the visible trigger button.',
    },
    {
      name: 'nativeAriaLabel',
      type: 'string',
      defaultValue: "'Color picker'",
      description: 'Deprecated compatibility alias used when panelAriaLabel is empty.',
    },
    {
      name: 'panelAriaLabel',
      type: 'string',
      defaultValue: "''",
      description: 'Accessible name for the custom picker dialog.',
    },
    {
      name: 'textAriaLabel',
      type: 'string',
      defaultValue: "'Color value'",
      description: 'Accessible name for the text input.',
    },
    {
      name: 'formatAriaLabel',
      type: 'string',
      defaultValue: "'Color format'",
      description: 'Accessible name for the format selector.',
    },
    {
      name: 'hueAriaLabel',
      type: 'string',
      defaultValue: "'Hue'",
      description: 'Accessible name for the hue slider.',
    },
    {
      name: 'planeAriaLabel',
      type: 'string',
      defaultValue: "'Saturation and brightness'",
      description: 'Accessible name for the two-dimensional color plane.',
    },
    {
      name: 'presetsAriaLabel',
      type: 'string',
      defaultValue: "'Preset colors'",
      description: 'Accessible name for the preset list.',
    },
    {
      name: 'presetsLabel',
      type: 'string',
      defaultValue: "'Presets'",
      description: 'Visible heading shown above preset colors in the panel.',
    },
    {
      name: 'emptyLabel',
      type: 'string',
      defaultValue: "'No color'",
      description: 'Visible value text when the value is empty.',
    },
    {
      name: 'clearButtonAriaLabel',
      type: 'string',
      defaultValue: "'Clear color'",
      description: 'Accessible name for the clear button.',
    },
    {
      name: 'closeButtonAriaLabel',
      type: 'string',
      defaultValue: "'Close color picker'",
      description: 'Accessible name for panel dismissal controls.',
    },
    {
      name: 'eyeDropperAriaLabel',
      type: 'string',
      defaultValue: "'Pick a color from the screen'",
      description: 'Accessible name for the optional browser-provided eyedropper action.',
    },
    {
      name: 'size',
      type: 'AerisColorPickerSize',
      defaultValue: "'md'",
      description: "Control height and typography size. Options: 'xs', 'sm', 'md', 'lg'.",
    },
    {
      name: 'appearance',
      type: 'AerisColorPickerAppearance',
      defaultValue: "'outline'",
      description: "Outlined or filled visual treatment. Options: 'outline', 'filled'.",
    },
    {
      name: 'presets',
      type: 'readonly (string | AerisColorPickerPreset)[]',
      defaultValue: '[]',
      description:
        'Preset colors in the panel or inline palette. Accepts color strings or objects with value, optional accessible label and disabled state. Invalid colors are omitted and equivalent presets are deduplicated. With alpha enabled, presets without explicit opacity inherit the current opacity; explicit alpha uses its own opacity, including #336699ff for full opacity. A check mark identifies the selected color without relying on hue.',
    },
    {
      name: 'showInput',
      type: 'boolean',
      defaultValue: 'true',
      description: 'Shows the editable text value input next to the trigger.',
    },
    {
      name: 'showValue',
      type: 'boolean',
      defaultValue: 'true',
      description:
        'Shows the formatted color text inside the trigger. When false, the trigger becomes a square swatch button.',
    },
    {
      name: 'showFormat',
      type: 'boolean',
      defaultValue: 'true',
      description: 'Shows the format selector when more than one format is available.',
    },
    {
      name: 'showEyeDropper',
      type: 'boolean',
      defaultValue: 'true',
      description:
        'Shows screen-color sampling when the secure-context EyeDropper API is available.',
    },
    {
      name: 'clearable',
      type: 'boolean',
      defaultValue: 'false',
      description: 'Shows a clear action while a value exists.',
    },
    {
      name: 'disabled',
      type: 'boolean',
      defaultValue: 'false',
      description: 'Disables interaction and form submission.',
    },
    {
      name: 'readonly',
      type: 'boolean',
      defaultValue: 'false',
      description: 'Allows the value to be read without editing.',
    },
    {
      name: 'required',
      type: 'boolean',
      defaultValue: 'false',
      description:
        'Marks the picker text input as required and describes the requirement on the popup trigger. For palette presentation, configure a required validator in your Angular form.',
    },
    {
      name: 'requiredDescription',
      type: 'string',
      defaultValue: "'Required field.'",
      description:
        'Accessible description appended to the popup trigger when required. Override it to translate the message, or use an empty string if your own description already explains the requirement.',
    },
    {
      name: 'invalid',
      type: 'boolean',
      defaultValue: 'false',
      description: 'Applies invalid styling and synchronizes aria-invalid.',
    },
    {
      name: 'touched',
      type: 'boolean | null',
      defaultValue: 'null',
      description:
        'Controls when invalid presentation is shown. Null preserves immediate manual invalid state; false defers it; true displays it.',
    },
    {
      name: 'fluid',
      type: 'boolean',
      defaultValue: 'false',
      description: 'Fills the available inline space.',
    },
  ];

  protected readonly outputs: readonly ApiRow[] = [
    {
      name: 'valueChange',
      type: 'string',
      defaultValue: '-',
      description: 'Emitted automatically by the value model.',
    },
    {
      name: 'formatChange',
      type: 'AerisColorFormat',
      defaultValue: '-',
      description:
        "Emitted automatically when the format model changes. Options: 'hex', 'rgb', 'hsl'.",
    },
    {
      name: 'changed',
      type: 'AerisColorPickerChangeEvent',
      defaultValue: '-',
      description:
        'Emitted when the user commits a plane, hue, format, text, preset, or screen-sampled change.',
    },
    {
      name: 'focused',
      type: 'FocusEvent',
      defaultValue: '-',
      description: 'Emitted when an editable picker control receives focus.',
    },
    {
      name: 'blurred',
      type: 'FocusEvent',
      defaultValue: '-',
      description: 'Emitted when an editable picker control loses focus.',
    },
    {
      name: 'touch',
      type: 'void',
      defaultValue: '-',
      description: 'Emitted when focus leaves the complete picker.',
    },
    {
      name: 'cleared',
      type: 'void',
      defaultValue: '-',
      description: 'Emitted after the clear action succeeds.',
    },
    {
      name: 'opened',
      type: 'void',
      defaultValue: '-',
      description: 'Emitted after the custom picker panel opens.',
    },
    {
      name: 'closed',
      type: 'void',
      defaultValue: '-',
      description: 'Emitted after the custom picker panel closes.',
    },
  ];

  protected readonly methods: readonly ApiRow[] = [
    {
      name: 'focus(options?)',
      type: 'void',
      defaultValue: '-',
      description:
        'Moves focus to the trigger, inline area, channel slider, or current enabled preset in palette presentation.',
    },
    {
      name: 'open()',
      type: 'void',
      defaultValue: '-',
      description:
        'Opens the custom picker panel and focuses the color plane. Has no effect in palette, area, or slider presentation.',
    },
    {
      name: 'close(restoreFocus?)',
      type: 'void',
      defaultValue: '-',
      description: 'Closes the panel and optionally restores trigger focus.',
    },
    {
      name: 'toggle()',
      type: 'void',
      defaultValue: '-',
      description: 'Toggles the custom picker panel.',
    },
    {
      name: 'clear()',
      type: 'void',
      defaultValue: '-',
      description: 'Clears the value and restores focus.',
    },
    {
      name: 'reset()',
      type: 'void',
      defaultValue: '-',
      description: 'Restores the default Aeris palette color.',
    },
  ];

  protected recordChange(event: AerisColorPickerChangeEvent): void {
    this.lastChange.set(`Selected ${event.value}`);
  }
}
