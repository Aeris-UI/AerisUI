import { ɵaerisMessages } from '@aeris-ui/core';
import { Component, Directive, computed, input } from '@angular/core';
import { kbdMessages } from './aeris-kbd.messages';

export type AerisKbdSize = 'sm' | 'md' | 'lg';
export type AerisKbdVariant = 'filled' | 'ghost';

const KEY_LABELS = {
  command: '⌘',
  control: '⌃',
  shift: '⇧',
  option: '⌥',
  alt: 'altSymbol',
  meta: 'metaSymbol',
  win: 'winSymbol',
  help: '?',
  enter: '↵',
  backspace: '⌫',
  delete: '⌦',
  escape: 'escapeSymbol',
  tab: '⇥',
  space: '␣',
  capsLock: '⇪',
  arrowUp: '↑',
  arrowDown: '↓',
  arrowLeft: '←',
  arrowRight: '→',
  pageUp: '⇞',
  pageDown: '⇟',
  home: '↖',
  end: '↘',
  fn: 'fnSymbol',
} as const;

export type AerisKbdKeyValue = keyof typeof KEY_LABELS;

/** A standard key symbol with a readable text equivalent. */
@Component({
  selector: 'span[aerisKbdKey]',
  host: { class: 'aeris-kbd__key' },
  template: `
    <span aria-hidden="true">{{ label()[0] }}</span>
    <span class="aeris-kbd__readable" [textContent]="label()[1] + ' '"></span>
  `,
})
export class AerisKbdKey {
  readonly key = input.required<AerisKbdKeyValue>({ alias: 'aerisKbdKey' });
  private readonly i18n = ɵaerisMessages('kbd', kbdMessages);
  protected readonly label = computed(() => {
    const key = this.key();
    const symbol = KEY_LABELS[key];
    return [
      symbol in kbdMessages ? this.i18n.get(symbol as keyof typeof kbdMessages) : symbol,
      this.i18n.get(key),
    ];
  });
}

/** Optional main-key styling inside a combined shortcut. */
@Directive({
  selector: 'span[aerisKbdContent]',
  host: { class: 'aeris-kbd__content' },
})
export class AerisKbdContent {}

/** Presentation for native keyboard-input markup; does not register shortcuts. */
@Component({
  selector: 'kbd[aerisKbd]',
  imports: [AerisKbdKey],
  host: {
    class: 'aeris-kbd',
    '[attr.data-size]': 'size()',
    '[attr.data-variant]': 'variant()',
  },
  template: `
    @for (key of keys(); track $index) {
      <span [aerisKbdKey]="key"></span>
    }
    <ng-content />
  `,
})
export class AerisKbd {
  readonly size = input<AerisKbdSize>('md');
  readonly variant = input<AerisKbdVariant>('filled');
  readonly keys = input<readonly AerisKbdKeyValue[]>([]);
}

export const AerisKbdModule = [AerisKbd, AerisKbdKey, AerisKbdContent] as const;
