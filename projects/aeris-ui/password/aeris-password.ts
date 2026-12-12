import { ɵaerisMessages } from '@aeris-ui/core';
import { passwordMessages } from './aeris-password.messages';
import { NgTemplateOutlet } from '@angular/common';
import {
  Component,
  Directive,
  ElementRef,
  TemplateRef,
  booleanAttribute,
  computed,
  contentChild,
  forwardRef,
  inject,
  input,
  model,
  output,
  signal,
  viewChild,
} from '@angular/core';
import { ControlValueAccessor, NG_VALUE_ACCESSOR } from '@angular/forms';
import { ɵAerisIcon, ɵaerisDisplayInvalid } from '@aeris-ui/core';
import {
  ɵAerisAppendTo,
  type AerisAppendTo,
  type AerisOverlayCollisionPadding,
} from '@aeris-ui/core';

export type AerisPasswordSize = 'xs' | 'sm' | 'md' | 'lg';
export type AerisPasswordAppearance = 'outline' | 'filled';
export type AerisPasswordStrength = 'empty' | 'weak' | 'medium' | 'strong';

export interface AerisPasswordRequirement {
  readonly label: string;
  readonly met: boolean;
}

export interface AerisPasswordStrengthResult {
  readonly score: 0 | 1 | 2 | 3;
  readonly strength: AerisPasswordStrength;
  readonly label: string;
  readonly requirements: readonly AerisPasswordRequirement[];
}

export type AerisPasswordStrengthEvaluator = (
  value: string,
  minLength: number,
) => AerisPasswordStrengthResult;

interface PasswordFeedbackContext {
  readonly $implicit: AerisPasswordStrengthResult;
  readonly result: AerisPasswordStrengthResult;
  readonly value: string;
}

@Directive({ selector: 'ng-template[aerisPasswordHeader]' })
export class AerisPasswordHeaderTemplate {
  readonly template = inject<TemplateRef<void>>(TemplateRef);
}

@Directive({ selector: 'ng-template[aerisPasswordFeedback]' })
export class AerisPasswordFeedbackTemplate {
  readonly template = inject<TemplateRef<PasswordFeedbackContext>>(TemplateRef);
}

@Directive({ selector: 'ng-template[aerisPasswordFooter]' })
export class AerisPasswordFooterTemplate {
  readonly template = inject<TemplateRef<void>>(TemplateRef);
}

const scoreFor = (metCount: number): 0 | 1 | 2 | 3 => {
  if (metCount <= 2) return 1;
  if (metCount <= 4) return 2;
  return 3;
};

export const evaluateAerisPassword: AerisPasswordStrengthEvaluator = (value, minLength) =>
  passwordResult(value, minLength);

function passwordResult(
  value: string,
  minLength: number,
  messages?: ReturnType<typeof ɵaerisMessages<'password'>>,
): AerisPasswordStrengthResult {
  const label = (key: keyof typeof passwordMessages) => messages?.get(key) ?? passwordMessages[key];
  const requirements: readonly AerisPasswordRequirement[] = [
    {
      label:
        messages?.format('minLength', { count: minLength }) ??
        passwordMessages.minLength.replace('{count}', String(minLength)),
      met: value.length >= minLength,
    },
    { label: label('uppercase'), met: /[A-Z]/.test(value) },
    { label: label('lowercase'), met: /[a-z]/.test(value) },
    { label: label('digit'), met: /\d/.test(value) },
    { label: label('symbol'), met: /[^A-Za-z0-9\s]/.test(value) },
  ];

  if (!value) {
    return { score: 0, strength: 'empty', label: label('empty'), requirements };
  }

  const score = scoreFor(requirements.filter((requirement) => requirement.met).length);
  const strength = score === 1 ? 'weak' : score === 2 ? 'medium' : 'strong';
  return { score, strength, label: label(strength), requirements };
}

let passwordId = 0;

@Component({
  selector: 'aeris-password',
  imports: [ɵAerisIcon, NgTemplateOutlet, ɵAerisAppendTo],
  template: `
    <span
      class="aeris-password"
      [attr.data-size]="size()"
      [attr.data-appearance]="appearance()"
      [attr.data-invalid]="displayInvalid() || null"
      [attr.data-disabled]="effectiveDisabled() || null"
      [attr.data-readonly]="readonly() || null"
      [attr.data-fluid]="fluid() || null"
      (focusout)="handleFocusOut($event)"
    >
      <span class="aeris-password__field">
        <input
          #passwordInput
          [id]="resolvedInputId()"
          [type]="visible() ? 'text' : 'password'"
          [name]="name()"
          [value]="value()"
          [placeholder]="placeholder()"
          [autocomplete]="autocomplete()"
          [minLength]="minLength()"
          [attr.maxlength]="maxLength() ?? null"
          [disabled]="effectiveDisabled()"
          [readOnly]="readonly()"
          [required]="required()"
          [attr.aria-label]="ariaLabel() || null"
          [attr.aria-labelledby]="ariaLabelledBy() || null"
          [attr.aria-describedby]="resolvedAriaDescribedby()"
          [attr.aria-invalid]="displayInvalid() || null"
          (input)="handleInput($event)"
          (focus)="handleFocus($event)"
          (blur)="handleInputBlur($event)"
        />

        <span class="aeris-password__actions">
          @if (showClearButton()) {
            <button
              type="button"
              class="aeris-password__action aeris-password__clear"
              [attr.aria-label]="clearButtonAriaLabel()"
              (click)="clear()"
            >
              @if (clearIconTemplate(); as customIcon) {
                <span aria-hidden="true" data-aeris-custom-icon
                  ><ng-container [ngTemplateOutlet]="customIcon"
                /></span>
              } @else {
                <span aerisInternalIcon="close" aria-hidden="true"></span>
              }
            </button>
          }
          @if (toggleMask()) {
            <button
              type="button"
              class="aeris-password__action aeris-password__visibility"
              [attr.aria-label]="visible() ? hidePasswordAriaLabel() : showPasswordAriaLabel()"
              [attr.aria-pressed]="visible()"
              (click)="toggleVisibility()"
            >
              @if (visible()) {
                @if (visibleIconTemplate(); as customIcon) {
                  <span class="aeris-custom-icon" aria-hidden="true" data-aeris-custom-icon
                    ><ng-container [ngTemplateOutlet]="customIcon"
                  /></span>
                } @else {
                  <span
                    aerisInternalIcon="eye"
                    class="aeris-password__visibility-mark"
                    data-visible="true"
                    aria-hidden="true"
                  ></span>
                }
              } @else {
                @if (maskedIconTemplate(); as customIcon) {
                  <span class="aeris-custom-icon" aria-hidden="true" data-aeris-custom-icon
                    ><ng-container [ngTemplateOutlet]="customIcon"
                  /></span>
                } @else {
                  <span
                    aerisInternalIcon="eyeOff"
                    class="aeris-password__visibility-mark"
                    data-visible="false"
                    aria-hidden="true"
                  ></span>
                }
              }
            </button>
          }
        </span>
      </span>

      @if (feedbackVisible()) {
        <span
          #feedbackPanel
          class="aeris-password__feedback"
          [aerisInternalAppendTo]="appendTo()"
          [aerisInternalAppendToAnchor]="passwordInput"
          [aerisInternalAppendToMatchWidth]="true"
          [aerisInternalAppendToCollisionPadding]="viewportMargin()"
          [id]="feedbackId"
        >
          @if (headerTemplate(); as header) {
            <span class="aeris-password__header">
              <ng-container [ngTemplateOutlet]="header.template" />
            </span>
          }

          @if (feedbackTemplate(); as customFeedback) {
            <ng-container
              [ngTemplateOutlet]="customFeedback.template"
              [ngTemplateOutletContext]="{
                $implicit: strengthResult(),
                result: strengthResult(),
                value: value(),
              }"
            />
          } @else {
            <span class="aeris-password__strength-row">
              <strong role="status" aria-live="polite">{{ strengthResult().label }}</strong>
              <span>{{ strengthResult().score }}/3</span>
            </span>
            <span
              class="aeris-password__meter"
              [attr.data-strength]="strengthResult().strength"
              aria-hidden="true"
              ><span></span><span></span><span></span
            ></span>

            @if (showRequirements()) {
              <span class="aeris-password__requirements">
                @for (requirement of strengthResult().requirements; track requirement.label) {
                  <span [attr.data-met]="requirement.met || null">
                    <i aria-hidden="true"></i>{{ requirement.label }}
                  </span>
                }
              </span>
            }
          }

          @if (footerTemplate(); as footer) {
            <span class="aeris-password__footer">
              <ng-container [ngTemplateOutlet]="footer.template" />
            </span>
          }
        </span>
      }
    </span>
  `,
  styleUrl: './aeris-password.scss',
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: forwardRef(() => AerisPasswordComponent),
      multi: true,
    },
  ],
  host: {
    '[attr.data-fluid]': 'fluid() || null',
  },
})
export class AerisPasswordComponent implements ControlValueAccessor {
  readonly visibleIconTemplate = input<TemplateRef<void>>();
  readonly maskedIconTemplate = input<TemplateRef<void>>();
  readonly clearIconTemplate = input<TemplateRef<void>>();

  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly inputElement = viewChild<ElementRef<HTMLInputElement>>('passwordInput');
  private readonly feedbackPanel = viewChild<ElementRef<HTMLElement>>('feedbackPanel');
  private readonly feedbackPortal = viewChild(ɵAerisAppendTo);
  private readonly generatedId = `aeris-password-${++passwordId}`;
  private readonly formDisabled = signal(false);
  private readonly hasFocus = signal(false);
  private onChange: (value: string) => void = () => undefined;
  private onTouched: () => void = () => undefined;

  readonly value = model('');
  readonly visible = model(false);
  readonly appendTo = input<AerisAppendTo>();
  readonly viewportMargin = input<number | AerisOverlayCollisionPadding>(8);
  readonly inputId = input('');
  readonly name = input('');
  readonly placeholder = input('');
  readonly autocomplete = input('current-password');
  readonly ariaLabel = input('');
  readonly ariaLabelledBy = input('');
  readonly ariaDescribedBy = input('');
  readonly size = input<AerisPasswordSize>('md');
  readonly appearance = input<AerisPasswordAppearance>('outline');
  readonly minLength = input(8);
  readonly maxLength = input<number>();
  readonly disabled = input(false, { transform: booleanAttribute });
  readonly readonly = input(false, { transform: booleanAttribute });
  readonly required = input(false, { transform: booleanAttribute });
  readonly invalid = input(false, { transform: booleanAttribute });
  readonly touched = input<boolean | null>(null);
  protected readonly displayInvalid = computed(() =>
    ɵaerisDisplayInvalid(this.invalid(), this.touched()),
  );
  readonly fluid = input(false, { transform: booleanAttribute });
  readonly toggleMask = input(true, { transform: booleanAttribute });
  readonly feedback = input(true, { transform: booleanAttribute });
  readonly showRequirements = input(true, { transform: booleanAttribute });
  readonly clearable = input(false, { transform: booleanAttribute });
  protected readonly i18n = ɵaerisMessages('password', passwordMessages);
  readonly clearButtonAriaLabelOverride = input<string>(undefined, {
    alias: 'clearButtonAriaLabel',
  });
  readonly clearButtonAriaLabel = this.i18n.text(
    'clearButtonAriaLabel',
    this.clearButtonAriaLabelOverride,
    'clear',
  );
  readonly showPasswordAriaLabelOverride = input<string>(undefined, {
    alias: 'showPasswordAriaLabel',
  });
  readonly showPasswordAriaLabel = this.i18n.text(
    'showPasswordAriaLabel',
    this.showPasswordAriaLabelOverride,
  );
  readonly hidePasswordAriaLabelOverride = input<string>(undefined, {
    alias: 'hidePasswordAriaLabel',
  });
  readonly hidePasswordAriaLabel = this.i18n.text(
    'hidePasswordAriaLabel',
    this.hidePasswordAriaLabelOverride,
  );
  readonly strengthEvaluator = input<AerisPasswordStrengthEvaluator>((value, minimum) =>
    passwordResult(value, minimum, this.i18n),
  );

  readonly visibilityChanged = output<boolean>();
  readonly focused = output<FocusEvent>();
  readonly blurred = output<FocusEvent>();
  readonly touch = output<void>();

  protected readonly feedbackId = `${this.generatedId}-feedback`;
  protected readonly headerTemplate = contentChild(AerisPasswordHeaderTemplate);
  protected readonly feedbackTemplate = contentChild(AerisPasswordFeedbackTemplate);
  protected readonly footerTemplate = contentChild(AerisPasswordFooterTemplate);
  protected readonly resolvedInputId = computed(() => this.inputId() || this.generatedId);
  protected readonly effectiveDisabled = computed(() => this.disabled() || this.formDisabled());
  protected readonly strengthResult = computed(() =>
    this.strengthEvaluator()(this.value(), this.minLength()),
  );
  protected readonly feedbackVisible = computed(
    () => this.feedback() && this.hasFocus() && !this.effectiveDisabled(),
  );
  protected readonly showClearButton = computed(
    () =>
      this.clearable() && this.value().length > 0 && !this.effectiveDisabled() && !this.readonly(),
  );
  protected readonly resolvedAriaDescribedby = computed(() => {
    const ids = [this.ariaDescribedBy(), this.feedbackVisible() ? this.feedbackId : ''].filter(
      Boolean,
    );
    return ids.length ? ids.join(' ') : null;
  });

  writeValue(value: unknown): void {
    this.value.set(typeof value === 'string' ? value : value == null ? '' : String(value));
  }

  registerOnChange(callback: (value: string) => void): void {
    this.onChange = callback;
  }

  registerOnTouched(callback: () => void): void {
    this.onTouched = callback;
  }

  setDisabledState(disabled: boolean): void {
    this.formDisabled.set(disabled);
  }

  focus(options?: FocusOptions): void {
    this.inputElement()?.nativeElement.focus(options);
  }

  clear(): void {
    if (this.effectiveDisabled() || this.readonly()) return;
    this.setValue('');
    this.focus();
  }

  show(): void {
    this.setVisible(true);
  }

  hide(): void {
    this.setVisible(false);
  }

  toggleVisibility(): void {
    if (this.effectiveDisabled()) return;
    this.setVisible(!this.visible());
    queueMicrotask(() => this.focus());
  }

  protected handleInput(event: Event): void {
    this.setValue((event.target as HTMLInputElement).value);
  }

  protected handleFocus(event: FocusEvent): void {
    this.hasFocus.set(true);
    this.focused.emit(event);
  }

  protected handleInputBlur(event: FocusEvent): void {
    this.blurred.emit(event);
  }

  protected handleFocusOut(event: FocusEvent): void {
    const nextTarget = event.relatedTarget;
    if (
      nextTarget instanceof Node &&
      (this.host.nativeElement.contains(nextTarget) ||
        this.feedbackPanel()?.nativeElement.contains(nextTarget))
    )
      return;
    this.feedbackPortal()?.restore();
    this.hasFocus.set(false);
    this.touch.emit();
    this.onTouched();
  }

  private setValue(value: string): void {
    if (this.value() === value) return;
    this.value.set(value);
    this.onChange(value);
  }

  private setVisible(visible: boolean): void {
    if (this.visible() === visible) return;
    this.visible.set(visible);
    this.visibilityChanged.emit(visible);
  }
}

export const AerisPassword = [
  AerisPasswordComponent,
  AerisPasswordHeaderTemplate,
  AerisPasswordFeedbackTemplate,
  AerisPasswordFooterTemplate,
] as const;
