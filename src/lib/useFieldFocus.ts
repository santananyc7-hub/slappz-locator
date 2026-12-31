'use client';

import { useEffect, useState } from 'react';

const FIELDS =
  'input:not([type=checkbox]):not([type=radio]):not([type=button]):not([type=submit]):not([type=file]), textarea, select';

/**
 * True while the visitor is typing in a field.
 *
 * The pinned phone bars (FindBar, StickyCta) read this and get out of the way. A bar fixed
 * to the bottom of the screen does not stay there once a keyboard is up: Android shrinks
 * the viewport, so the bar rides up on top of the keyboard and lands across the form being
 * filled in; iOS leaves the bar where the page thinks the bottom is, which after any zoom is
 * somewhere in the middle of the screen. Either way it is a button floating over the thing
 * the customer is trying to do.
 */
export function useFieldFocus(): boolean {
  const [typing, setTyping] = useState(false);

  useEffect(() => {
    const onIn = (e: FocusEvent) => {
      const t = e.target;
      if (t instanceof HTMLElement && (t.matches(FIELDS) || t.isContentEditable)) setTyping(true);
    };
    const onOut = () => setTyping(false);

    document.addEventListener('focusin', onIn);
    document.addEventListener('focusout', onOut);
    return () => {
      document.removeEventListener('focusin', onIn);
      document.removeEventListener('focusout', onOut);
    };
  }, []);

  return typing;
}
