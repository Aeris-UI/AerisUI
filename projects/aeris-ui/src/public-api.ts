export const AERIS_UI_VERSION = '22.0.0-alpha.15';

export {
  AerisI18nService,
  provideAerisI18n,
  ɵaerisMessages,
  type AerisLanguage,
} from './lib/aeris-i18n';
export type { AerisMessages, AerisMessageTemplate } from './lib/aeris-messages';

export {
  provideAerisIcons,
  ɵAerisIcon,
  type AerisIconName,
  type AerisIconComponents,
} from './lib/aeris-icons';

export type { AerisSeverity } from './lib/aeris-severity';
export { aerisInternalDisplayInvalid as ɵaerisDisplayInvalid } from './lib/aeris-validation-state';

export {
  AERIS_OVERLAY_APPEND_TO,
  aerisInternalResolveAppendTo as ɵaerisResolveAppendTo,
  ɵAerisAppendTo,
  type AerisAppendTo,
} from './lib/aeris-append-to';

export {
  boundarySelectValue,
  filterSelectOptions,
  groupSelectOptions,
  nextEnabledSelectValue,
  selectVirtualRange,
  type AerisSelectFilterMatchMode,
  type AerisSelectOption,
  type AerisSelectOptionGroup,
  type AerisSelectVirtualRange,
} from './lib/aeris-select-model';

export {
  aerisInternalFitOptionPanel as ɵaerisFitOptionPanel,
  aerisInternalOptionPointerMoved as ɵaerisOptionPointerMoved,
  aerisInternalRevealOption as ɵaerisRevealOption,
} from './lib/aeris-option-visibility';

export {
  ɵisTopmostAerisOverlay,
  dismissTopAerisOverlay,
  type AerisOverlayDismissResult,
  ɵlockAerisDocumentScroll,
  ɵregisterAerisOverlay,
  ɵunregisterAerisOverlay,
  ɵunlockAerisDocumentScroll,
} from './lib/aeris-scroll-lock';

export { aerisInternalObserveViewport, aerisInternalViewportBounds } from './lib/aeris-viewport';

export {
  aerisInternalLocalDate,
  aerisInternalDateAtMidnight,
  aerisInternalReadDate,
  aerisInternalReadTime,
  aerisInternalFormatDateParts,
  aerisInternalFormatTimeParts,
  aerisInternalToTwelveHour,
  aerisInternalFromTwelveHour,
  aerisInternalCalendarDayIndex,
  aerisInternalDayPeriods,
  aerisInternalLocaleFirstDay,
  aerisInternalDaysInMonth,
  aerisInternalResolveDateDraft,
  aerisInternalParseDateParts,
  aerisInternalParseTimeParts,
  aerisInternalDateFromParts,
  aerisInternalDateTimeLayout,
  type AerisInternalDateParts,
  type AerisInternalTimeParts,
} from './lib/aeris-date-time';

export {
  aerisInternalFocusableElements,
  aerisInternalFocusInitialElement,
  aerisInternalIsFocusable,
  aerisInternalTrapTabFocus,
  type AerisInternalFocusableOptions,
} from './lib/aeris-focus';
export {
  aerisInternalClampOverlayPoint,
  aerisInternalPositionAnchoredOverlay,
  type AerisInternalAnchoredOverlayPosition,
  type AerisInternalAnchoredOverlayPositionOptions,
  type AerisInternalOverlayAlignment,
  type AerisInternalOverlayPlacement,
  type AerisInternalOverlayPoint,
  type AerisOverlayCollisionPadding,
} from './lib/aeris-overlay-position';
export {
  aerisInternalApplyMeasuredColumnWidths,
  aerisInternalClampColumnResizeDelta,
  aerisInternalColumnResizeDirection,
  aerisInternalColumnSeparatorValues,
  aerisInternalColumnWidthPixels,
  aerisInternalListenForColumnResize,
  aerisInternalMeasureColumnWidths,
  aerisInternalPixelWidth,
  aerisInternalResolveColumnWidth,
  aerisInternalSetColumnPairWidths,
  type AerisInternalResizableColumn,
  type AerisInternalSeparatorValue,
} from './lib/aeris-column-resize';
export {
  aerisInternalCreateFrameScheduler,
  type AerisInternalFrameScheduler,
} from './lib/aeris-frame-scheduler';
export { ɵAerisCellEditor, type AerisCellEditor } from './lib/aeris-cell-editor';
export {
  ɵAerisTablePinning,
  aerisInternalOrderPinnedColumns,
  aerisInternalOrderPinnedRows,
  aerisInternalPinnedRowSides,
  aerisInternalReorderColumns,
  type AerisTableColumnPin,
  type AerisTablePinnedRows,
} from './lib/aeris-table-pinning';
