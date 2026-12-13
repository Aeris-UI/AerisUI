import { ɵaerisMessages, ɵAerisIcon } from '@aeris-ui/core';
import {
  Component,
  DestroyRef,
  ElementRef,
  computed,
  effect,
  inject,
  input,
  model,
  output,
  signal,
  resource,
  viewChildren,
  booleanAttribute,
  TemplateRef,
} from '@angular/core';
import { NgTemplateOutlet } from '@angular/common';
import {
  highlightAerisCode,
  plainAerisCode,
  supportsAerisCodeLanguage,
} from './aeris-code-highlight';
import { codeBlockMessages } from './aeris-code-block.messages';

export type AerisCodeLanguage =
  'html' | 'typescript' | 'javascript' | 'css' | 'scss' | 'json' | 'shell' | 'text';
export interface AerisCodeSource {
  readonly code: string;
  readonly language: string;
  readonly label: string;
}
export interface AerisCodeCopyEvent {
  readonly code: string;
  readonly language: string;
  readonly index: number;
}
let nextId = 0;

@Component({
  selector: 'aeris-code-block',
  imports: [ɵAerisIcon, NgTemplateOutlet],
  templateUrl: './aeris-code-block.html',
  styleUrl: './aeris-code-block.scss',
  host: {
    class: 'aeris-code-block',
    '[attr.data-wrap]': 'wrap() || null',
    '[attr.data-line-numbers]': 'lineNumbers() || null',
    '[style.--_aeris-code-block-max-height]': 'maxHeight()',
    '[style.--aeris-code-block-tab-size]': 'resolvedTabSize()',
  },
})
export class AerisCodeBlock {
  readonly copyIconTemplate = input<TemplateRef<void>>();
  readonly copiedIconTemplate = input<TemplateRef<void>>();
  readonly code = input('');
  readonly language = input<string>('text');
  readonly label = input('');
  readonly sources = input<readonly AerisCodeSource[]>([]);
  readonly activeSource = model(0);
  readonly highlight = input(true, { transform: booleanAttribute });
  readonly lineNumbers = input(false, { transform: booleanAttribute });
  readonly highlightLines = input<readonly number[]>([]);
  readonly wrap = input(false, { transform: booleanAttribute });
  readonly maxHeight = input<string | null>(null);
  readonly tabSize = input(2);
  readonly copyable = input(true, { transform: booleanAttribute });
  protected readonly i18n = ɵaerisMessages('codeBlock', codeBlockMessages);
  readonly ariaLabelOverride = input<string>(undefined, { alias: 'ariaLabel' });
  readonly ariaLabel = this.i18n.text('ariaLabel', this.ariaLabelOverride);
  readonly copyLabelOverride = input<string>(undefined, { alias: 'copyLabel' });
  readonly copyLabel = this.i18n.text('copyLabel', this.copyLabelOverride);
  readonly copiedLabelOverride = input<string>(undefined, { alias: 'copiedLabel' });
  readonly copiedLabel = this.i18n.text('copiedLabel', this.copiedLabelOverride);
  readonly copyAriaLabelOverride = input<string>(undefined, { alias: 'copyAriaLabel' });
  readonly copyAriaLabel = this.i18n.text('copyAriaLabel', this.copyAriaLabelOverride);
  readonly copiedMessageOverride = input<string>(undefined, { alias: 'copiedMessage' });
  readonly copiedMessage = this.i18n.text('copiedMessage', this.copiedMessageOverride);
  readonly copyErrorMessageOverride = input<string>(undefined, { alias: 'copyErrorMessage' });
  readonly copyErrorMessage = this.i18n.text('copyErrorMessage', this.copyErrorMessageOverride);
  readonly sourceTabsLabelOverride = input<string>(undefined, { alias: 'sourceTabsLabel' });
  readonly sourceTabsLabel = this.i18n.text('sourceTabsLabel', this.sourceTabsLabelOverride);
  readonly scrollHintOverride = input<string>(undefined, { alias: 'scrollHint' });
  readonly scrollHint = this.i18n.text('scrollHint', this.scrollHintOverride);
  readonly scrollDescriptionOverride = input<string>(undefined, { alias: 'scrollDescription' });
  readonly scrollDescription = this.i18n.text('scrollDescription', this.scrollDescriptionOverride);
  readonly copied = output<AerisCodeCopyEvent>();
  readonly copyError = output<unknown>();
  readonly highlightError = output<unknown>();

  protected readonly blockId = `aeris-code-block-${++nextId}`;
  protected readonly availableSources = computed<readonly AerisCodeSource[]>(() =>
    this.sources().length
      ? this.sources()
      : [{ code: this.code(), language: this.language(), label: this.label() || this.language() }],
  );
  protected readonly resolvedIndex = computed(() =>
    Math.min(Math.max(0, Math.trunc(this.activeSource()) || 0), this.availableSources().length - 1),
  );
  protected readonly source = computed(() => this.availableSources()[this.resolvedIndex()]);
  private readonly syntax = resource({
    params: () =>
      this.highlight() &&
      supportsAerisCodeLanguage(this.source().language) &&
      this.source().code.length <= 100_000
        ? { code: this.source().code, language: this.source().language }
        : undefined,
    loader: async ({ params, abortSignal }) => {
      try {
        return await highlightAerisCode(params.code, params.language);
      } catch (error: unknown) {
        if (!this.destroyed && !abortSignal.aborted) this.highlightError.emit(error);
        return plainAerisCode(params.code);
      }
    },
  });
  protected readonly lines = computed(
    () => this.syntax.value() ?? plainAerisCode(this.source().code),
  );
  protected readonly markedLines = computed(() => new Set(this.highlightLines()));
  protected readonly resolvedTabSize = computed(() =>
    Math.min(16, Math.max(1, Math.trunc(this.tabSize()) || 2)),
  );
  protected readonly copyState = signal<'idle' | 'copying' | 'copied' | 'error'>('idle');
  protected readonly announcement = computed(() =>
    this.copyState() === 'copied'
      ? this.copiedMessage()
      : this.copyState() === 'error'
        ? this.copyErrorMessage()
        : '',
  );
  private readonly tabs = viewChildren<ElementRef<HTMLButtonElement>>('tab');
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);
  private resetTimer: ReturnType<typeof setTimeout> | undefined;
  private copyAttempt = 0;
  private destroyed = false;

  constructor() {
    inject(DestroyRef).onDestroy(() => {
      this.destroyed = true;
      clearTimeout(this.resetTimer);
    });
    effect(() => {
      this.source();
      this.copyAttempt++;
      clearTimeout(this.resetTimer);
      this.copyState.set('idle');
    });
  }

  selectSource(index: number): void {
    if (Number.isInteger(index) && index >= 0 && index < this.availableSources().length)
      this.activeSource.set(index);
  }

  async copy(): Promise<boolean> {
    if (!this.copyable() || this.copyState() === 'copying' || this.destroyed) return false;
    const source = this.source();
    const index = this.resolvedIndex();
    const attempt = ++this.copyAttempt;
    clearTimeout(this.resetTimer);
    this.copyState.set('copying');
    try {
      if (!globalThis.navigator?.clipboard?.writeText)
        throw new Error('Clipboard access requires a supported browser and a secure context.');
      await globalThis.navigator.clipboard.writeText(source.code);
      if (this.destroyed) return true;
      if (attempt === this.copyAttempt && this.source() === source) {
        this.copyState.set('copied');
        this.resetTimer = setTimeout(() => this.copyState.set('idle'), 1800);
      }
      this.copied.emit({ code: source.code, language: source.language, index });
      return true;
    } catch (error: unknown) {
      if (!this.destroyed) {
        if (attempt === this.copyAttempt && this.source() === source) this.copyState.set('error');
        this.copyError.emit(error);
      }
      return false;
    }
  }

  protected handleTabKeydown(event: KeyboardEvent, index: number): void {
    const rtl =
      this.host.nativeElement.ownerDocument.defaultView?.getComputedStyle(this.host.nativeElement)
        .direction === 'rtl';
    let next: number;
    if (event.key === 'Home') next = 0;
    else if (event.key === 'End') next = this.availableSources().length - 1;
    else if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
      const direction = (event.key === 'ArrowRight' ? 1 : -1) * (rtl ? -1 : 1);
      next = (index + direction + this.availableSources().length) % this.availableSources().length;
    } else return;
    event.preventDefault();
    this.selectSource(next);
    const tab = this.tabs()[next]?.nativeElement;
    tab?.focus({ preventScroll: true });
    if (tab?.parentElement) {
      const bounds = tab.getBoundingClientRect();
      const viewport = tab.parentElement.getBoundingClientRect();
      const offset =
        bounds.left < viewport.left
          ? bounds.left - viewport.left
          : bounds.right > viewport.right
            ? bounds.right - viewport.right
            : 0;
      if (offset) tab.parentElement.scrollBy({ left: offset, behavior: 'instant' });
    }
  }
}
export const AerisCodeBlockModule = [AerisCodeBlock] as const;
