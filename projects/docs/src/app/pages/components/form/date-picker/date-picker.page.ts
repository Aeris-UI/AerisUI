import { Component, computed, signal } from '@angular/core';
import { FormControl, FormsModule, ReactiveFormsModule } from '@angular/forms';
import { FormField, form, required, submit } from '@angular/forms/signals';
import { AerisButton } from '@aeris-ui/core/button';
import {
  AerisDatePicker,
  type AerisDatePickerChangeEvent,
  type AerisDatePickerValue,
} from '@aeris-ui/core/date-picker';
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
  selector: 'app-date-picker-page',
  imports: [
    ReferenceTableImports,
    AerisDatePicker,
    AerisButton,
    FormField,
    FormsModule,
    ReactiveFormsModule,
    AerisTabsModule,
    CodeBlockComponent,
    ComponentPageHeaderComponent,
    PageTocComponent,
    ProjectedCode,
    FormDemoComponent,
  ],
  templateUrl: './date-picker.page.html',
  styleUrl: './date-picker.page.scss',
})
export class DatePickerPage {
  protected readonly profile = signal<{ birthday: Date | null }>({ birthday: null });
  protected readonly profileForm = form(this.profile, (path) => required(path.birthday));
  protected readonly savedDate = signal('Not saved yet');
  protected saveProfile(event: Event): void {
    event.preventDefault();
    void submit(this.profileForm, async () => {
      this.savedDate.set(this.profile().birthday?.toLocaleDateString() || 'No date');
    });
  }

  protected readonly typedDate = signal<AerisDatePickerValue>(new Date(2026, 5, 11));
  protected readonly basicDate = signal<AerisDatePickerValue>(new Date(2026, 5, 18));
  protected readonly meetingDate = signal<AerisDatePickerValue>(new Date(2026, 5, 18, 14, 30));
  protected readonly reminderTime = signal<AerisDatePickerValue>(new Date(2026, 5, 18, 9, 15));
  protected readonly lastChange = signal('No selection change yet');
  protected readonly range = signal<AerisDatePickerValue>({
    start: new Date(2026, 5, 8),
    end: new Date(2026, 5, 12),
  });
  protected readonly multiple = signal<AerisDatePickerValue>([
    new Date(2026, 5, 4),
    new Date(2026, 5, 11),
    new Date(2026, 5, 25),
  ]);
  protected readonly constrainedDate = signal<AerisDatePickerValue>(null);
  protected readonly overlayViewportMargin = { top: 16, right: 16, bottom: 72, left: 16 } as const;
  protected readonly validationDate = signal<AerisDatePickerValue>(null);
  protected readonly validationTouched = signal(false);
  protected readonly validationInvalid = computed(
    () => this.validationTouched() && this.validationDate() === null,
  );
  protected readonly reactiveDate = new FormControl<AerisDatePickerValue>(new Date(2026, 6, 3));
  protected templateDate: AerisDatePickerValue = new Date(2026, 6, 14);

  protected readonly minDate = new Date(2026, 5, 5);
  protected readonly maxDate = new Date(2026, 6, 25);
  protected readonly disabledDates = [new Date(2026, 5, 12), new Date(2026, 5, 19)];
  protected readonly disablePast = (date: Date): boolean => date < new Date(2026, 5, 11);

  protected readonly featureLinks: readonly PageTocLink[] = [
    { id: 'date-picker-basic', label: 'Basic' },
    { id: 'date-picker-editable', label: 'Typed entry' },
    { id: 'date-picker-signal-forms', label: 'Signal Forms' },
    { id: 'date-picker-collision', label: 'Constrained viewport' },
    { id: 'date-picker-time', label: 'Date and time' },
    { id: 'date-picker-selection', label: 'Selection modes' },
    { id: 'date-picker-constraints', label: 'Constraints' },
    { id: 'date-picker-multiple-months', label: 'Multiple months' },
    { id: 'date-picker-views', label: 'Month and year views' },
    { id: 'date-picker-inline', label: 'Inline calendar' },
    { id: 'date-picker-localization', label: 'Localization' },
    { id: 'date-picker-sizes', label: 'Sizes' },
    { id: 'date-picker-states', label: 'Appearances and states' },
    { id: 'date-picker-validation', label: 'Validation' },
    { id: 'date-picker-forms', label: 'Angular Forms' },
  ];

  protected readonly apiLinks: readonly PageTocLink[] = [
    { id: 'date-picker-api-inputs', label: 'Inputs' },
    { id: 'date-picker-api-outputs', label: 'Outputs' },
    { id: 'date-picker-api-methods', label: 'Methods' },
  ];

  protected readonly importCode = `import { AerisDatePicker } from '@aeris-ui/core/date-picker';`;

  protected readonly signalFormsCode = `protected readonly profile = signal<{ birthday: Date | null }>({ birthday: null });
protected readonly profileForm = form(this.profile, (path) => required(path.birthday));
protected readonly savedDate = signal('Not saved yet');
protected saveProfile(event: Event): void {
  event.preventDefault();
  void submit(this.profileForm, async () => {
    this.savedDate.set(this.profile().birthday?.toLocaleDateString() || 'No date');
  });
}`;

  protected readonly basicCode = `protected readonly basicDate =
  signal<AerisDatePickerValue>(
    new Date(2026, 5, 18),
  );

protected recordChange(
  event: AerisDatePickerChangeEvent,
): void {
  const value = event.value;
  this.lastChange.set(
    value instanceof Date
      ? value.toLocaleDateString()
      : 'Selection updated',
  );
}`;

  protected readonly selectionCode = `protected readonly range =
  signal<AerisDatePickerValue>({
    start: new Date(2026, 5, 8),
    end: new Date(2026, 5, 12),
  });

protected readonly multiple =
  signal<AerisDatePickerValue>([
    new Date(2026, 5, 4),
    new Date(2026, 5, 11),
    new Date(2026, 5, 25),
  ]);`;

  protected readonly timeCode = `protected readonly meetingDate =
  signal<AerisDatePickerValue>(
    new Date(2026, 5, 18, 14, 30),
  );

protected readonly reminderTime =
  signal<AerisDatePickerValue>(
    new Date(2026, 5, 18, 9, 15),
  );`;

  protected readonly constraintsCode = `protected readonly minDate =
  new Date(2026, 5, 5);
protected readonly maxDate =
  new Date(2026, 6, 25);
protected readonly disabledDates = [
  new Date(2026, 5, 12),
  new Date(2026, 5, 19),
];

protected readonly disablePast = (
  date: Date,
): boolean => date < new Date(2026, 5, 11);`;

  protected readonly collisionCode = `protected readonly overlayViewportMargin = {
  top: 16,
  right: 16,
  bottom: 72,
  left: 16,
} as const;`;

  protected readonly collisionCss = `.collision-demo {
  min-height: 18rem;
  display: flex;
  align-items: flex-end;
  padding: 1rem;
  border-radius: 0.75rem;
  background: var(--aeris-surface-2);
  overflow: hidden;
}`;

  protected readonly validationCode = `protected readonly validationDate =
  signal<AerisDatePickerValue>(null);
protected readonly validationTouched = signal(false);
protected readonly validationInvalid = computed(
  () =>
    this.validationTouched() &&
    this.validationDate() === null,
);`;

  protected readonly formsCode = `protected readonly reactiveDate =
  new FormControl<AerisDatePickerValue>(
    new Date(2026, 6, 3),
  );

protected templateDate: AerisDatePickerValue =
  new Date(2026, 6, 14);`;

  protected readonly interfacesCode = `type AerisDatePickerSize =
  | 'xs' | 'sm' | 'md' | 'lg';

type AerisDatePickerAppearance =
  | 'outline' | 'filled';

type AerisDatePickerSelectionMode =
  | 'single' | 'multiple' | 'range';

type AerisDatePickerView =
  | 'day' | 'month' | 'year';

type AerisDatePickerDateStyle =
  | 'short' | 'medium' | 'long' | 'full';

type AerisDatePickerMode =
  | 'date' | 'dateTime' | 'time';

type AerisDatePickerHourCycle =
  | '12' | '24';

interface AerisDateRange {
  readonly start: Date | null;
  readonly end: Date | null;
}

type AerisDatePickerValue =
  | Date
  | readonly Date[]
  | AerisDateRange
  | null;

interface AerisDatePickerChangeEvent {
  readonly originalEvent: Event;
  readonly value: AerisDatePickerValue;
}`;

  protected readonly inputs: readonly ApiRow[] = [
    {
      name: 'clearIconTemplate',
      type: 'TemplateRef<void> | undefined',
      defaultValue: 'undefined',
      description:
        'Replaces only the clear icon artwork. Keep the icon decorative and non-interactive; Aeris retains the control behavior.',
    },
    {
      name: 'calendarIconTemplate',
      type: 'TemplateRef<void> | undefined',
      defaultValue: 'undefined',
      description:
        'Replaces only the calendar icon artwork. Keep the icon decorative and non-interactive; Aeris retains the control behavior.',
    },
    {
      name: 'dropdownIconTemplate',
      type: 'TemplateRef<void> | undefined',
      defaultValue: 'undefined',
      description:
        'Replaces only the dropdown icon artwork. Keep the icon decorative and non-interactive; Aeris retains the control behavior.',
    },
    {
      name: 'previousIconTemplate',
      type: 'TemplateRef<void> | undefined',
      defaultValue: 'undefined',
      description:
        'Replaces only the previous icon artwork. Keep the icon decorative and non-interactive; Aeris retains the control behavior.',
    },
    {
      name: 'nextIconTemplate',
      type: 'TemplateRef<void> | undefined',
      defaultValue: 'undefined',
      description:
        'Replaces only the next icon artwork. Keep the icon decorative and non-interactive; Aeris retains the control behavior.',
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
        'Keeps the calendar inside the visual viewport. Use per-edge values to reserve fixed headers or bottom navigation.',
    },
    {
      name: 'value',
      type: 'AerisDatePickerValue (model)',
      defaultValue: 'null',
      description:
        'Selected local Date, date array, or range according to selectionMode. Time-only mode still uses a Date as a clock-value carrier; it does not return a time string. Null clears the selection.',
    },
    {
      name: 'selectionMode',
      type: 'AerisDatePickerSelectionMode',
      defaultValue: "'single'",
      description:
        "Selects one date, multiple independent dates, or a start/end range. Options: 'single', 'multiple', 'range'.",
    },
    {
      name: 'view',
      type: 'AerisDatePickerView',
      defaultValue: "'day'",
      description:
        'Chooses day, month, or year selection granularity. The trigger matches that precision; month selections use day 1 and year selections use January 1. The model remains a local Date.',
    },
    {
      name: 'editable',
      type: 'boolean',
      defaultValue: 'false',
      description:
        'Enables locale-ordered typed date, date-time or time segments for non-inline single selection, including month/year views, 12/24-hour cycles and optional seconds. The popup remains available from its button or Alt+Down. Range and multiple modes retain their existing presentation. Incomplete drafts preserve the last valid Date but block submission. Hidden seconds are retained when editing.',
    },
    {
      name: 'readonly',
      type: 'boolean',
      defaultValue: 'false',
      description:
        'Prevents user editing, clearing and opening the calendar. Editable segments remain inspectable and copyable.',
    },
    {
      name: 'mode',
      type: 'AerisDatePickerMode',
      defaultValue: "'date'",
      description:
        "Chooses date-only, date-and-time, or time-only entry. Use dateTime/time with selectionMode single; multiple and range are calendar-date workflows. Options: 'date', 'dateTime', 'time'.",
    },
    {
      name: 'inputId',
      type: 'string',
      defaultValue: 'generated',
      description: 'ID assigned to the popup trigger.',
    },
    {
      name: 'name',
      type: 'string',
      defaultValue: "''",
      description:
        'Native hidden field name. Values are serialized as local date, date-time, time, range, or list strings.',
    },
    {
      name: 'placeholder',
      type: 'string',
      defaultValue: "'Choose a date'",
      description: 'Text shown while no value is selected.',
    },
    {
      name: 'ariaLabel',
      type: 'string',
      defaultValue: "''",
      description: 'Accessible trigger name when no external label is used.',
    },
    {
      name: 'ariaLabelledBy',
      type: 'string',
      defaultValue: "''",
      description: 'IDs of elements that label the trigger.',
    },
    {
      name: 'ariaDescribedBy',
      type: 'string',
      defaultValue: "''",
      description: 'IDs of help and validation messages.',
    },
    {
      name: 'calendarAriaLabel',
      type: 'string',
      defaultValue: "'Choose a date'",
      description: 'Accessible name for the calendar dialog.',
    },
    {
      name: 'size',
      type: 'AerisDatePickerSize',
      defaultValue: "'md'",
      description:
        "Control density from extra small through large. Options: 'xs', 'sm', 'md', 'lg'.",
    },
    {
      name: 'appearance',
      type: 'AerisDatePickerAppearance',
      defaultValue: "'outline'",
      description: "Outlined or filled field treatment. Options: 'outline', 'filled'.",
    },
    {
      name: 'locale',
      type: 'string',
      defaultValue: 'Aeris locale',
      description:
        'BCP 47 locale for labels and formatted dates. Defaults to the Aeris locale, then Angular’s LOCALE_ID.',
    },
    {
      name: 'dateStyle',
      type: 'AerisDatePickerDateStyle',
      defaultValue: "'medium'",
      description:
        "Intl.DateTimeFormat date style used in the trigger for day selection. Month and year views show only their selected precision. Options: 'short', 'medium', 'long', 'full'.",
    },
    {
      name: 'hourCycle',
      type: 'AerisDatePickerHourCycle',
      defaultValue: "'24'",
      description:
        'Formats and edits time with 00–23 hours in 24-hour mode, or 1–12 hours and AM/PM in 12-hour mode, including midnight. Options: 12, 24.',
    },
    {
      name: 'showSeconds',
      type: 'boolean',
      defaultValue: 'false',
      description:
        'Adds a seconds field to date-time and time-only modes, including editable entry. Existing hidden seconds are retained when editable entry changes other parts.',
    },
    {
      name: 'minuteStep',
      type: 'number',
      defaultValue: '1',
      description:
        'Minute increment for native popup stepping and editable Arrow Up/Down, clamped from 1 through 59. Valid typed values are not rounded. An empty intermediate edit does not overwrite the committed time.',
    },
    {
      name: 'secondStep',
      type: 'number',
      defaultValue: '1',
      description:
        'Second increment for native popup stepping and editable Arrow Up/Down, clamped from 1 through 59. Valid typed values are not rounded.',
    },
    {
      name: 'firstDayOfWeek',
      type: 'number | null',
      defaultValue: 'locale',
      description: 'Overrides the locale week start with Sunday 0 through Saturday 6.',
    },
    {
      name: 'minDate',
      type: 'Date | undefined',
      defaultValue: 'undefined',
      description:
        'Earliest selectable local calendar day, inclusive. The clock portion is ignored; this is not a minimum time constraint.',
    },
    {
      name: 'maxDate',
      type: 'Date | undefined',
      defaultValue: 'undefined',
      description:
        'Latest selectable local calendar day, inclusive. The clock portion is ignored; this is not a maximum time constraint.',
    },
    {
      name: 'disabledDates',
      type: 'readonly Date[]',
      defaultValue: '[]',
      description: 'Specific dates that cannot be selected.',
    },
    {
      name: 'disabledDays',
      type: 'readonly number[]',
      defaultValue: '[]',
      description: 'Recurring disabled weekdays from Sunday 0 through Saturday 6.',
    },
    {
      name: 'dateDisabled',
      type: '((date: Date) => boolean) | null',
      defaultValue: 'null',
      description: 'Predicate for application-specific disabled dates.',
    },
    {
      name: 'numberOfMonths',
      type: 'number',
      defaultValue: '1',
      description: 'Visible month count, clamped from one through three.',
    },
    {
      name: 'showOtherMonths',
      type: 'boolean',
      defaultValue: 'true',
      description: 'Shows adjacent-month dates needed to complete the grid.',
    },
    {
      name: 'selectOtherMonths',
      type: 'boolean',
      defaultValue: 'true',
      description: 'Allows visible adjacent-month dates to be selected.',
    },
    {
      name: 'showWeekNumbers',
      type: 'boolean',
      defaultValue: 'false',
      description: 'Adds ISO week numbers to day grids.',
    },
    {
      name: 'showButtonBar',
      type: 'boolean',
      defaultValue: 'false',
      description: 'Shows Today and Clear actions below the calendar.',
    },
    {
      name: 'showIcon',
      type: 'boolean',
      defaultValue: 'true',
      description: 'Shows the built-in calendar mark instead of a chevron.',
    },
    {
      name: 'clearable',
      type: 'boolean',
      defaultValue: 'false',
      description: 'Shows an in-field clear action while a value exists.',
    },
    {
      name: 'inline',
      type: 'boolean',
      defaultValue: 'false',
      description: 'Renders the calendar permanently without a trigger.',
    },
    {
      name: 'disabled',
      type: 'boolean',
      defaultValue: 'false',
      description: 'Disables trigger, calendar interaction, and form updates.',
    },
    {
      name: 'required',
      type: 'boolean',
      defaultValue: 'false',
      description: 'Synchronizes required semantics to the trigger.',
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
      description: 'Expands the popup trigger to its container width.',
    },
    {
      name: 'closeOnSelect',
      type: 'boolean',
      defaultValue: 'true',
      description: 'Closes popup single selection and completed ranges.',
    },
    {
      name: 'todayLabel',
      type: 'string',
      defaultValue: "'Today'",
      description: 'Localized Today action label.',
    },
    {
      name: 'clearLabel',
      type: 'string',
      defaultValue: "'Clear'",
      description: 'Localized footer Clear action label.',
    },
    {
      name: 'timeAriaLabel',
      type: 'string',
      defaultValue: "'Choose a time'",
      description: 'Accessible name for the time field group.',
    },
    {
      name: 'hourLabel',
      type: 'string',
      defaultValue: "'Hour'",
      description: 'Visible label for the hour field.',
    },
    {
      name: 'minuteLabel',
      type: 'string',
      defaultValue: "'Minute'",
      description: 'Visible label for the minute field.',
    },
    {
      name: 'secondLabel',
      type: 'string',
      defaultValue: "'Second'",
      description: 'Visible label for the seconds field.',
    },
    {
      name: 'periodLabel',
      type: 'string',
      defaultValue: "'Period'",
      description: 'Visible label for the AM/PM field in 12-hour mode.',
    },
    {
      name: 'clearButtonAriaLabel',
      type: 'string',
      defaultValue: "'Clear date'",
      description: 'Accessible name for the in-field clear action.',
    },
    {
      name: 'previousButtonAriaLabel',
      type: 'string',
      defaultValue: "'Previous period'",
      description: 'Accessible previous-navigation label.',
    },
    {
      name: 'nextButtonAriaLabel',
      type: 'string',
      defaultValue: "'Next period'",
      description: 'Accessible next-navigation label.',
    },
  ];

  protected readonly outputs: readonly ApiRow[] = [
    {
      name: 'valueChange',
      type: 'AerisDatePickerValue',
      defaultValue: '-',
      description: 'Emitted automatically by the value model.',
    },
    {
      name: 'changed',
      type: 'AerisDatePickerChangeEvent',
      defaultValue: '-',
      description: 'Provides the original event and complete selected value.',
    },
    {
      name: 'opened',
      type: 'void',
      defaultValue: '-',
      description: 'Emitted after the popup calendar opens.',
    },
    {
      name: 'closed',
      type: 'void',
      defaultValue: '-',
      description: 'Emitted after the popup calendar closes.',
    },
    {
      name: 'cleared',
      type: 'void',
      defaultValue: '-',
      description: 'Emitted when a selected value is cleared.',
    },
    {
      name: 'monthChanged',
      type: 'Date',
      defaultValue: '-',
      description: 'Emitted when navigation changes the first visible month.',
    },
    {
      name: 'focused',
      type: 'FocusEvent',
      defaultValue: '-',
      description: 'Emitted when the popup trigger receives focus.',
    },
    {
      name: 'blurred',
      type: 'FocusEvent',
      defaultValue: '-',
      description: 'Emitted when the popup trigger loses focus.',
    },
    {
      name: 'touch',
      type: 'void',
      defaultValue: '-',
      description: 'Emitted on trigger blur for touched-state integration.',
    },
  ];

  protected readonly methods: readonly ApiRow[] = [
    {
      name: 'focus(options?)',
      type: 'void',
      defaultValue: '-',
      description: 'Moves focus to the popup trigger.',
    },
    {
      name: 'openPanel()',
      type: 'void',
      defaultValue: '-',
      description: 'Opens an enabled popup and focuses its active date.',
    },
    {
      name: 'close(restoreFocus?)',
      type: 'void',
      defaultValue: '-',
      description: 'Closes the popup and optionally restores trigger focus.',
    },
    { name: 'toggle()', type: 'void', defaultValue: '-', description: 'Toggles popup visibility.' },
    {
      name: 'clear()',
      type: 'void',
      defaultValue: '-',
      description: 'Clears the selected value and notifies forms.',
    },
    {
      name: 'reset()',
      type: 'void',
      defaultValue: '-',
      description: 'Clears value and closes the popup.',
    },
  ];

  protected recordChange(event: AerisDatePickerChangeEvent): void {
    this.lastChange.set(
      event.value instanceof Date ? event.value.toLocaleDateString() : 'Selection updated',
    );
  }
}
