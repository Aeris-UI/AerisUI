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

/** Keep the filter and a usable option row together in a height-limited popup. */
export function aerisInternalFitOptionPanel(
  panel: HTMLElement,
  previousHeight: number,
  availableHeight: number,
): void {
  const overflow = panel.scrollHeight - panel.clientHeight;
  if (overflow > 0) {
    // Include the panel borders and round outwards for fractional zoom levels.
    const required = Math.ceil(panel.getBoundingClientRect().height + overflow);
    panel.style.maxHeight = Math.min(Math.floor(availableHeight), required) + 'px';
  }

  // The virtual keyboard can shrink the list after focus has already moved.
  if (panel.getBoundingClientRect().height >= previousHeight) return;
  const document = panel.ownerDocument;
  const id = document.activeElement?.getAttribute('aria-activedescendant');
  const active = id && document.getElementById(id);
  if (!active || !panel.contains(active)) return;
  const list = active.closest<HTMLElement>('[role="listbox"], [role="tree"]');
  if (list) aerisInternalRevealOption(list, active);
}
