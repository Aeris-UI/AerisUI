import { Component, computed, signal } from '@angular/core';
import { FormControl, FormsModule, ReactiveFormsModule } from '@angular/forms';
import { FormField, form, required, submit } from '@angular/forms/signals';
import { AerisButton } from '@aeris-ui/core/button';
import { AerisNativeSelect } from '@aeris-ui/core/select/native';
import {
  AerisSelect,
  type AerisSelectChangeEvent,
  type AerisSelectLazyLoadEvent,
  type AerisSelectOption,
} from '@aeris-ui/core/select';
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
  selector: 'app-select-page',
  imports: [
    ReferenceTableImports,
    AerisNativeSelect,
    AerisButton,
    FormField,
    AerisSelect,
    FormsModule,
    ReactiveFormsModule,
    AerisTabsModule,
    CodeBlockComponent,
    ComponentPageHeaderComponent,
    PageTocComponent,
    ProjectedCode,
    FormDemoComponent,
  ],
  templateUrl: './select.page.html',
  styleUrl: './select.page.scss',
})
export class SelectPage {
  protected readonly nativeData = signal({ region: '' });
  protected readonly nativeFields = form(this.nativeData, (path) => required(path.region));
  protected readonly nativeSubmitted = signal(false);
  protected readonly nativeMultiple = new FormControl(['design'], { nonNullable: true });
  protected readonly role = signal<string | null>('engineer');
  protected readonly country = signal<string | null>(null);
  protected readonly invalidRole = signal<string | null>(null);
  protected readonly team = signal<string | null>('design');
  protected readonly clearableRole = signal<string | null>('designer');
  protected readonly editableRole = signal<string | null>('Custom specialist');
  protected readonly virtualRole = signal<string | null>(null);
  protected readonly virtualRange = signal('No range requested');
  protected readonly lastChange = signal('No interaction');
  protected readonly roleInvalid = computed(() => this.invalidRole() === null);
  protected readonly reactiveRole = new FormControl<string | null>('engineer');
  protected templateRole: string | null = 'designer';

  protected readonly roles: readonly AerisSelectOption[] = [
    { label: 'Product designer', value: 'designer' },
    { label: 'Software engineer', value: 'engineer' },
    { label: 'Product manager', value: 'manager' },
    { label: 'Quality engineer', value: 'quality', disabled: true },
  ];
  protected readonly richRoles: readonly AerisSelectOption[] = [
    {
      label: 'Product designer',
      value: 'designer',
      description: 'Designs product workflows and interfaces',
    },
    {
      label: 'Software engineer',
      value: 'engineer',
      description: 'Builds and maintains applications',
    },
    {
      label: 'Product manager',
      value: 'manager',
      description: 'Coordinates strategy and delivery',
    },
  ];

  protected readonly countries: readonly AerisSelectOption[] = [
    { label: 'Austria', value: 'at', group: 'Europe' },
    { label: 'Germany', value: 'de', group: 'Europe' },
    { label: 'Serbia', value: 'rs', group: 'Europe' },
    { label: 'Canada', value: 'ca', group: 'North America' },
    { label: 'Mexico', value: 'mx', group: 'North America' },
    { label: 'United States', value: 'us', group: 'North America' },
    { label: 'Japan', value: 'jp', group: 'Asia Pacific' },
    { label: 'New Zealand', value: 'nz', group: 'Asia Pacific' },
    { label: 'Singapore', value: 'sg', group: 'Asia Pacific' },
  ];

  protected readonly teams: readonly AerisSelectOption[] = [
    { label: 'Design system', value: 'design' },
    { label: 'Web platform', value: 'platform' },
    { label: 'Accessibility', value: 'a11y' },
  ];
  protected readonly largeOptions: readonly AerisSelectOption[] = Array.from(
    { length: 1000 },
    (_, index) => ({
      label: `Workspace ${String(index + 1).padStart(4, '0')}`,
      value: `workspace-${index + 1}`,
    }),
  );

  protected readonly featureLinks: readonly PageTocLink[] = [
    { id: 'select-basic', label: 'Basic' },
    { id: 'select-model', label: 'Signal model' },
    { id: 'select-checkmark', label: 'Selection mark' },
    { id: 'select-editable', label: 'Editable value' },
    { id: 'select-filter', label: 'Filtering' },
    { id: 'select-filter-options', label: 'Filter options' },
    { id: 'select-groups', label: 'Groups' },
    { id: 'select-descriptions', label: 'Option descriptions' },
    { id: 'select-templates', label: 'Templates' },
    { id: 'select-panel-content', label: 'Panel content' },
    { id: 'select-virtual-scroll', label: 'Virtual scrolling' },
    { id: 'select-clearable', label: 'Clear button' },
    { id: 'select-sizes', label: 'Sizes' },
    { id: 'select-states', label: 'Appearances and states' },
    { id: 'select-feedback', label: 'Loading and empty' },
    { id: 'select-native-form', label: 'Native form value' },
    { id: 'select-angular-forms', label: 'Angular Forms' },
    { id: 'select-native', label: 'Native select' },
    { id: 'select-native-sizes', label: 'Native sizing and appearance' },
    { id: 'select-native-multiple', label: 'Native multiple selection' },
    { id: 'select-native-forms', label: 'Native Signal Forms' },
  ];

  protected readonly apiLinks: readonly PageTocLink[] = [
    { id: 'select-native-api', label: 'Native select inputs' },
    { id: 'select-api-inputs', label: 'Inputs' },
    { id: 'select-api-outputs', label: 'Outputs' },
    { id: 'select-api-templates', label: 'Templates' },
    { id: 'select-api-methods', label: 'Methods' },
  ];

  protected readonly importCode = `import { AerisSelect, type AerisSelectOption } from '@aeris-ui/core/select';`;
  protected readonly nativeImportCode = `import { AerisNativeSelect } from '@aeris-ui/core/select/native';`;
  protected readonly nativeInputs: readonly ApiRow[] = [
    {
      name: 'controlSize',
      type: "AerisNativeSelectSize: 'xs' | 'sm' | 'md' | 'lg'",
      defaultValue: "'md'",
      description:
        'Visual field size. This deliberately does not replace the native numeric size attribute, which controls visible option rows.',
    },
    {
      name: 'appearance',
      type: "AerisNativeSelectAppearance: 'outline' | 'filled'",
      defaultValue: "'outline'",
      description:
        'Closed-control surface. Options: outline, filled. The native browser picker and option rendering remain platform-owned.',
    },
    {
      name: 'fluid',
      type: 'boolean',
      defaultValue: 'false',
      description:
        'Fills the available inline width. Also supported as a descendant of Aeris Fluid.',
    },
    {
      name: 'invalid',
      type: 'boolean',
      defaultValue: 'false',
      description:
        'Explicit invalid state, synchronized with aria-invalid. Native required validation uses :user-invalid independently.',
    },
    {
      name: 'touched',
      type: 'boolean | null',
      defaultValue: 'null',
      description:
        'Null preserves immediate explicit invalid presentation; false defers it; true displays invalid state. Signal Forms supplies invalid and touched automatically.',
    },
  ];
  protected readonly modelCode = `protected readonly role = signal<string | null>('engineer');

protected readonly roles: readonly AerisSelectOption[] = [
  { label: 'Product designer', value: 'designer' },
  { label: 'Software engineer', value: 'engineer' },
  { label: 'Product manager', value: 'manager' },
];`;
  protected readonly groupedCode = `protected readonly country =
  signal<string | null>(null);

protected readonly countries: readonly AerisSelectOption[] = [
  { label: 'Austria', value: 'at', group: 'Europe' },
  { label: 'Canada', value: 'ca', group: 'North America' },
  { label: 'Japan', value: 'jp', group: 'Asia Pacific' },
];`;
  protected readonly richOptionsCode = `protected readonly richRoles:
  readonly AerisSelectOption[] = [
    {
      label: 'Product designer',
      value: 'designer',
      description: 'Designs product workflows and interfaces',
    },
  ];`;
  protected readonly templateCode = `protected readonly team =
  signal<string | null>('design');

protected readonly teams: readonly AerisSelectOption[] = [
  { label: 'Design system', value: 'design' },
  { label: 'Web platform', value: 'platform' },
  { label: 'Accessibility', value: 'a11y' },
];`;
  protected readonly templateCssCode = `.team-mark {
  width: 0.625rem;
  height: 0.625rem;
  border-radius: 50%;
  background: var(--primary);
}

.team-mark[data-team='platform'] {
  background: #52685b;
}

.team-mark[data-team='a11y'] {
  background: #343b37;
}

.selected-team,
.team-option {
  display: flex;
  align-items: center;
  gap: 0.625rem;
}`;
  protected readonly stateCode = `protected readonly invalidRole =
  signal<string | null>(null);

protected readonly roleInvalid = computed(
  () => this.invalidRole() === null,
);`;
  protected readonly virtualCode = `protected readonly virtualRole =
  signal<string | null>(null);

protected readonly largeOptions: readonly AerisSelectOption[] =
  Array.from({ length: 1000 }, (_, index) => ({
    label: \`Workspace \${String(index + 1).padStart(4, '0')}\`,
    value: \`workspace-\${index + 1}\`,
  }));

protected recordLazyRange(event: AerisSelectLazyLoadEvent): void {
  this.virtualRange.set(
    \`Requested \${event.first}–\${event.last}\`,
  );
}`;
  protected readonly formsCode = `protected readonly reactiveRole =
  new FormControl<string | null>('engineer');

protected templateRole: string | null = 'designer';`;
  protected readonly interfacesCode = `type AerisNativeSelectSize = 'xs' | 'sm' | 'md' | 'lg';
type AerisNativeSelectAppearance = 'outline' | 'filled';
type AerisSelectSize = 'xs' | 'sm' | 'md' | 'lg';
type AerisSelectAppearance = 'outline' | 'filled';
type AerisSelectFilterMatchMode =
  | 'contains'
  | 'startsWith'
  | 'endsWith'
  | 'equals';

interface AerisSelectOption {
  readonly label: string;
  readonly value: string;
  readonly disabled?: boolean;
  readonly description?: string;
  readonly group?: string;
}

interface AerisSelectChangeEvent {
  readonly originalEvent: Event;
  readonly value: string;
  readonly option: AerisSelectOption;
}

interface AerisSelectFilterEvent {
  readonly originalEvent: Event;
  readonly query: string;
}

interface AerisSelectLazyLoadEvent {
  readonly first: number;
  readonly last: number;
  readonly query: string;
}`;

  protected readonly inputs: readonly ApiRow[] = [
    {
      name: 'checkIconTemplate',
      type: 'TemplateRef<void> | undefined',
      defaultValue: 'undefined',
      description:
        'Replaces only the check icon artwork. Keep the icon decorative and non-interactive; Aeris retains the control behavior.',
    },
    {
      name: 'filterClearIconTemplate',
      type: 'TemplateRef<void> | undefined',
      defaultValue: 'undefined',
      description:
        'Replaces only the filter clear icon artwork. Keep the icon decorative and non-interactive; Aeris retains the control behavior.',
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
        'Keeps the options panel inside the visual viewport. Use per-edge values to reserve fixed headers or bottom navigation.',
    },
    {
      name: 'options',
      type: 'readonly AerisSelectOption[]',
      defaultValue: 'required',
      description: 'Available options in display order.',
    },
    {
      name: 'value',
      type: 'string | null (model)',
      defaultValue: 'null',
      description: 'Selected option value with two-way binding and Forms support.',
    },
    {
      name: 'inputId',
      type: 'string',
      defaultValue: 'generated',
      description: 'ID assigned to the combobox trigger for visible labels.',
    },
    {
      name: 'name',
      type: 'string',
      defaultValue: "''",
      description: 'Creates a hidden native form value when a selection exists.',
    },
    {
      name: 'placeholder',
      type: 'string',
      defaultValue: "'Select an option'",
      description: 'Text displayed without a selection.',
    },
    {
      name: 'ariaLabel',
      type: 'string',
      defaultValue: "''",
      description: 'Accessible name when no visible label is associated.',
    },
    {
      name: 'ariaLabelledBy',
      type: 'string',
      defaultValue: "''",
      description: 'IDs of elements that label the combobox.',
    },
    {
      name: 'ariaDescribedBy',
      type: 'string',
      defaultValue: "''",
      description: 'IDs of help and validation messages.',
    },
    {
      name: 'listboxAriaLabel',
      type: 'string',
      defaultValue: "'Options'",
      description: 'Accessible name for the options list.',
    },
    {
      name: 'size',
      type: 'AerisSelectSize',
      defaultValue: "'md'",
      description: "Control height and typography size. Options: 'xs', 'sm', 'md', 'lg'.",
    },
    {
      name: 'appearance',
      type: 'AerisSelectAppearance',
      defaultValue: "'outline'",
      description: "Outlined or filled visual treatment. Options: 'outline', 'filled'.",
    },
    {
      name: 'disabled',
      type: 'boolean',
      defaultValue: 'false',
      description: 'Disables opening, selection, clearing, and Forms interaction.',
    },
    {
      name: 'required',
      type: 'boolean',
      defaultValue: 'false',
      description: 'Exposes aria-required for validation.',
    },
    {
      name: 'invalid',
      type: 'boolean',
      defaultValue: 'false',
      description: 'Applies invalid styling and aria-invalid.',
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
      description: 'Fills the available inline width.',
    },
    {
      name: 'minWidth',
      type: 'string',
      defaultValue: "''",
      description:
        'Optional CSS minimum inline size. The control can shrink to zero when this is omitted.',
    },
    {
      name: 'checkmark',
      type: 'boolean',
      defaultValue: 'true',
      description: 'Shows a selection mark beside the selected option.',
    },
    {
      name: 'editable',
      type: 'boolean',
      defaultValue: 'false',
      description: 'Allows free-form values in addition to listed options.',
    },
    {
      name: 'filter',
      type: 'boolean',
      defaultValue: 'false',
      description: 'Adds an accessible search field to the options panel.',
    },
    {
      name: 'filterValue',
      type: 'string (model)',
      defaultValue: "''",
      description: 'Controlled filter query with two-way binding.',
    },
    {
      name: 'filterMatchMode',
      type: 'AerisSelectFilterMatchMode',
      defaultValue: "'contains'",
      description:
        "Matching strategy for local filtering. Options: 'contains', 'startsWith', 'endsWith', 'equals'.",
    },
    {
      name: 'filterFields',
      type: "readonly ('label' | 'description' | 'group')[]",
      defaultValue: "['label']",
      description: 'Option fields included in local filtering.',
    },
    {
      name: 'filterLocale',
      type: 'string | undefined',
      defaultValue: 'undefined',
      description: 'Locale for case-insensitive filtering. Defaults to the Aeris locale.',
    },
    {
      name: 'filterPlaceholder',
      type: 'string',
      defaultValue: "'Search options'",
      description: 'Visible filter placeholder.',
    },
    {
      name: 'filterAriaLabel',
      type: 'string',
      defaultValue: "'Search options'",
      description: 'Accessible name for the filter field.',
    },
    {
      name: 'showFilterClear',
      type: 'boolean',
      defaultValue: 'false',
      description: 'Shows a button that clears the current filter query.',
    },
    {
      name: 'filterClearAriaLabel',
      type: 'string',
      defaultValue: "'Clear search'",
      description: 'Accessible name for filter clearing.',
    },
    {
      name: 'resetFilterOnClose',
      type: 'boolean',
      defaultValue: 'true',
      description: 'Resets the filter whenever the panel closes.',
    },
    {
      name: 'autofocusFilter',
      type: 'boolean',
      defaultValue: 'true',
      description: 'Moves focus to the filter when the panel opens.',
    },
    {
      name: 'emptyMessage',
      type: 'string',
      defaultValue: "'No options available'",
      description: 'Message displayed when options is empty.',
    },
    {
      name: 'emptyFilterMessage',
      type: 'string',
      defaultValue: "'No matching options'",
      description: 'Message displayed when filtering has no matches.',
    },
    {
      name: 'clearable',
      type: 'boolean',
      defaultValue: 'false',
      description: 'Shows a suffix button when a selection can be cleared.',
    },
    {
      name: 'clearButtonAriaLabel',
      type: 'string',
      defaultValue: "'Clear selection'",
      description: 'Accessible name for the clear button.',
    },
    {
      name: 'loading',
      type: 'boolean',
      defaultValue: 'false',
      description: 'Shows busy state and prevents option rendering.',
    },
    {
      name: 'loadingMessage',
      type: 'string',
      defaultValue: "'Loading options'",
      description: 'Live status text during loading.',
    },
    {
      name: 'panelMaxHeight',
      type: 'string',
      defaultValue: "'18rem'",
      description: 'Maximum scrollable list height as a CSS length.',
    },
    {
      name: 'panelClass',
      type: 'string',
      defaultValue: "''",
      description: 'Additional class applied to the options panel.',
    },
    {
      name: 'focusOnHover',
      type: 'boolean',
      defaultValue: 'true',
      description: 'Updates the active option when the pointer moves over it.',
    },
    {
      name: 'selectOnFocus',
      type: 'boolean',
      defaultValue: 'false',
      description: 'Updates value whenever active option focus changes.',
    },
    {
      name: 'autoOptionFocus',
      type: 'boolean',
      defaultValue: 'true',
      description: 'Activates the selected or first enabled option on open.',
    },
    {
      name: 'autoDisplayFirst',
      type: 'boolean',
      defaultValue: 'false',
      description: 'Selects the first enabled option when opening an empty Select.',
    },
    {
      name: 'virtualScroll',
      type: 'boolean',
      defaultValue: 'false',
      description: 'Renders only the visible range for large flat option sets.',
    },
    {
      name: 'virtualItemSize',
      type: 'number',
      defaultValue: '40',
      description: 'Fixed option height in pixels used by virtualization.',
    },
    {
      name: 'virtualBuffer',
      type: 'number',
      defaultValue: '4',
      description: 'Extra options rendered above and below the viewport.',
    },
    {
      name: 'lazy',
      type: 'boolean',
      defaultValue: 'false',
      description: 'Emits lazyLoad ranges while a virtualized list scrolls.',
    },
  ];

  protected recordChange(event: AerisSelectChangeEvent): void {
    this.lastChange.set(`Selected ${event.option.label}`);
  }

  protected async validateNativeSelect(event: Event): Promise<void> {
    event.preventDefault();
    this.nativeSubmitted.set(await submit(this.nativeFields, async () => undefined));
  }

  protected recordLazyRange(event: AerisSelectLazyLoadEvent): void {
    this.virtualRange.set(`Requested ${event.first}-${event.last}`);
  }
}
