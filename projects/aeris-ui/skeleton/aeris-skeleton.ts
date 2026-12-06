import { Component, booleanAttribute, computed, input, numberAttribute } from '@angular/core';

export type AerisSkeletonShape = 'text' | 'rectangle' | 'circle';
export type AerisSkeletonAnimation = 'wave' | 'pulse' | 'none';
export type AerisSkeletonPreset =
  | 'bar-chart'
  | 'line-chart'
  | 'area-chart'
  | 'donut-chart'
  | 'pie-chart'
  | 'gauge'
  | 'kpi'
  | 'table'
  | 'list'
  | 'media-card'
  | 'calendar';

const trend = 'M6 68 L28 48 L49 57 L73 33 L94 42 L122 17';
interface ChartSilhouette {
  readonly fill?: string;
  readonly stroke?: string;
  readonly ring?: boolean;
  readonly shaded?: boolean;
  readonly circular?: boolean;
}

const charts: Partial<Record<AerisSkeletonPreset, ChartSilhouette>> = {
  'bar-chart': {
    fill: 'M8 86V58h14v28z M33 86V38h14v48z M58 86V51h14v35z M83 86V27h14v59z M108 86V12h14v74z',
  },
  'line-chart': { stroke: trend },
  'area-chart': { stroke: trend, fill: `${trend} V86 H6 Z`, shaded: true },
  'donut-chart': { stroke: 'M69 16.4A30 30 0 0 1 87 27 M94 42A30 30 0 1 1 54 18', ring: true },
  'pie-chart': {
    fill: 'M62 46V7a39 39 0 1 0 39 39H62z M68 2v38h38A39 39 0 0 0 68 2z',
    circular: true,
  },
  gauge: { stroke: 'M15 63a48 48 0 0 1 81-35 M101 34a48 48 0 0 1 10 29', ring: true },
  kpi: { stroke: trend },
};

@Component({
  selector: 'aeris-skeleton',
  template: `
    @if (preset(); as layout) {
      <div class="parts">
        @if (layout === 'media-card') {
          <span class="media"></span>
        }
        @if (layout === 'kpi') {
          <span class="metric"><i></i><i></i></span>
        }
        @if (chart(); as silhouette) {
          <svg
            viewBox="0 0 128 92"
            [attr.preserveAspectRatio]="
              silhouette.ring || silhouette.circular ? 'xMidYMid meet' : 'none'
            "
          >
            <path
              [attr.d]="silhouette.fill ?? ''"
              [attr.fill-opacity]="silhouette.shaded ? 0.42 : null"
            />
            <path
              class="trace"
              [attr.d]="silhouette.stroke ?? ''"
              [attr.stroke-width]="silhouette.ring ? 11 : 4"
            />
          </svg>
        } @else {
          @if ((layout === 'calendar' || layout === 'table') && showHeader()) {
            <span class="cells heading">
              @for (column of columnsToRender(); track $index) {
                <i></i>
              }
            </span>
          }
          @for (row of rowsToRender(); track $index) {
            @if (layout === 'list' || layout === 'media-card') {
              <span class="identity">
                @if (showAvatar()) {
                  <i class="avatar"></i>
                }
                <span class="lines"><i></i><i></i></span>
              </span>
            } @else {
              <span class="cells">
                @for (column of columnsToRender(); track $index) {
                  <i></i>
                }
              </span>
            }
          }
        }
      </div>
    }
  `,
  styleUrl: './aeris-skeleton.scss',
  host: {
    class: 'aeris-skeleton',
    'aria-hidden': 'true',
    '[attr.data-shape]': 'shape()',
    '[attr.data-preset]': 'preset()',
    '[attr.data-animation]': 'animation()',
    '[style.inline-size]': 'width()',
    '[style.block-size]': 'resolvedHeight()',
    '[style.border-radius]': 'radius() || null',
    '[style.--_skeleton-columns]': 'preset() ? columnsToRender().length : null',
    '[style.--_skeleton-media-ratio]': 'preset() === "media-card" ? mediaAspectRatio() : null',
  },
})
export class AerisSkeleton {
  readonly shape = input<AerisSkeletonShape>('text');
  readonly animation = input<AerisSkeletonAnimation>('wave');
  readonly width = input('100%');
  readonly height = input('');
  readonly radius = input('');
  readonly preset = input<AerisSkeletonPreset>();
  readonly rows = input(0, { transform: numberAttribute });
  readonly columns = input(0, { transform: numberAttribute });
  readonly showHeader = input(true, { transform: booleanAttribute });
  readonly showAvatar = input(false, { transform: booleanAttribute });
  readonly mediaAspectRatio = input('16 / 9');

  protected readonly chart = computed<ChartSilhouette | null>(() => {
    const preset = this.preset();
    return preset ? (charts[preset] ?? null) : null;
  });
  protected readonly rowsToRender = computed(() => {
    const preset = this.preset();
    return this.slots(preset === 'media-card' ? 1 : this.rows(), preset === 'calendar' ? 5 : 3, 12);
  });
  protected readonly columnsToRender = computed(() =>
    this.preset() === 'calendar' ? this.slots(7, 7, 7) : this.slots(this.columns(), 4, 8),
  );

  protected readonly resolvedHeight = computed(() => {
    if (this.height()) return this.height();
    if (this.preset()) return this.chart() && this.preset() !== 'kpi' ? '20rem' : null;
    if (this.shape() === 'circle') return this.width();
    if (this.shape() === 'rectangle') return '4rem';
    return '0.75rem';
  });

  private slots(value: number, fallback: number, limit: number): readonly undefined[] {
    return Array.from({
      length: Number.isFinite(value) && value >= 1 ? Math.min(limit, Math.floor(value)) : fallback,
    });
  }
}

export const AerisSkeletonModule = [AerisSkeleton] as const;
