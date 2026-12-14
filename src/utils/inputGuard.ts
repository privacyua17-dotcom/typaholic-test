const modalStack: string[] = [];

export function pushModal(id: string): void {
  const idx = modalStack.indexOf(id);
  if (idx !== -1) {
    modalStack.splice(idx, 1);
  }
  modalStack.push(id);
}

export function popModal(id: string): void {
  const idx = modalStack.lastIndexOf(id);
  if (idx !== -1) {
    modalStack.splice(idx, 1);
  }
}

export function isTopModal(id: string): boolean {
  return modalStack.length > 0 && modalStack[modalStack.length - 1] === id;
}

export function anyModalOpen(): boolean {
  return modalStack.length > 0;
}

export function isTextInputElement(el: Element | null): boolean {
  if (!el) return false;
  const tag = el.tagName?.toLowerCase();
  if (tag === 'input') {
    const inputType = (el as HTMLInputElement).type?.toLowerCase();
    // Range sliders shouldn't block global hotkeys unless typing text, keep standard text inputs guarded
    return inputType !== 'range' && inputType !== 'checkbox' && inputType !== 'radio';
  }
  if (tag === 'textarea' || tag === 'select') return true;
  return (el as HTMLElement).isContentEditable === true;
}
