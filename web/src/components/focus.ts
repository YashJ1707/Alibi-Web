// Keeps the keyboard somewhere sensible. Nothing should ever leave it on the page body.
import { useLayoutEffect, useRef } from 'react';
import type { KeyboardEvent, RefObject } from 'react';

const HOMES = ['.board-main', '.interlude', '.talk-screen [data-home]', '.search-view', '.stage', '[data-home]'];
// A button that has just been disabled still counts as focused for a moment, and is as good as lost.
const lost = () => !document.activeElement || document.activeElement === document.body || document.activeElement.matches(':disabled');

/** The first of these there is takes the focus, if nothing has it. */
export function focusIfLost(root: ParentNode | null, ...selectors: string[]): void {
  if (!root || !lost()) return;
  for (const selector of selectors) {
    root.querySelector<HTMLElement>(selector)?.focus({ preventScroll: true });
    if (!lost()) return;
  }
}

export function focusHome(): void {
  if (!lost()) return;
  for (const selector of HOMES) {
    const home = document.querySelector<HTMLElement>(selector);
    if (home) {
      home.focus({ preventScroll: true });
      return;
    }
  }
}

/** Which of `count` things Tab goes to from `index` (-1: none of them), staying inside. */
export const nextInside = (count: number, index: number, back: boolean) =>
  index < 0 ? (back ? count - 1 : 0) : (index + (back ? -1 : 1) + count) % count;

/** An overlay takes the focus, keeps Tab inside, closes with Escape and gives the focus back. */
export function useModal(ref: RefObject<HTMLElement | null>, onClose: () => void) {
  const opener = useRef<Element | null>(null);
  useLayoutEffect(() => {
    opener.current = document.activeElement;
    const overlay = ref.current;
    overlay?.querySelector<HTMLElement>('[data-autofocus]')?.focus({ preventScroll: true });
    return () => {
      // While a modal dialog is open the page behind it cannot take the focus.
      if (overlay instanceof HTMLDialogElement) overlay.close();
      const from = opener.current as HTMLElement | SVGElement | null;
      if (from && from !== document.body && from.isConnected) from.focus({ preventScroll: true });
    };
  }, [ref]);

  return (e: KeyboardEvent) => {
    if (e.key === 'Escape') {
      e.preventDefault();
      e.stopPropagation();
      onClose();
      return;
    }
    if (e.key !== 'Tab' || !ref.current) return;
    // An overlay under this one would move the focus a second time.
    e.stopPropagation();
    const items = [...ref.current.querySelectorAll<HTMLElement>('button, input, select, textarea, a[href], [tabindex="0"]')]
      .filter((x) => !x.matches(':disabled'));
    if (!items.length) return;
    e.preventDefault();
    items[nextInside(items.length, items.indexOf(document.activeElement as HTMLElement), e.shiftKey)]!.focus();
  };
}
