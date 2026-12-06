import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';

import { AerisSkeleton, AerisSkeletonModule } from '../../../skeleton/aeris-skeleton';

@Component({
  imports: [AerisSkeletonModule],
  template: `
    <aeris-skeleton class="text" />
    <aeris-skeleton class="rectangle" shape="rectangle" width="20rem" />
    <aeris-skeleton class="circle" shape="circle" width="3rem" />
  `,
})
class BasicSkeletonHost {}

@Component({
  imports: [AerisSkeletonModule],
  template: `
    <aeris-skeleton
      class="custom"
      shape="rectangle"
      animation="pulse"
      width="75%"
      height="6rem"
      radius="1.25rem"
    />
    <aeris-skeleton class="static" animation="none" width="10rem" />
  `,
})
class OptionsSkeletonHost {}

describe('AerisSkeleton', () => {
  it('renders decorative placeholders outside the accessibility tree', () => {
    const fixture = TestBed.createComponent(BasicSkeletonHost);
    fixture.detectChanges();
    const skeletons = fixture.nativeElement.querySelectorAll(
      'aeris-skeleton',
    ) as NodeListOf<HTMLElement>;

    expect(skeletons).toHaveLength(3);
    for (const skeleton of skeletons) {
      expect(skeleton.getAttribute('aria-hidden')).toBe('true');
      expect(skeleton.getAttribute('role')).toBeNull();
      expect(skeleton.getAttribute('tabindex')).toBeNull();
    }
  });

  it('uses responsive text defaults', () => {
    const fixture = TestBed.createComponent(BasicSkeletonHost);
    fixture.detectChanges();
    const skeleton = fixture.nativeElement.querySelector('.text') as HTMLElement;

    expect(skeleton.dataset['shape']).toBe('text');
    expect(skeleton.dataset['animation']).toBe('wave');
    expect(skeleton.style.inlineSize).toBe('100%');
    expect(skeleton.style.blockSize).toBe('0.75rem');
    expect(getComputedStyle(skeleton).maxInlineSize).toBe('100%');
  });

  it('uses the requested rectangle dimensions and contains wide placeholders', () => {
    const fixture = TestBed.createComponent(BasicSkeletonHost);
    fixture.detectChanges();
    const skeleton = fixture.nativeElement.querySelector('.rectangle') as HTMLElement;

    expect(skeleton.dataset['shape']).toBe('rectangle');
    expect(skeleton.style.inlineSize).toBe('20rem');
    expect(skeleton.style.blockSize).toBe('4rem');
    expect(getComputedStyle(skeleton).maxInlineSize).toBe('100%');
  });

  it('derives a square circle from width when height is omitted', () => {
    const fixture = TestBed.createComponent(BasicSkeletonHost);
    fixture.detectChanges();
    const skeleton = fixture.nativeElement.querySelector('.circle') as HTMLElement;

    expect(skeleton.style.inlineSize).toBe('3rem');
    expect(skeleton.style.blockSize).toBe('3rem');
    expect(getComputedStyle(skeleton).borderRadius).toBe('50%');
  });

  it('supports pulse, static, custom dimensions, and radius', () => {
    const fixture = TestBed.createComponent(OptionsSkeletonHost);
    fixture.detectChanges();
    const custom = fixture.nativeElement.querySelector('.custom') as HTMLElement;
    const staticSkeleton = fixture.nativeElement.querySelector('.static') as HTMLElement;

    expect(custom.dataset['animation']).toBe('pulse');
    expect(custom.style.inlineSize).toBe('75%');
    expect(custom.style.blockSize).toBe('6rem');
    expect(custom.style.borderRadius).toBe('1.25rem');
    expect(staticSkeleton.dataset['animation']).toBe('none');
  });

  it('exports Skeleton through one module-array import', () => {
    expect(AerisSkeletonModule).toEqual([AerisSkeleton]);
  });

  it('renders chart silhouettes without exposing simulated data or changing the requested height', () => {
    const fixture = TestBed.createComponent(AerisSkeleton);
    const skeleton = fixture.nativeElement as HTMLElement;
    for (const preset of [
      'bar-chart',
      'line-chart',
      'area-chart',
      'donut-chart',
      'pie-chart',
      'gauge',
      'kpi',
    ]) {
      fixture.componentRef.setInput('preset', preset);
      fixture.componentRef.setInput('height', '12rem');
      fixture.detectChanges();
      expect(skeleton.dataset['preset']).toBe(preset);
      expect(skeleton.style.blockSize).toBe('12rem');
      expect(skeleton.getAttribute('aria-hidden')).toBe('true');
      expect(skeleton.querySelector('svg path[d]:not([d=""])')).not.toBeNull();
      expect(skeleton.querySelector('canvas, [tabindex]')).toBeNull();
    }
  });

  it('applies live row and column counts and allows the table heading to be hidden', () => {
    const fixture = TestBed.createComponent(AerisSkeleton);
    const skeleton = fixture.nativeElement as HTMLElement;
    fixture.componentRef.setInput('preset', 'table');
    fixture.componentRef.setInput('rows', '2');
    fixture.componentRef.setInput('columns', 3);
    fixture.detectChanges();
    expect(skeleton.querySelectorAll('.cells:not(.heading)')).toHaveLength(2);
    expect(skeleton.querySelectorAll('.heading i')).toHaveLength(3);
    fixture.componentRef.setInput('showHeader', false);
    fixture.componentRef.setInput('rows', 4);
    fixture.detectChanges();
    expect(skeleton.querySelector('.heading')).toBeNull();
    expect(skeleton.querySelectorAll('.cells i')).toHaveLength(12);
  });

  it('keeps calendar columns fixed and supports avatars and media aspect ratios', () => {
    const fixture = TestBed.createComponent(AerisSkeleton);
    const skeleton = fixture.nativeElement as HTMLElement;
    fixture.componentRef.setInput('preset', 'calendar');
    fixture.componentRef.setInput('columns', 2);
    fixture.detectChanges();
    expect(skeleton.querySelectorAll('.cells')).toHaveLength(6);
    expect(skeleton.querySelectorAll('.cells i')).toHaveLength(42);
    fixture.componentRef.setInput('preset', 'list');
    fixture.componentRef.setInput('showAvatar', true);
    fixture.detectChanges();
    expect(skeleton.querySelectorAll('.avatar')).toHaveLength(3);
    fixture.componentRef.setInput('preset', 'media-card');
    fixture.componentRef.setInput('mediaAspectRatio', '4 / 3');
    fixture.detectChanges();
    expect(skeleton.querySelectorAll('.media, .avatar')).toHaveLength(2);
    expect(skeleton.style.getPropertyValue('--_skeleton-media-ratio')).toBe('4 / 3');
  });
});
