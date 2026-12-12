/** Named placeholders or a formatter receiving unformatted values. */
export type AerisMessage<T> = string | ((params: Readonly<T>) => string);

/** All groups and keys are optional. Missing translations fall back to English. */
export interface AerisMessages {
  readonly common?: {
    readonly close?: string;
    readonly cancel?: string;
    readonly clear?: string;
    readonly search?: string;
    readonly loading?: string;
    readonly optional?: string;
    readonly confirm?: string;
    readonly remove?: string;
    readonly noOptions?: string;
    readonly noMatches?: string;
    readonly expand?: string;
    readonly collapse?: string;
  };
  readonly autoComplete?: {
    readonly listboxAriaLabel?: string;
    readonly dropdownAriaLabel?: string;
    readonly clearButtonAriaLabel?: string;
    readonly emptyMessage?: string;
    readonly loadingMessage?: string;
    readonly ungrouped?: string;
  };
  readonly cascadeSelect?: {
    readonly placeholder?: string;
    readonly clearButtonAriaLabel?: string;
    readonly emptyMessage?: string;
    readonly options?: string;
  };
  readonly chip?: {
    readonly ariaLabel?: string;
    readonly emptyMessage?: string;
    readonly remove?: string;
    readonly removeItem?: AerisMessage<{ name: string }>;
    readonly removeChip?: string;
  };
  readonly colorPicker?: {
    readonly placeholder?: string;
    readonly triggerAriaLabel?: string;
    readonly nativeAriaLabel?: string;
    readonly textAriaLabel?: string;
    readonly formatAriaLabel?: string;
    readonly hueAriaLabel?: string;
    readonly opacityLabel?: string;
    readonly alphaAriaLabel?: string;
    readonly planeAriaLabel?: string;
    readonly presetsAriaLabel?: string;
    readonly presetsLabel?: string;
    readonly emptyLabel?: string;
    readonly clearButtonAriaLabel?: string;
    readonly closeButtonAriaLabel?: string;
    readonly eyeDropperAriaLabel?: string;
    readonly requiredDescription?: string;
    readonly colorFormat?: AerisMessage<{ format: string }>;
    readonly valueFormat?: AerisMessage<{ format: string }>;
    readonly planeValue?: AerisMessage<{ saturation: number; brightness: number }>;
    readonly selectPreset?: AerisMessage<{ value: string }>;
    readonly hue?: string;
    readonly saturation?: string;
    readonly brightness?: string;
    readonly lightness?: string;
    readonly red?: string;
    readonly green?: string;
    readonly blue?: string;
  };
  readonly commandPalette?: {
    readonly title?: string;
    readonly searchAriaLabel?: string;
    readonly resultsAriaLabel?: string;
    readonly placeholder?: string;
    readonly emptyMessage?: string;
    readonly loadingMessage?: string;
    readonly resultsLabel?: string;
    readonly helpText?: string;
    readonly closeAriaLabel?: string;
    readonly resultCount?: AerisMessage<{ count: number; label: string }>;
  };
  readonly confirmDialog?: {
    readonly header?: string;
    readonly acceptLabel?: string;
    readonly rejectLabel?: string;
    readonly closeAriaLabel?: string;
  };
  readonly confirmPopup?: {
    readonly header?: string;
    readonly acceptLabel?: string;
    readonly rejectLabel?: string;
  };
  readonly contextMenu?: {
    readonly ariaLabel?: string;
  };
  readonly datePicker?: {
    readonly ariaLabel?: string;
    readonly placeholder?: string;
    readonly calendarAriaLabel?: string;
    readonly timeAriaLabel?: string;
    readonly todayLabel?: string;
    readonly clearLabel?: string;
    readonly hourLabel?: string;
    readonly minuteLabel?: string;
    readonly secondLabel?: string;
    readonly periodLabel?: string;
    readonly clearButtonAriaLabel?: string;
    readonly previousButtonAriaLabel?: string;
    readonly nextButtonAriaLabel?: string;
    readonly week?: string;
    readonly chooseMonth?: string;
    readonly chooseYear?: string;
    readonly increase?: AerisMessage<{ unit: string }>;
    readonly decrease?: AerisMessage<{ unit: string }>;
    readonly required?: string;
    readonly incomplete?: string;
    readonly invalid?: string;
    readonly min?: string;
    readonly max?: string;
    readonly unavailable?: string;
    readonly configuration?: string;
  };
  readonly dialog?: {
    readonly closeAriaLabel?: string;
    readonly restore?: string;
    readonly maximize?: string;
  };
  readonly drawer?: {
    readonly snapAriaLabel?: string;
    readonly closeAriaLabel?: string;
    readonly restore?: string;
    readonly maximize?: string;
    readonly height?: AerisMessage<{ percent: number }>;
  };
  readonly formField?: {
    readonly optionalText?: string;
  };
  readonly inputMask?: {
    readonly clearButtonAriaLabel?: string;
  };
  readonly inputNumber?: {
    readonly clearButtonAriaLabel?: string;
    readonly incrementButtonAriaLabel?: string;
    readonly decrementButtonAriaLabel?: string;
  };
  readonly inputOtp?: {
    readonly slotAriaLabel?: AerisMessage<{ index: number; length: number }>;
  };
  readonly inputText?: {
    readonly clearButtonAriaLabel?: string;
  };
  readonly listbox?: {
    readonly filterPlaceholder?: string;
    readonly filterAriaLabel?: string;
    readonly emptyMessage?: string;
    readonly loadingMessage?: string;
  };
  readonly megaMenu?: {
    readonly ariaLabel?: string;
  };
  readonly menu?: {
    readonly ariaLabel?: string;
  };
  readonly menubar?: {
    readonly ariaLabel?: string;
    readonly toggleAriaLabel?: string;
  };
  readonly multiSelect?: {
    readonly placeholder?: string;
    readonly listboxAriaLabel?: string;
    readonly selectedItemsLabel?: AerisMessage<{ count: number }>;
    readonly selectionLimitMessage?: string;
    readonly selectAllLabel?: string;
    readonly clearButtonAriaLabel?: string;
    readonly filterPlaceholder?: string;
    readonly filterAriaLabel?: string;
    readonly filterClearAriaLabel?: string;
    readonly emptyMessage?: string;
    readonly emptyFilterMessage?: string;
    readonly loadingMessage?: string;
    readonly removeItem?: AerisMessage<{ label: string }>;
  };
  readonly navbar?: {
    readonly ariaLabel?: string;
    readonly openAriaLabel?: string;
    readonly closeAriaLabel?: string;
  };
  readonly orderList?: {
    readonly emptyMessage?: string;
    readonly ariaLabel?: string;
    readonly moveTopAriaLabel?: string;
    readonly moveUpAriaLabel?: string;
    readonly moveDownAriaLabel?: string;
    readonly moveBottomAriaLabel?: string;
    readonly reorderControls?: string;
  };
  readonly organizationChart?: {
    readonly ariaLabel?: string;
    readonly emptyMessage?: string;
    readonly expandAriaLabel?: string;
    readonly collapseAriaLabel?: string;
    readonly node?: string;
  };
  readonly paginator?: {
    readonly ariaLabel?: string;
    readonly rowsPerPageLabel?: string;
    readonly firstAriaLabel?: string;
    readonly previousAriaLabel?: string;
    readonly nextAriaLabel?: string;
    readonly lastAriaLabel?: string;
    readonly currentPageReportTemplate?: AerisMessage<{
      first: number;
      last: number;
      totalRecords: number;
      currentPage: number;
      totalPages: number;
    }>;
    readonly pageAriaLabel?: AerisMessage<{ page: number }>;
  };
  readonly password?: {
    readonly clearButtonAriaLabel?: string;
    readonly showPasswordAriaLabel?: string;
    readonly hidePasswordAriaLabel?: string;
    readonly minLength?: AerisMessage<{ count: number }>;
    readonly uppercase?: string;
    readonly lowercase?: string;
    readonly digit?: string;
    readonly symbol?: string;
    readonly empty?: string;
    readonly weak?: string;
    readonly medium?: string;
    readonly strong?: string;
  };
  readonly pickList?: {
    readonly sourceHeader?: string;
    readonly targetHeader?: string;
    readonly sourceAriaLabel?: string;
    readonly targetAriaLabel?: string;
    readonly ariaLabel?: string;
    readonly sourceFilterPlaceholder?: string;
    readonly targetFilterPlaceholder?: string;
    readonly sourceFilterAriaLabel?: string;
    readonly targetFilterAriaLabel?: string;
    readonly sourceEmptyMessage?: string;
    readonly targetEmptyMessage?: string;
    readonly sourceFilterEmptyMessage?: string;
    readonly targetFilterEmptyMessage?: string;
    readonly moveToTargetAriaLabel?: string;
    readonly moveAllToTargetAriaLabel?: string;
    readonly moveToSourceAriaLabel?: string;
    readonly moveAllToSourceAriaLabel?: string;
    readonly transferControls?: string;
    readonly reorderControls?: AerisMessage<{ list: string }>;
    readonly moveTop?: AerisMessage<{ list: string }>;
    readonly moveUp?: AerisMessage<{ list: string }>;
    readonly moveDown?: AerisMessage<{ list: string }>;
    readonly moveBottom?: AerisMessage<{ list: string }>;
    readonly moved?: AerisMessage<{ count: number; list: string }>;
    readonly movedOne?: AerisMessage<{ count: number; list: string }>;
    readonly reordered?: AerisMessage<{ list: string }>;
  };
  readonly popover?: {
    readonly closeAriaLabel?: string;
  };
  readonly rating?: {
    readonly ariaLabel?: string;
    readonly valueText?: AerisMessage<{ value: number; max: number }>;
  };
  readonly select?: {
    readonly placeholder?: string;
    readonly listboxAriaLabel?: string;
    readonly filterPlaceholder?: string;
    readonly filterAriaLabel?: string;
    readonly filterClearAriaLabel?: string;
    readonly emptyMessage?: string;
    readonly emptyFilterMessage?: string;
    readonly clearButtonAriaLabel?: string;
    readonly loadingMessage?: string;
  };
  readonly sidebar?: {
    readonly ariaLabel?: string;
    readonly collapseAriaLabel?: string;
    readonly expandAriaLabel?: string;
    readonly closeAriaLabel?: string;
  };
  readonly slider?: {
    readonly ariaLabel?: string;
    readonly lowerAriaLabel?: string;
    readonly upperAriaLabel?: string;
  };
  readonly speedDial?: {
    readonly ariaLabel?: string;
    readonly close?: string;
  };
  readonly splitButton?: {
    readonly menuAriaLabel?: string;
    readonly moreActions?: string;
  };
  readonly table?: {
    readonly loadingMessage?: string;
    readonly emptyMessage?: string;
    readonly filterLabel?: string;
    readonly filterPlaceholder?: string;
    readonly rowReorderAriaLabel?: string;
    readonly rowReorderInstructions?: string;
    readonly selectAllAriaLabel?: string;
    readonly rowSelectionAriaLabel?: string;
    readonly expandRowAriaLabel?: string;
    readonly collapseRowAriaLabel?: string;
    readonly paginatorAriaLabel?: string;
    readonly resizeColumn?: AerisMessage<{ column: string }>;
    readonly automaticWidth?: string;
    readonly editColumn?: AerisMessage<{ column: string }>;
    readonly filterColumn?: AerisMessage<{ column: string }>;
    readonly sortBy?: AerisMessage<{ column: string }>;
    readonly details?: string;
    readonly rowNumber?: AerisMessage<{ label: string; number: number }>;
    readonly sortDescending?: AerisMessage<{ column: string }>;
    readonly clearSort?: AerisMessage<{ column: string }>;
    readonly moved?: AerisMessage<{ from: number; to: number; total: number }>;
    readonly moveStart?: AerisMessage<{ number: number }>;
    readonly moveCancelled?: string;
    readonly moveBlocked?: string;
  };
  readonly tabs?: {
    readonly backward?: string;
    readonly forward?: string;
  };
  readonly textarea?: {
    readonly clearButtonAriaLabel?: string;
  };
  readonly tieredMenu?: {
    readonly ariaLabel?: string;
  };
  readonly toast?: {
    readonly ariaLabel?: string;
    readonly closeAriaLabel?: string;
  };
  readonly tree?: {
    readonly ariaLabel?: string;
    readonly filterPlaceholder?: string;
    readonly filterAriaLabel?: string;
    readonly filterClearAriaLabel?: string;
    readonly emptyMessage?: string;
    readonly emptyFilterMessage?: string;
    readonly loadingMessage?: string;
    readonly moving?: AerisMessage<{ label: string }>;
    readonly before?: AerisMessage<{ source: string; target: string }>;
    readonly inside?: AerisMessage<{ source: string; target: string }>;
    readonly after?: AerisMessage<{ source: string; target: string }>;
    readonly reorderHelp?: string;
  };
  readonly treeSelect?: {
    readonly placeholder?: string;
    readonly treeAriaLabel?: string;
    readonly clearButtonAriaLabel?: string;
    readonly filterPlaceholder?: string;
    readonly filterAriaLabel?: string;
    readonly filterClearAriaLabel?: string;
    readonly emptyMessage?: string;
    readonly emptyFilterMessage?: string;
    readonly collapseNode?: AerisMessage<{ label: string }>;
    readonly expandNode?: AerisMessage<{ label: string }>;
    readonly selectedItemsLabel?: AerisMessage<{ count: number }>;
  };
  readonly treeTable?: {
    readonly ariaLabel?: string;
    readonly globalFilterLabel?: string;
    readonly globalFilterPlaceholder?: string;
    readonly loadingMessage?: string;
    readonly emptyMessage?: string;
    readonly emptyFilterMessage?: string;
    readonly expandAriaLabel?: string;
    readonly collapseAriaLabel?: string;
    readonly selectRowAriaLabel?: string;
    readonly paginatorAriaLabel?: string;
    readonly resizeColumn?: AerisMessage<{ column: string }>;
    readonly automaticWidth?: string;
    readonly editColumn?: AerisMessage<{ column: string }>;
    readonly filterColumn?: AerisMessage<{ column: string }>;
    readonly sortBy?: AerisMessage<{ column: string }>;
    readonly sortedAscending?: AerisMessage<{ column: string }>;
    readonly sortedDescending?: AerisMessage<{ column: string }>;
  };
}
