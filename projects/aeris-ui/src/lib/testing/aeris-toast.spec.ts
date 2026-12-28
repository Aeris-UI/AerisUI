import {
  Component,
  EnvironmentInjector,
  createEnvironmentInjector,
  inject,
  viewChild,
} from '@angular/core';
import { TestBed } from '@angular/core/testing';

import {
  AerisToast,
  AerisToastModule,
  AerisToastService,
  type AerisToastCloseEvent,
} from '../../../toast/aeris-toast';

@Component({
  imports: [AerisToastModule],
  template: `
    <aeris-toast
      #toast
      group="workspace"
      position="bottom-left"
      mode="expanded"
      [limit]="2"
      newestOnTop
      (closed)="closedEvents.push($event)"
    />
  `,
})
class ToastHost {
  readonly service = inject(AerisToastService);
  readonly toast = viewChild.required<AerisToast>('toast');
  readonly closedEvents: AerisToastCloseEvent[] = [];
}

@Component({
  imports: [AerisToastModule],
  template: `
    <aeris-toast group="custom" closeAriaLabel="Dismiss alert">
      <ng-template aerisToastIcon let-message>
        <span class="custom-icon">{{ message.severity }}</span>
      </ng-template>
      <ng-template aerisToastContent let-message let-close="close">
        <strong>{{ message.summary }}</strong>
        <button type="button" id="custom-dismiss" (click)="close()">Dismiss custom</button>
      </ng-template>
    </aeris-toast>
  `,
})
class CustomToastHost {
  readonly service = inject(AerisToastService);
}

@Component({
  imports: [AerisToastModule],
  template: `<aeris-toast group="stack" />`,
})
class StackedToastHost {
  readonly service = inject(AerisToastService);
}

@Component({
  imports: [AerisToastModule],
  template: `<aeris-toast group="stack" [newestOnTop]="false" />`,
})
class OldestFirstStackedToastHost {
  readonly service = inject(AerisToastService);
}

@Component({
  imports: [AerisToastModule],
  template: `<aeris-toast group="iconless" [showIcon]="false" />`,
})
class IconlessToastHost {
  readonly service = inject(AerisToastService);
}

describe('AerisToast', () => {
  let service: AerisToastService;

  beforeEach(() => {
    vi.useFakeTimers();
    TestBed.configureTestingModule({});
    service = TestBed.inject(AerisToastService);
  });

  afterEach(() => {
    service.clearAll();
    vi.runOnlyPendingTimers();
    vi.useRealTimers();
  });

  it('keeps the last occurrence of each batch ID, in last-occurrence order, with one timer', () => {
    const closed = vi.fn();
    service.closed.subscribe(closed);
    service.show({ id: 'kept', detail: 'Keep', sticky: true });
    service.show({ id: 'same', detail: 'Old', life: 5 });
    const resolved = service.showAll([
      { id: 'same', detail: 'First', life: 10 },
      { id: 'other', detail: 'Other', sticky: true },
      { id: 'same', detail: 'Last', life: 50 },
    ]);
    expect(resolved.map((message) => message.id)).toEqual(['other', 'same']);
    expect(service.messages().map((message) => message.detail)).toEqual(['Keep', 'Other', 'Last']);
    vi.advanceTimersByTime(10);
    expect(closed).not.toHaveBeenCalled();
    expect(service.messages().at(-1)?.detail).toBe('Last');
    vi.advanceTimersByTime(40);
    expect(closed).toHaveBeenCalledOnce();
    expect(closed.mock.calls[0]?.[0]).toMatchObject({
      message: { id: 'same', detail: 'Last' },
      reason: 'timeout',
    });
    expect(service.messages().map((message) => message.id)).toEqual(['kept', 'other']);
  });

  it('renders one toast when a batch replaces an ID across groups and makes it sticky', () => {
    const fixture = TestBed.createComponent(ToastHost);
    fixture.detectChanges();
    service.show({ id: 'same', group: 'old', detail: 'Old', life: 5 });
    service.showAll([
      { id: 'same', group: 'other', detail: 'Earlier duplicate', life: 10 },
      { id: 'same', group: 'workspace', detail: 'Final toast', sticky: true },
    ]);
    fixture.detectChanges();
    expect(service.messages()).toHaveLength(1);
    expect(fixture.nativeElement.querySelectorAll('.aeris-toast__item')).toHaveLength(1);
    expect(fixture.nativeElement.textContent).toContain('Final toast');
    expect(fixture.nativeElement.textContent).not.toContain('Earlier duplicate');
    vi.advanceTimersByTime(100);
    fixture.detectChanges();
    expect(service.messages()).toHaveLength(1);
  });

  it('clears active and paused timers and subscriptions when its injector is destroyed', () => {
    const scope = createEnvironmentInjector(
      [AerisToastService],
      TestBed.inject(EnvironmentInjector),
    );
    const scoped = scope.get(AerisToastService);
    const closed = vi.fn();
    scoped.closed.subscribe(closed);
    scoped.show({ id: 'active', detail: 'Active', life: 1000 });
    scoped.show({ id: 'paused', detail: 'Paused', life: 1000 });
    scoped.pause('paused');
    scope.destroy();
    expect(scoped.messages()).toEqual([]);
    scoped.resume('paused');
    scoped.show({ detail: 'Late request', life: 1000 });
    scoped.showAll([{ detail: 'Late batch', life: 1000 }]);
    scoped.closed.subscribe(closed).unsubscribe();
    vi.advanceTimersByTime(2000);
    expect(scoped.messages()).toEqual([]);
    expect(closed).not.toHaveBeenCalled();
    expect(vi.getTimerCount()).toBe(0);
  });

  it('stops notifying subscribers if an earlier callback destroys the injector', () => {
    const scope = createEnvironmentInjector(
      [AerisToastService],
      TestBed.inject(EnvironmentInjector),
    );
    const scoped = scope.get(AerisToastService);
    const afterDestroy = vi.fn();
    scoped.closed.subscribe(() => scope.destroy());
    scoped.closed.subscribe(afterDestroy);
    scoped.show({ id: 'one', detail: 'One', sticky: true });
    scoped.remove('one');
    expect(afterDestroy).not.toHaveBeenCalled();
  });

  it('renders grouped toast messages with accessible live-region semantics', () => {
    const fixture = TestBed.createComponent(ToastHost);
    fixture.detectChanges();

    service.show({
      group: 'workspace',
      severity: 'success',
      summary: 'Saved',
      detail: 'Your settings were updated.',
      life: 10000,
    });
    service.show({
      group: 'workspace',
      severity: 'danger',
      summary: 'Failed',
      detail: 'Try again.',
      sticky: true,
    });
    service.show({ group: 'other', summary: 'Hidden' });
    fixture.detectChanges();

    const region = fixture.nativeElement.querySelector('.aeris-toast__region') as HTMLElement;
    const messages = fixture.nativeElement.querySelectorAll('.aeris-toast__message');
    const closeButton = fixture.nativeElement.querySelector(
      '.aeris-toast__close',
    ) as HTMLButtonElement;

    expect(region.getAttribute('aria-label')).toBe('Notifications');
    expect(region.dataset['position']).toBe('bottom-left');
    expect(region.dataset['mode']).toBe('expanded');
    expect(messages.length).toBe(2);
    expect(messages[0].getAttribute('data-severity')).toBe('danger');
    expect(messages[0].getAttribute('role')).toBe('alert');
    expect(messages[0].getAttribute('aria-live')).toBe('assertive');
    expect(messages[1].getAttribute('data-severity')).toBe('success');
    expect(messages[1].getAttribute('role')).toBe('status');
    expect(messages[1].textContent).toContain('Saved');
    expect(closeButton.getAttribute('aria-label')).toBe('Close notification');

    const errorStyle = getComputedStyle(messages[0] as HTMLElement);
    expect(errorStyle.borderRightWidth).toBe(errorStyle.borderTopWidth);
    expect(errorStyle.borderBottomWidth).toBe(errorStyle.borderTopWidth);
    expect(errorStyle.borderLeftWidth).toBe(errorStyle.borderTopWidth);
    expect(errorStyle.backgroundImage).toBe('none');
  });

  it('closes from the close button and emits a close event', () => {
    const fixture = TestBed.createComponent(ToastHost);
    fixture.detectChanges();
    const message = service.show({ group: 'workspace', summary: 'Closable', sticky: true });
    fixture.detectChanges();

    const closeButton = fixture.nativeElement.querySelector(
      '.aeris-toast__close',
    ) as HTMLButtonElement;
    closeButton.click();
    fixture.detectChanges();

    expect(service.messages().some((item) => item.id === message.id)).toBe(false);
    expect(fixture.componentInstance.closedEvents.at(-1)?.reason).toBe('close-button');
    expect(fixture.nativeElement.querySelector('.aeris-toast__message')).toBeNull();
  });

  it('keeps the viewport mounted while the queue changes rapidly', () => {
    const fixture = TestBed.createComponent(StackedToastHost);
    fixture.detectChanges();
    const region = fixture.nativeElement.querySelector('.aeris-toast__region') as HTMLElement;

    for (let index = 0; index < 6; index += 1) {
      const message = service.show({
        group: 'stack',
        summary: `Message ${index}`,
        sticky: true,
      });
      fixture.detectChanges();
      service.remove(message.id);
      fixture.detectChanges();
    }

    expect(fixture.nativeElement.querySelector('.aeris-toast__region')).toBe(region);
    expect(region.hasAttribute('data-empty')).toBe(true);
    expect(region.getAttribute('aria-label')).toBeNull();
  });

  it('auto-dismisses non-sticky messages and pauses while the region is hovered', () => {
    const fixture = TestBed.createComponent(ToastHost);
    fixture.detectChanges();
    const message = service.show({ group: 'workspace', summary: 'Timed', life: 1000 });
    fixture.detectChanges();
    const region = fixture.nativeElement.querySelector('.aeris-toast__region') as HTMLElement;

    vi.advanceTimersByTime(400);
    region.dispatchEvent(new Event('pointerenter'));
    vi.advanceTimersByTime(1000);
    fixture.detectChanges();

    expect(service.messages().some((item) => item.id === message.id)).toBe(true);

    region.dispatchEvent(new Event('pointerleave'));
    vi.advanceTimersByTime(600);
    fixture.detectChanges();

    expect(service.messages().some((item) => item.id === message.id)).toBe(false);
    expect(fixture.componentInstance.closedEvents.at(-1)?.reason).toBe('timeout');
  });

  it('keeps timers paused when the close button loses focus inside a hovered stack', () => {
    const fixture = TestBed.createComponent(StackedToastHost);
    service.show({ group: 'stack', detail: 'Timed', life: 1000 });
    service.show({ group: 'stack', detail: 'Dismiss me', sticky: true });
    fixture.detectChanges();
    const region = fixture.nativeElement.querySelector('.aeris-toast__region') as HTMLElement;
    const close = region.querySelector('button') as HTMLButtonElement;

    region.dispatchEvent(new PointerEvent('pointerenter', { pointerType: 'mouse' }));
    close.focus();
    close.click();
    close.blur();
    fixture.detectChanges();
    vi.advanceTimersByTime(1000);
    expect(service.messages()).toHaveLength(1);

    region.dispatchEvent(new PointerEvent('pointerleave', { pointerType: 'mouse' }));
    vi.advanceTimersByTime(1000);
    expect(service.messages()).toHaveLength(0);
  });

  it('does not treat touchscreen pointer entry as a persistent hover', () => {
    const fixture = TestBed.createComponent(ToastHost);
    fixture.detectChanges();
    service.show({ group: 'workspace', detail: 'Timed', life: 1000 });
    fixture.detectChanges();
    const region = fixture.nativeElement.querySelector('.aeris-toast__region') as HTMLElement;
    region.dispatchEvent(new PointerEvent('pointerenter', { pointerType: 'touch' }));
    vi.advanceTimersByTime(1000);
    fixture.detectChanges();
    expect(service.messages()).toHaveLength(0);
  });

  it('supports custom content and icon templates with close context', () => {
    const fixture = TestBed.createComponent(CustomToastHost);
    fixture.detectChanges();
    service.show({
      group: 'custom',
      severity: 'warning',
      summary: 'Needs review',
      sticky: true,
    });
    fixture.detectChanges();

    const icon = fixture.nativeElement.querySelector('.custom-icon') as HTMLElement;
    const dismiss = fixture.nativeElement.querySelector('#custom-dismiss') as HTMLButtonElement;

    expect(icon.textContent).toContain('warning');
    expect(fixture.nativeElement.textContent).toContain('Needs review');

    dismiss.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true }));
    dismiss.click();
    fixture.detectChanges();

    expect(fixture.nativeElement.querySelector('.aeris-toast__message')).toBeNull();
  });

  it('can hide the icon without hiding message content', () => {
    const fixture = TestBed.createComponent(IconlessToastHost);
    fixture.detectChanges();
    service.show({ group: 'iconless', detail: 'Saved without an icon', sticky: true });
    fixture.detectChanges();

    const body = fixture.nativeElement.querySelector('.aeris-toast__body') as HTMLElement;
    const content = fixture.nativeElement.querySelector('.aeris-toast__content') as HTMLElement;
    const close = fixture.nativeElement.querySelector('.aeris-toast__close') as HTMLElement;

    expect(fixture.nativeElement.querySelector('.aeris-toast__icon')).toBeNull();
    expect(body.hasAttribute('data-icon-hidden')).toBe(true);
    expect(body.hasAttribute('data-has-summary')).toBe(false);
    expect(body.hasAttribute('data-custom-content')).toBe(false);
    expect(body.closest('.aeris-toast__message')?.getAttribute('data-severity')).toBe('neutral');
    expect(getComputedStyle(content).textAlign).toBe('start');
    expect(getComputedStyle(close).position).toBe('absolute');
    expect(fixture.nativeElement.textContent).toContain('Saved without an icon');
  });

  it('renders a stacked preview with four visible messages by default and reveals queued messages', () => {
    const fixture = TestBed.createComponent(StackedToastHost);
    fixture.detectChanges();
    service.showAll([
      { group: 'stack', summary: 'One', sticky: true },
      { group: 'stack', summary: 'Two', sticky: true },
      { group: 'stack', summary: 'Three', sticky: true },
      { group: 'stack', summary: 'Four', sticky: true },
      { group: 'stack', summary: 'Five', sticky: true },
    ]);
    fixture.detectChanges();

    let messages = [
      ...fixture.nativeElement.querySelectorAll('.aeris-toast__message'),
    ] as HTMLElement[];
    const stackItems = [
      ...fixture.nativeElement.querySelectorAll('.aeris-toast__item'),
    ] as HTMLElement[];
    const overflow = fixture.nativeElement.querySelector('.aeris-toast__overflow') as HTMLElement;
    const region = fixture.nativeElement.querySelector('.aeris-toast__region') as HTMLElement;
    const bodies = [
      ...fixture.nativeElement.querySelectorAll('.aeris-toast__body'),
    ] as HTMLElement[];

    expect(region.dataset['position']).toBe('bottom-right');
    expect(region.hasAttribute('data-stack-width')).toBe(true);
    expect(messages.length).toBe(4);
    expect(stackItems.length).toBe(4);
    expect(stackItems[0].dataset['stackIndex']).toBe('0');
    expect(stackItems[0].querySelector('.aeris-toast__message')).toBe(messages[0]);
    expect(stackItems[0].style.getPropertyValue('--aeris-toast-front-height')).toBe('72px');
    expect(stackItems[1].style.getPropertyValue('--aeris-toast-height-offset')).toBe('72px');
    expect(stackItems[0].querySelector('.aeris-toast__body')).not.toBeNull();
    expect(messages[0].getAttribute('data-primary')).toBe('true');
    expect(bodies[0].hasAttribute('data-behind')).toBe(false);
    expect(bodies.slice(1).every((body) => body.hasAttribute('data-behind'))).toBe(true);
    expect(messages.every((message) => getComputedStyle(message).width === '100%')).toBe(true);
    expect(messages.map((message) => message.textContent?.trim())).toEqual([
      'Five',
      'Four',
      'Three',
      'Two',
    ]);
    expect(overflow.textContent).toContain('+1');

    const closeButton = messages[0].querySelector('.aeris-toast__close') as HTMLButtonElement;
    closeButton.click();
    fixture.detectChanges();

    messages = [
      ...fixture.nativeElement.querySelectorAll('.aeris-toast__message'),
    ] as HTMLElement[];
    expect(messages.map((message) => message.textContent?.trim())).toEqual([
      'Four',
      'Three',
      'Two',
      'One',
    ]);
    expect(fixture.nativeElement.querySelector('.aeris-toast__overflow')).toBeNull();
  });

  it('toggles a stack when different toasts are tapped without dismissing them', () => {
    const fixture = TestBed.createComponent(StackedToastHost);
    fixture.detectChanges();
    service.showAll([
      { group: 'stack', detail: 'First', sticky: true },
      { group: 'stack', detail: 'Second', sticky: true },
    ]);
    fixture.detectChanges();
    const region = fixture.nativeElement.querySelector('.aeris-toast__region') as HTMLElement;
    const items = fixture.nativeElement.querySelectorAll(
      '.aeris-toast__item',
    ) as NodeListOf<HTMLElement>;
    for (const [index, expected] of [
      [0, 'expanded'],
      [1, 'stacked'],
    ] as const) {
      items[index].dispatchEvent(
        new PointerEvent('pointerdown', {
          bubbles: true,
          pointerType: 'touch',
          pointerId: 1,
          clientX: 20,
          clientY: 20,
        }),
      );
      items[index].dispatchEvent(
        new PointerEvent('pointerup', {
          bubbles: true,
          pointerType: 'touch',
          pointerId: 1,
          clientX: 20,
          clientY: 20,
        }),
      );
      fixture.detectChanges();
      expect(region.dataset['mode']).toBe(expected);
      expect(service.messages()).toHaveLength(2);
    }
  });

  it('does not toggle a stack after movement, cancellation, or a mouse click', () => {
    const fixture = TestBed.createComponent(StackedToastHost);
    fixture.detectChanges();
    service.showAll([
      { group: 'stack', detail: 'First', sticky: true },
      { group: 'stack', detail: 'Second', sticky: true },
    ]);
    fixture.detectChanges();
    const item = fixture.nativeElement.querySelector('.aeris-toast__item') as HTMLElement;
    const region = fixture.nativeElement.querySelector('.aeris-toast__region') as HTMLElement;
    for (const [pointerType, endType, displacement] of [
      ['touch', 'pointerup', 20],
      ['touch', 'pointercancel', 0],
      ['mouse', 'pointerup', 0],
    ] as const) {
      item.dispatchEvent(
        new PointerEvent('pointerdown', { pointerType, pointerId: 1, clientX: 20, clientY: 20 }),
      );
      item.dispatchEvent(
        new PointerEvent(endType, {
          pointerType,
          pointerId: 1,
          clientX: 20 + displacement,
          clientY: 20,
        }),
      );
      fixture.detectChanges();
      expect(region.dataset['mode']).toBe('stacked');
    }
  });

  it('supports tap expansion with swipe disabled and resets after the stack empties', () => {
    const fixture = TestBed.createComponent(AerisToast);
    fixture.componentRef.setInput('group', 'stack');
    fixture.componentRef.setInput('swipeDirection', []);
    fixture.detectChanges();
    const message = service.show({ group: 'stack', detail: 'First', sticky: true });
    fixture.detectChanges();
    const item = fixture.nativeElement.querySelector('.aeris-toast__item') as HTMLElement;
    item.dispatchEvent(new PointerEvent('pointerdown', { pointerType: 'touch', pointerId: 1 }));
    item.dispatchEvent(new PointerEvent('pointerup', { pointerType: 'touch', pointerId: 1 }));
    fixture.detectChanges();
    const region = fixture.nativeElement.querySelector('.aeris-toast__region') as HTMLElement;
    expect(region.dataset['mode']).toBe('expanded');
    service.remove(message.id);
    fixture.detectChanges();
    service.show({ group: 'stack', detail: 'New batch', sticky: true });
    fixture.detectChanges();
    expect(region.dataset['mode']).toBe('stacked');
  });

  it('does not toggle the stack when a projected action is tapped', () => {
    const fixture = TestBed.createComponent(CustomToastHost);
    fixture.detectChanges();
    service.showAll([
      { group: 'custom', summary: 'First', sticky: true },
      { group: 'custom', summary: 'Second', sticky: true },
    ]);
    fixture.detectChanges();
    const button = fixture.nativeElement.querySelector('#custom-dismiss') as HTMLElement;
    button.dispatchEvent(
      new PointerEvent('pointerdown', { bubbles: true, pointerType: 'touch', pointerId: 1 }),
    );
    button.dispatchEvent(
      new PointerEvent('pointerup', { bubbles: true, pointerType: 'touch', pointerId: 1 }),
    );
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('.aeris-toast__region').dataset['mode']).toBe(
      'stacked',
    );
    button.click();
    fixture.detectChanges();
    expect(service.messages()).toHaveLength(1);
  });

  it('keeps stack width until the batch empties and resets for a new single toast', () => {
    const fixture = TestBed.createComponent(StackedToastHost);
    fixture.detectChanges();
    service.showAll([
      { group: 'stack', detail: 'First', sticky: true },
      { group: 'stack', detail: 'Second with longer content', sticky: true },
    ]);
    fixture.detectChanges();

    const region = fixture.nativeElement.querySelector('.aeris-toast__region') as HTMLElement;
    let messages = [
      ...fixture.nativeElement.querySelectorAll('.aeris-toast__message'),
    ] as HTMLElement[];

    expect(region.hasAttribute('data-stack-width')).toBe(true);
    expect(messages.every((message) => getComputedStyle(message).width === '100%')).toBe(true);

    (messages[0].querySelector('.aeris-toast__close') as HTMLButtonElement).click();
    fixture.detectChanges();

    let message = fixture.nativeElement.querySelector('.aeris-toast__message') as HTMLElement;
    expect(region.hasAttribute('data-stack-width')).toBe(true);
    expect(getComputedStyle(message).width).toBe('100%');

    (message.querySelector('.aeris-toast__close') as HTMLButtonElement).click();
    fixture.detectChanges();
    expect(region.hasAttribute('data-stack-width')).toBe(false);

    service.show({ group: 'stack', detail: 'Compact', sticky: true });
    fixture.detectChanges();
    message = fixture.nativeElement.querySelector('.aeris-toast__message') as HTMLElement;

    expect(region.hasAttribute('data-stack-width')).toBe(false);
    expect(getComputedStyle(message).width).toBe('fit-content');
  });

  it('can keep the oldest toast as the primary stacked message', () => {
    const fixture = TestBed.createComponent(OldestFirstStackedToastHost);
    fixture.detectChanges();
    service.showAll([
      { group: 'stack', summary: 'One', sticky: true },
      { group: 'stack', summary: 'Two', sticky: true },
      { group: 'stack', summary: 'Three', sticky: true },
    ]);
    fixture.detectChanges();

    const messages = [
      ...fixture.nativeElement.querySelectorAll('.aeris-toast__message'),
    ] as HTMLElement[];

    expect(messages[0].getAttribute('data-primary')).toBe('true');
    expect(messages.map((message) => message.textContent?.trim())).toEqual(['One', 'Two', 'Three']);
  });

  it('does not interrupt stack animations for a touch tap or minor finger jitter', () => {
    const fixture = TestBed.createComponent(StackedToastHost);
    fixture.detectChanges();
    service.showAll([
      { group: 'stack', detail: 'First', sticky: true },
      { group: 'stack', detail: 'Second', sticky: true },
    ]);
    fixture.detectChanges();
    const item = fixture.nativeElement.querySelector('.aeris-toast__item') as HTMLElement;
    const region = fixture.nativeElement.querySelector('.aeris-toast__region') as HTMLElement;
    item.dispatchEvent(
      new PointerEvent('pointerdown', {
        pointerId: 4,
        pointerType: 'touch',
        clientX: 50,
        clientY: 50,
      }),
    );
    item.dispatchEvent(
      new PointerEvent('pointermove', {
        pointerId: 4,
        pointerType: 'touch',
        clientX: 51,
        clientY: 50,
      }),
    );
    vi.advanceTimersByTime(20);
    fixture.detectChanges();
    expect(item.hasAttribute('data-swiping')).toBe(false);
    item.dispatchEvent(
      new PointerEvent('lostpointercapture', { pointerId: 4, pointerType: 'touch' }),
    );
    fixture.detectChanges();
    expect(region.dataset['mode']).toBe('stacked');
    expect(service.messages()).toHaveLength(2);
    item.dispatchEvent(new PointerEvent('pointerdown', { pointerId: 5, pointerType: 'touch' }));
    item.dispatchEvent(new PointerEvent('pointerup', { pointerId: 5, pointerType: 'touch' }));
    fixture.detectChanges();
    expect(region.dataset['mode']).toBe('expanded');
  });

  it('counts the first touch movement and the final release when dismissing', () => {
    const fixture = TestBed.createComponent(ToastHost);
    fixture.detectChanges();
    service.show({ group: 'workspace', detail: 'Swipe', sticky: true });
    fixture.detectChanges();
    const item = fixture.nativeElement.querySelector('.aeris-toast__item') as HTMLElement;
    item.dispatchEvent(
      new PointerEvent('pointerdown', {
        pointerId: 2,
        pointerType: 'touch',
        clientX: 50,
        clientY: 50,
      }),
    );
    item.dispatchEvent(
      new PointerEvent('pointermove', {
        pointerId: 2,
        pointerType: 'touch',
        clientX: 80,
        clientY: 50,
      }),
    );
    vi.advanceTimersByTime(20);
    fixture.detectChanges();
    expect(item.style.getPropertyValue('--aeris-toast-swipe-x')).toBe('30px');
    item.dispatchEvent(
      new PointerEvent('pointerup', {
        pointerId: 2,
        pointerType: 'touch',
        clientX: 120,
        clientY: 50,
      }),
    );
    fixture.detectChanges();
    expect(service.messages()).toHaveLength(0);
  });

  it('dismisses a toast with a pointer swipe and reports the swipe reason', () => {
    const fixture = TestBed.createComponent(ToastHost);
    fixture.detectChanges();
    const message = service.show({
      group: 'workspace',
      summary: 'Swipe me',
      sticky: true,
    });
    fixture.detectChanges();

    const item = fixture.nativeElement.querySelector('.aeris-toast__item') as HTMLElement;
    item.dispatchEvent(
      new PointerEvent('pointerdown', {
        bubbles: true,
        button: 0,
        clientX: 100,
        clientY: 100,
        pointerId: 7,
        pointerType: 'mouse',
      }),
    );
    item.dispatchEvent(
      new PointerEvent('pointermove', {
        bubbles: true,
        clientX: 101,
        clientY: 100,
        pointerId: 7,
        pointerType: 'mouse',
      }),
    );
    item.dispatchEvent(
      new PointerEvent('pointermove', {
        bubbles: true,
        clientX: 170,
        clientY: 100,
        pointerId: 7,
        pointerType: 'mouse',
      }),
    );
    item.dispatchEvent(
      new PointerEvent('pointerup', {
        bubbles: true,
        clientX: 170,
        clientY: 100,
        pointerId: 7,
        pointerType: 'mouse',
      }),
    );
    fixture.detectChanges();

    expect(service.messages().some((item) => item.id === message.id)).toBe(false);
    expect(fixture.componentInstance.closedEvents.at(-1)?.reason).toBe('swipe');
  });

  it('returns a toast to its resting position when a swipe is below the threshold', () => {
    const fixture = TestBed.createComponent(ToastHost);
    fixture.detectChanges();
    const message = service.show({
      group: 'workspace',
      summary: 'Keep me',
      sticky: true,
    });
    fixture.detectChanges();

    const item = fixture.nativeElement.querySelector('.aeris-toast__item') as HTMLElement;
    item.dispatchEvent(
      new PointerEvent('pointerdown', {
        bubbles: true,
        button: 0,
        clientX: 100,
        clientY: 100,
        pointerId: 9,
        pointerType: 'touch',
      }),
    );
    item.dispatchEvent(
      new PointerEvent('pointermove', {
        bubbles: true,
        clientX: 101,
        clientY: 100,
        pointerId: 9,
        pointerType: 'touch',
      }),
    );
    item.dispatchEvent(
      new PointerEvent('pointermove', {
        bubbles: true,
        clientX: 125,
        clientY: 100,
        pointerId: 9,
        pointerType: 'touch',
      }),
    );
    item.dispatchEvent(
      new PointerEvent('pointerup', {
        bubbles: true,
        clientX: 125,
        clientY: 100,
        pointerId: 9,
        pointerType: 'touch',
      }),
    );
    fixture.detectChanges();

    expect(service.messages().some((item) => item.id === message.id)).toBe(true);
    expect(item.hasAttribute('data-swiping')).toBe(false);
    expect(item.style.getPropertyValue('--aeris-toast-swipe-x')).toBe('0px');
  });

  it('supports service addAll, clear by group, and clearAll', () => {
    service.showAll([
      { group: 'workspace', summary: 'One', sticky: true },
      { group: 'workspace', summary: 'Two', sticky: true },
      { group: 'custom', summary: 'Three', sticky: true },
    ]);

    expect(service.messages().length).toBe(3);

    service.clear('workspace');
    expect(service.messages().map((message) => message.summary)).toEqual(['Three']);

    service.clearAll();
    expect(service.messages()).toEqual([]);
  });
});
