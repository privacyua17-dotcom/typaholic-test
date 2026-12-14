import React, { useCallback, useEffect, useRef, useState } from 'react';
import { soundEngine } from '../engine/audio';

export interface UseMobileTypingInputOptions {
  enabled: boolean;
  onChar: (ch: string) => void;
  onBackspace?: () => void;
  onEnter?: () => void;
  onSpace?: () => void;
}

export interface UseMobileTypingInputResult {
  inputRef: React.RefObject<HTMLInputElement | null>;
  isMobileFocused: boolean;
  isTouchDevice: boolean;
  focusMobileInput: () => void;
  blurMobileInput: () => void;
  inputProps: React.InputHTMLAttributes<HTMLInputElement> & {
    ref: React.RefObject<HTMLInputElement | null>;
  };
}

function detectTouchCapable(): boolean {
  if (typeof window === 'undefined') return false;
  const coarse =
    typeof window.matchMedia === 'function' &&
    window.matchMedia('(pointer: coarse)').matches;
  return (
    coarse ||
    'ontouchstart' in window ||
    (typeof navigator !== 'undefined' && navigator.maxTouchPoints > 0) ||
    window.innerWidth < 768
  );
}

/**
 * Keeps `--app-height` synced to `window.visualViewport.height` so
 * Android/iOS soft keyboards compress the battle stage cleanly above the keyboard.
 */
export function useVisualViewportHeight(): {
  viewportHeight: number;
  isTouchDevice: boolean;
} {
  const [viewportHeight, setViewportHeight] = useState<number>(() =>
    typeof window !== 'undefined'
      ? Math.round(window.visualViewport?.height || window.innerHeight)
      : 800
  );
  const [isTouchDevice, setIsTouchDevice] = useState<boolean>(() => detectTouchCapable());

  useEffect(() => {
    if (typeof window === 'undefined') return;

    const update = () => {
      const vv = window.visualViewport;
      const nextH = Math.round(vv?.height || window.innerHeight);
      if (nextH > 120) {
        document.documentElement.style.setProperty('--app-height', `${nextH}px`);
        setViewportHeight(nextH);
      }
      setIsTouchDevice(detectTouchCapable());
    };

    update();
    window.addEventListener('resize', update);
    const vv = window.visualViewport;
    if (vv) {
      vv.addEventListener('resize', update);
      vv.addEventListener('scroll', update);
    }

    return () => {
      window.removeEventListener('resize', update);
      if (vv) {
        vv.removeEventListener('resize', update);
        vv.removeEventListener('scroll', update);
      }
      document.documentElement.style.removeProperty('--app-height');
    };
  }, []);

  return { viewportHeight, isTouchDevice };
}

const SENTINEL = ' ';

/**
 * Reliable Android / iOS Virtual Keyboard Engine using the Sentinel Space Technique.
 * Handles IME keyCode 229 / Unidentified events, swipe/predictive bursts, and Backspace cleanly.
 */
export function useMobileTypingInput({
  enabled,
  onChar,
  onBackspace,
  onEnter,
  onSpace,
}: UseMobileTypingInputOptions): UseMobileTypingInputResult {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [isMobileFocused, setIsMobileFocused] = useState(false);
  const [isTouchDevice, setIsTouchDevice] = useState<boolean>(() => detectTouchCapable());

  const callbacksRef = useRef({ onChar, onBackspace, onEnter, onSpace });
  callbacksRef.current = { onChar, onBackspace, onEnter, onSpace };

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const onResize = () => setIsTouchDevice(detectTouchCapable());
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);

  const resetSentinel = useCallback((el: HTMLInputElement | null) => {
    if (!el) return;
    if (el.value !== SENTINEL) {
      el.value = SENTINEL;
    }
    try {
      el.setSelectionRange(1, 1);
    } catch {
      // Some input types/states ignore setSelectionRange
    }
  }, []);

  // Automatically dismiss mobile soft keyboard when typing is disabled (e.g. Pause / Shop)
  useEffect(() => {
    if (!enabled && inputRef.current && document.activeElement === inputRef.current) {
      inputRef.current.blur();
      setIsMobileFocused(false);
    }
  }, [enabled]);

  const focusMobileInput = useCallback(() => {
    if (!enabled) return;
    if (typeof document !== 'undefined') {
      if (document.querySelector('[aria-modal="true"]')) return;
      const active = document.activeElement;
      if (
        active &&
        active !== inputRef.current &&
        (active.tagName === 'INPUT' ||
          active.tagName === 'TEXTAREA' ||
          active.tagName === 'SELECT')
      ) {
        return;
      }
    }
    soundEngine.unlock();
    const el = inputRef.current;
    if (!el) return;
    resetSentinel(el);
    try {
      el.focus({ preventScroll: true });
    } catch {
      el.focus();
    }
    resetSentinel(el);
    setIsMobileFocused(true);
  }, [enabled, resetSentinel]);

  const blurMobileInput = useCallback(() => {
    const el = inputRef.current;
    if (el && document.activeElement === el) {
      el.blur();
    }
    setIsMobileFocused(false);
  }, []);

  const handleChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const el = e.currentTarget;
      const newValue = el.value;

      if (!enabled) {
        resetSentinel(el);
        return;
      }

      if (newValue.length === 0) {
        resetSentinel(el);
        callbacksRef.current.onBackspace?.();
        return;
      }

      // Extract newly inserted text relative to the leading/trailing sentinel space
      let inserted = newValue;
      if (newValue.startsWith(SENTINEL)) {
        inserted = newValue.slice(1);
      } else if (newValue.endsWith(SENTINEL) && newValue.length > 1) {
        inserted = newValue.slice(0, -1);
      }

      resetSentinel(el);

      if (!inserted) return;

      // Ignore spaces emitted during mobile virtual keyboard swipe/predictive bursts;
      // mobile Flush is triggered via the explicit [Acak] touch dock button.
      if (inserted.trim().length === 0) {
        return;
      }

      // Single char or swipe/predictive word commit: forward A-Z letters cleanly
      for (let i = 0; i < inserted.length; i += 1) {
        const ch = inserted[i];
        if (/^[a-zA-Z]$/.test(ch)) {
          callbacksRef.current.onChar(ch.toUpperCase());
        }
      }
    },
    [enabled, resetSentinel]
  );

  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent<HTMLInputElement>) => {
      if (!enabled) return;
      const nativeKeyCode = (e.nativeEvent as KeyboardEvent | undefined)?.keyCode;
      if (e.key === 'Unidentified' || e.keyCode === 229 || nativeKeyCode === 229) {
        return;
      }
      if (e.key === 'Enter') {
        e.preventDefault();
        callbacksRef.current.onEnter?.();
      }
    },
    [enabled]
  );

  const hiddenStyle: React.CSSProperties = {
    position: 'fixed',
    top: 0,
    left: 0,
    width: '1px',
    height: '1px',
    opacity: 0,
    fontSize: '16px',
    pointerEvents: 'none',
    border: 0,
    padding: 0,
    margin: 0,
    background: 'transparent',
    color: 'transparent',
    caretColor: 'transparent',
    zIndex: -1,
  };

  return {
    inputRef,
    isMobileFocused,
    isTouchDevice,
    focusMobileInput,
    blurMobileInput,
    inputProps: {
      ref: inputRef,
      type: 'text',
      defaultValue: SENTINEL,
      autoComplete: 'off',
      autoCorrect: 'off',
      autoCapitalize: 'none',
      spellCheck: false,
      inputMode: 'text',
      enterKeyHint: 'send',
      'aria-label': 'Virtual Keyboard Typing Input',
      tabIndex: -1,
      style: hiddenStyle,
      onChange: handleChange,
      onKeyDown: handleKeyDown,
      onFocus: () => {
        resetSentinel(inputRef.current);
        setIsMobileFocused(true);
      },
      onBlur: () => setIsMobileFocused(false),
    },
  };
}
