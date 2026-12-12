import {
  InjectionToken,
  LOCALE_ID,
  Service,
  computed,
  inject,
  signal,
  type Provider,
  type Signal,
} from '@angular/core';
import type { AerisMessages } from './aeris-messages';

export interface AerisLanguage {
  readonly locale?: string;
  readonly messages?: AerisMessages;
}

type LanguageSource = AerisLanguage | (() => AerisLanguage);
const LANGUAGE = new InjectionToken<LanguageSource>('Aeris language');

/** Configure at application startup. A signal or function can follow an existing language store. */
export function provideAerisI18n(source: LanguageSource): Provider {
  return { provide: LANGUAGE, useValue: source };
}

@Service()
export class AerisI18nService {
  private readonly fallbackLocale = inject(LOCALE_ID);
  private readonly configured = inject(LANGUAGE, { optional: true });
  private readonly override = signal<AerisLanguage | null>(null);
  private readonly language = computed(
    () =>
      this.override() ??
      (typeof this.configured === 'function' ? this.configured() : this.configured),
  );
  readonly locale = computed(() => this.language()?.locale ?? this.fallbackLocale);
  readonly messages = computed<AerisMessages>(() => this.language()?.messages ?? {});
  private readonly digits = computed(
    () =>
      new Intl.NumberFormat(this.locale(), { useGrouping: false, maximumSignificantDigits: 21 }),
  );

  private readonly percentFormat = computed(
    () => new Intl.NumberFormat(this.locale(), { style: 'percent' }),
  );

  /** @internal Format a percentage already expressed on the 0–100 scale. */
  percent(value: number): string {
    return this.percentFormat().format(value / 100);
  }

  /** Replace, rather than merge, so a previous language cannot leak into a partial translation. */
  setLanguage(language: AerisLanguage): void {
    this.override.set(language);
  }

  reset(): void {
    this.override.set(null);
  }

  /** @internal */
  number(value: number): string {
    return this.digits().format(value);
  }
}

type Group = Exclude<keyof AerisMessages, 'common'>;
type Common = keyof NonNullable<AerisMessages['common']>;
type Messages<G extends Group> = NonNullable<AerisMessages[G]>;
type Params<T> = T extends (params: infer P) => string ? P : never;
type ArgumentsMap = Readonly<Record<string, number | string>>;

/** @internal Entry points supply only their own English defaults, never the whole catalog. */
export function ɵaerisMessages<G extends Group>(
  group: G,
  english: Readonly<Record<keyof Messages<G>, string>>,
) {
  const service = inject(AerisI18nService);
  const messages = computed(() => service.messages()[group]);
  type Key = keyof Messages<G>;
  function get(key: Key, common?: Common): string {
    const message = messages()?.[key];
    if (typeof message === 'string') return message;
    return (common && service.messages().common?.[common]) ?? english[key];
  }

  function text(key: Key, override?: Signal<string | undefined>, common?: Common): Signal<string> {
    return computed(() => override?.() ?? get(key, common));
  }

  function format<K extends Key>(
    key: K,
    params: Params<Messages<G>[K]> & ArgumentsMap,
    override?: string,
  ): string {
    const message = override ?? messages()?.[key] ?? english[key];
    if (typeof message === 'function') return message(params);
    // Preserve positional placeholders on older inputs, without interpreting replacement text.
    return String(message).replace(/\{(\w+)\}/g, (token: string, name: string) => {
      const field = /^\d+$/.test(name) ? Object.keys(params)[Number(name)] : name;
      if (!Object.hasOwn(params, field)) return token;
      const value = params[field];
      return typeof value === 'number' ? service.number(value) : value;
    });
  }

  return {
    get,
    text,
    format,
    locale: service.locale,
    number: (value: number) => service.number(value),
    percent: (value: number) => service.percent(value),
  };
}
