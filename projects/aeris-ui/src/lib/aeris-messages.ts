/** Named placeholders or a formatter receiving unformatted values. */
export type AerisMessageTemplate<T> = string | ((params: Readonly<T>) => string);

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
  readonly breadcrumb?: {
    readonly ariaLabel?: string;
    readonly ellipsisLabel?: string;
  };
  readonly carousel?: {
    readonly ariaLabel?: string;
    readonly indicatorAriaLabel?: string;
    readonly previousAriaLabel?: string;
    readonly nextAriaLabel?: string;
    readonly role?: string;
    readonly showItems?: AerisMessageTemplate<{ first: number; last: number }>;
  };
  readonly cascadeSelect?: {
    readonly placeholder?: string;
    readonly clearButtonAriaLabel?: string;
    readonly emptyMessage?: string;
    readonly options?: string;
  };
  readonly chart?: {
    readonly disclosureLabel?: string;
    readonly ariaLabel?: string;
    readonly emptyMessage?: string;
    readonly dataset?: AerisMessageTemplate<{ index: number }>;
    readonly labels?: AerisMessageTemplate<{ labels: string }>;
    readonly pointX?: AerisMessageTemplate<{ value: string }>;
    readonly pointY?: AerisMessageTemplate<{ value: string }>;
    readonly pointRadius?: AerisMessageTemplate<{ value: string }>;
  };
  readonly chip?: {
    readonly ariaLabel?: string;
    readonly emptyMessage?: string;
    readonly remove?: string;
    readonly removeItem?: AerisMessageTemplate<{ action: string; name: string }>;
    readonly removeChip?: string;
  };
  readonly codeBlock?: {
    readonly ariaLabel?: string;
    readonly copyLabel?: string;
    readonly copiedLabel?: string;
    readonly copyAriaLabel?: string;
    readonly copiedMessage?: string;
    readonly copyErrorMessage?: string;
    readonly sourceTabsLabel?: string;
    readonly scrollHint?: string;
    readonly scrollDescription?: string;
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
    readonly colorFormat?: AerisMessageTemplate<{ format: string }>;
    readonly valueFormat?: AerisMessageTemplate<{ format: string }>;
    readonly planeValue?: AerisMessageTemplate<{ saturation: number; brightness: number }>;
    readonly selectPreset?: AerisMessageTemplate<{ value: string }>;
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
    readonly resultCount?: AerisMessageTemplate<{ count: number; label: string }>;
  };
  readonly compare?: {
    readonly beforeLabel?: string;
    readonly afterLabel?: string;
    readonly ariaLabel?: string;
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
    readonly increase?: AerisMessageTemplate<{ unit: string }>;
    readonly decrease?: AerisMessageTemplate<{ unit: string }>;
  };
  /** Validation text for the deferred, editable DatePicker field. */
  readonly datePickerInput?: {
    readonly ariaLabel?: string;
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
    readonly height?: AerisMessageTemplate<{ percent: number }>;
  };
  readonly editor?: {
    readonly placeholder?: string;
    readonly toolbarAriaLabel?: string;
    readonly undo?: string;
    readonly redo?: string;
    readonly bold?: string;
    readonly italic?: string;
    readonly underline?: string;
    readonly strikethrough?: string;
    readonly inlineCode?: string;
    readonly highlight?: string;
    readonly subscript?: string;
    readonly superscript?: string;
    readonly lowercase?: string;
    readonly uppercase?: string;
    readonly capitalize?: string;
    readonly paragraph?: string;
    readonly heading1?: string;
    readonly heading?: string;
    readonly heading2?: string;
    readonly heading3?: string;
    readonly heading4?: string;
    readonly heading5?: string;
    readonly heading6?: string;
    readonly quote?: string;
    readonly bulletedList?: string;
    readonly numberedList?: string;
    readonly checklist?: string;
    readonly alignLeft?: string;
    readonly alignStart?: string;
    readonly alignCenter?: string;
    readonly alignRight?: string;
    readonly alignEnd?: string;
    readonly justify?: string;
    readonly decreaseIndent?: string;
    readonly increaseIndent?: string;
    readonly clearFormatting?: string;
  };
  readonly fileUpload?: {
    readonly chooseLabel?: string;
    readonly uploadLabel?: string;
    readonly clearLabel?: string;
    readonly dropLabel?: string;
    readonly emptyLabel?: string;
    readonly inputAriaLabel?: string;
    readonly fileListAriaLabel?: string;
    readonly removeAriaLabel?: string;
    readonly invalidFileTypeMessage?: string;
    readonly invalidMinFileSizeMessage?: string;
    readonly invalidMaxFileSizeMessage?: string;
    readonly invalidFileLimitMessage?: string;
    readonly removeFile?: AerisMessageTemplate<{ action: string; name: string }>;
    readonly preview?: AerisMessageTemplate<{ name: string }>;
    readonly progress?: AerisMessageTemplate<{ name: string }>;
    readonly noFile?: string;
    readonly oneFile?: string;
    readonly filesSelected?: AerisMessageTemplate<{ count: number }>;
    readonly accepted?: AerisMessageTemplate<{ types: string }>;
    readonly maxSize?: AerisMessageTemplate<{ size: string }>;
    readonly maxFiles?: AerisMessageTemplate<{ count: number }>;
    readonly hint?: string;
    readonly failed?: string;
    readonly rejection?: AerisMessageTemplate<{ name: string; message: string }>;
  };
  readonly formField?: {
    readonly optionalText?: string;
  };
  readonly galleria?: {
    readonly ariaLabel?: string;
    readonly stageAriaLabel?: string;
    readonly gridAriaLabel?: string;
    readonly toolbarAriaLabel?: string;
    readonly thumbnailsAriaLabel?: string;
    readonly previousAriaLabel?: string;
    readonly nextAriaLabel?: string;
    readonly previousThumbnailsAriaLabel?: string;
    readonly nextThumbnailsAriaLabel?: string;
    readonly enterFullscreenAriaLabel?: string;
    readonly exitFullscreenAriaLabel?: string;
    readonly rotateLeftAriaLabel?: string;
    readonly rotateRightAriaLabel?: string;
    readonly flipHorizontalAriaLabel?: string;
    readonly flipVerticalAriaLabel?: string;
    readonly zoomOutAriaLabel?: string;
    readonly zoomInAriaLabel?: string;
    readonly zoomLevelAriaLabel?: string;
    readonly resetTransformAriaLabel?: string;
    readonly downloadAriaLabel?: string;
    readonly emptyMessage?: string;
    readonly role?: string;
    readonly showImage?: AerisMessageTemplate<{ alt: string }>;
    readonly showItem?: AerisMessageTemplate<{ index: number }>;
    readonly position?: AerisMessageTemplate<{ index: number; count: number }>;
  };
  readonly inplace?: {
    readonly label?: string;
    readonly closeAriaLabel?: string;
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
    readonly slotAriaLabel?: AerisMessageTemplate<{ index: number; length: number }>;
  };
  readonly inputText?: {
    readonly clearButtonAriaLabel?: string;
  };
  readonly kbd?: {
    readonly command?: string;
    readonly control?: string;
    readonly shift?: string;
    readonly option?: string;
    readonly alt?: string;
    readonly meta?: string;
    readonly win?: string;
    readonly help?: string;
    readonly enter?: string;
    readonly backspace?: string;
    readonly delete?: string;
    readonly escape?: string;
    readonly tab?: string;
    readonly space?: string;
    readonly capsLock?: string;
    readonly arrowUp?: string;
    readonly arrowDown?: string;
    readonly arrowLeft?: string;
    readonly arrowRight?: string;
    readonly pageUp?: string;
    readonly pageDown?: string;
    readonly home?: string;
    readonly end?: string;
    readonly fn?: string;
    readonly winSymbol?: string;
    readonly escapeSymbol?: string;
    readonly fnSymbol?: string;
    readonly altSymbol?: string;
    readonly metaSymbol?: string;
  };
  readonly listbox?: {
    readonly filterPlaceholder?: string;
    readonly filterAriaLabel?: string;
    readonly emptyMessage?: string;
    readonly loadingMessage?: string;
  };
  readonly megaMenu?: {
    readonly submenu?: AerisMessageTemplate<{ label: string }>;
    readonly ariaLabel?: string;
  };
  readonly menu?: {
    readonly ariaLabel?: string;
  };
  readonly menubar?: {
    readonly ariaLabel?: string;
    readonly toggleAriaLabel?: string;
  };
  readonly message?: {
    readonly closeAriaLabel?: string;
  };
  readonly meterGroup?: {
    readonly ariaLabel?: string;
    readonly total?: AerisMessageTemplate<{ value: string; max: string }>;
    readonly summary?: AerisMessageTemplate<{ items: string; total: string }>;
    readonly empty?: AerisMessageTemplate<{ total: string }>;
  };
  readonly multiSelect?: {
    readonly placeholder?: string;
    readonly listboxAriaLabel?: string;
    readonly selectedItemsLabel?: AerisMessageTemplate<{ count: number }>;
    readonly selectionLimitMessage?: string;
    readonly selectAllLabel?: string;
    readonly clearButtonAriaLabel?: string;
    readonly filterPlaceholder?: string;
    readonly filterAriaLabel?: string;
    readonly filterClearAriaLabel?: string;
    readonly emptyMessage?: string;
    readonly emptyFilterMessage?: string;
    readonly loadingMessage?: string;
    readonly remove?: string;
    readonly removeItem?: AerisMessageTemplate<{ action: string; label: string }>;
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
    readonly currentPageReportTemplate?: AerisMessageTemplate<{
      first: number;
      last: number;
      totalRecords: number;
      currentPage: number;
      totalPages: number;
    }>;
    readonly pageAriaLabel?: AerisMessageTemplate<{ page: number }>;
  };
  readonly password?: {
    readonly clearButtonAriaLabel?: string;
    readonly showPasswordAriaLabel?: string;
    readonly hidePasswordAriaLabel?: string;
    readonly minLength?: AerisMessageTemplate<{ count: number }>;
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
    readonly reorderControls?: AerisMessageTemplate<{ list: string }>;
    readonly moveTop?: AerisMessageTemplate<{ list: string }>;
    readonly moveUp?: AerisMessageTemplate<{ list: string }>;
    readonly moveDown?: AerisMessageTemplate<{ list: string }>;
    readonly moveBottom?: AerisMessageTemplate<{ list: string }>;
    readonly moved?: AerisMessageTemplate<{ count: number; list: string }>;
    readonly movedOne?: AerisMessageTemplate<{ count: number; list: string }>;
    readonly reordered?: AerisMessageTemplate<{ list: string }>;
  };
  readonly popover?: {
    readonly closeAriaLabel?: string;
  };
  readonly progressSpinner?: {
    readonly ariaLabel?: string;
  };
  readonly rating?: {
    readonly ariaLabel?: string;
    readonly valueText?: AerisMessageTemplate<{ value: number; max: number }>;
  };
  readonly scrollPanel?: {
    readonly ariaLabel?: string;
  };
  readonly scrollTop?: {
    readonly ariaLabel?: string;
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
  readonly splitter?: {
    readonly ariaLabel?: string;
    readonly separatorLabel?: string;
  };
  readonly stepper?: {
    readonly optionalLabel?: string;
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
    readonly resizeColumn?: AerisMessageTemplate<{ column: string }>;
    readonly automaticWidth?: string;
    readonly editColumn?: AerisMessageTemplate<{ column: string }>;
    readonly filterColumn?: AerisMessageTemplate<{ column: string }>;
    readonly sortBy?: AerisMessageTemplate<{ column: string }>;
    readonly details?: string;
    readonly rowNumber?: AerisMessageTemplate<{ label: string; number: number }>;
    readonly sortDescending?: AerisMessageTemplate<{ column: string }>;
    readonly clearSort?: AerisMessageTemplate<{ column: string }>;
    readonly moved?: AerisMessageTemplate<{ from: number; to: number; total: number }>;
    readonly moveStart?: AerisMessageTemplate<{ number: number }>;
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
  readonly timeline?: {
    readonly ariaLabel?: string;
    readonly emptyMessage?: string;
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
    readonly moving?: AerisMessageTemplate<{ label: string }>;
    readonly before?: AerisMessageTemplate<{ source: string; target: string }>;
    readonly inside?: AerisMessageTemplate<{ source: string; target: string }>;
    readonly after?: AerisMessageTemplate<{ source: string; target: string }>;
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
    readonly collapseNode?: AerisMessageTemplate<{ label: string }>;
    readonly expandNode?: AerisMessageTemplate<{ label: string }>;
    readonly selectedItemsLabel?: AerisMessageTemplate<{ count: number }>;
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
    readonly resizeColumn?: AerisMessageTemplate<{ column: string }>;
    readonly automaticWidth?: string;
    readonly editColumn?: AerisMessageTemplate<{ column: string }>;
    readonly filterColumn?: AerisMessageTemplate<{ column: string }>;
    readonly sortBy?: AerisMessageTemplate<{ column: string }>;
    readonly sortedAscending?: AerisMessageTemplate<{ column: string }>;
    readonly sortedDescending?: AerisMessageTemplate<{ column: string }>;
  };
}
