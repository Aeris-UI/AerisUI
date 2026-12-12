export interface PaginatorLayout {
  readonly count: number;
  readonly ends: boolean;
  readonly label: boolean;
  readonly compact: boolean;
}

export interface PaginatorMetrics {
  readonly width: number;
  readonly gap: number;
  readonly arrow: number;
  readonly number: number;
  readonly trigger: number;
  readonly label: number;
  readonly report: number;
}

/** All widths include their trailing gap except the last control. */
export function fitPaginator(
  maximum: number,
  showEnds: boolean,
  visibility: 'auto' | 'always' | 'never',
  metrics: PaginatorMetrics,
): PaginatorLayout {
  const { width, gap, arrow, number, trigger, label, report } = metrics;
  const navigation = (showEnds ? 4 : 2) * arrow + maximum * number;
  // The centered grid has two column gaps, even when one side is empty.
  const inline = navigation + (trigger || 2 * gap) + (report || 2 * gap);
  const showLabel =
    visibility === 'always' || (visibility === 'auto' && inline + label <= width + gap);

  const controls = width + gap - trigger - (showLabel ? label : 0);
  const compact = inline + (showLabel ? label : 0) > width + gap;
  // Drop the outside arrows only when even the current page cannot fit between them.
  const ends = showEnds && controls >= 4 * arrow + number;
  const capacity = Math.floor((controls - (ends ? 4 : 2) * arrow) / number);
  const count = capacity >= maximum ? maximum : Math.max(1, capacity % 2 ? capacity : capacity - 1);
  return { count, ends, label: showLabel, compact };
}
