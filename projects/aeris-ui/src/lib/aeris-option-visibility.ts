/** Reveal an active descendant without scrolling the field's ancestors. */
export function aerisInternalRevealOption(list: HTMLElement, option: Element): void {
  const top = list.getBoundingClientRect().top + list.clientTop;
  const bottom = top + list.clientHeight;
  const bounds = option.getBoundingClientRect();
  if (bounds.top < top) list.scrollTop += bounds.top - top;
  else if (bounds.bottom > bottom) {
    list.scrollTop += Math.min(bounds.bottom - bottom, bounds.top - top);
  }
}

export function aerisInternalOptionPointerMoved() {
  let x = Number.NaN;
  let y = Number.NaN;
  return (event: PointerEvent): boolean => {
    // Some browsers retarget pointermove when scrolling under a stationary pointer.
    if (event.pointerType === 'touch' || (event.clientX === x && event.clientY === y)) return false;
    x = event.clientX;
    y = event.clientY;
    return true;
  };
}
