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
  isVirtualKeyboardOpen: boolean;
  focusMobileInput: () => void;
  blurMobileInput: () => void;
  preventBlurProps: Pick<
    React.HTMLAttributes<HTMLElement>,
    'onPointerDown' | 'onMouseDown'
  >;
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

export interface UseVisualViewportHeightOptions {
  lockScroll?: boolean;
}

/**
 * Keeps `--app-height` synced to `window.visualViewport.height` so
 * Android/iOS soft keyboards compress the battle stage cleanly above the keyboard.
 * Scroll locking is strictly opt-in (`lockScroll: true`) for active combat only.
 */
export function useVisualViewportHeight(options?: UseVisualViewportHeightOptions): {
  viewportHeight: number;
  isTouchDevice: boolean;
  isVirtualKeyboardOpen: boolean;
} {
  const lockScroll = Boolean(options?.lockScroll);
  const [viewportHeight, setViewportHeight] = useState<number>(() =>
    typeof window !== 'undefined'
      ? Math.round(window.visualViewport?.height || window.innerHeight)
      : 800
  );
  const [isTouchDevice, setIsTouchDevice] = useState<boolean>(() => detectTouchCapable());
  const [isVirtualKeyboardOpen, setIsVirtualKeyboardOpen] = useState(false);
  const baselineHeightRef = useRef<number>(
    typeof window !== 'undefined' ? window.innerHeight : 800
  );

  useEffect(() => {
    if (typeof window === 'undefined') return;

    const lockWindowTop = () => {
      if (window.scrollY !== 0 || window.scrollX !== 0) {
        window.scrollTo(0, 0);
      }
      if (document.documentElement.scrollTop !== 0) {
        document.documentElement.scrollTop = 0;
      }
    };

    const update = () => {
      const touch = detectTouchCapable();
      const vv = window.visualViewport;
      const nextH = Math.round(vv?.height || window.innerHeight);
      const nextTop = Math.max(0, Math.round(vv?.offsetTop || 0));
      if (window.innerHeight > baselineHeightRef.current) {
        baselineHeightRef.current = window.innerHeight;
      }
      const refH = Math.max(baselineHeightRef.current, window.innerHeight);
      if (nextH > 120) {
        document.documentElement.style.setProperty('--app-height', `${nextH}px`);
        document.documentElement.style.setProperty('--vv-top', `${nextTop}px`);
        setViewportHeight(nextH);
      }
      setIsTouchDevice(touch);
      setIsVirtualKeyboardOpen(touch && refH - nextH > 140);
      if (lockScroll) {
        lockWindowTop();
      }
    };

    update();
    window.addEventListener('resize', update);
    if (lockScroll) {
      window.addEventListener('scroll', lockWindowTop, { passive: true });
    }
    const vv = window.visualViewport;
    if (vv) {
      vv.addEventListener('resize', update);
      if (lockScroll) {
        vv.addEventListener('scroll', update);
      }
    }

    return () => {
      window.removeEventListener('resize', update);
      if (lockScroll) {
        window.removeEventListener('scroll', lockWindowTop);
      }
      if (vv) {
        vv.removeEventListener('resize', update);
        if (lockScroll) {
          vv.removeEventListener('scroll', update);
        }
      }
      document.documentElement.style.removeProperty('--app-height');
      document.documentElement.style.removeProperty('--vv-top');
    };
  }, [lockScroll]);

  return { viewportHeight, isTouchDevice, isVirtualKeyboardOpen };
}

const SENTINEL = ' ';

/**
 * Reliable Android / iOS Virtual Keyboard Engine using the Sentinel Space Technique.
 * Handles IME keyCode 229 / composition sessions, swipe/predictive bursts, and Backspace cleanly.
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
  const [isViewportCompressed, setIsViewportCompressed] = useState(false);
  const baselineHeightRef = useRef<number>(
    typeof window !== 'undefined' ? window.innerHeight : 800
  );
  const isComposingRef = useRef(false);
  const prevValueRef = useRef(SENTINEL);

  const callbacksRef = useRef({ onChar, onBackspace, onEnter, onSpace });
  callbacksRef.current = { onChar, onBackspace, onEnter, onSpace };

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const syncViewportState = () => {
      const touch = detectTouchCapable();
      setIsTouchDevice(touch);
      const vvH = window.visualViewport?.height || window.innerHeight;
      if (window.innerHeight > baselineHeightRef.current) {
        baselineHeightRef.current = window.innerHeight;
      }
      const refH = Math.max(baselineHeightRef.current, window.innerHeight);
      setIsViewportCompressed(touch && refH - vvH > 140);
    };
    syncViewportState();
    window.addEventListener('resize', syncViewportState);
    const vv = window.visualViewport;
    if (vv) {
      vv.addEventListener('resize', syncViewportState);
    }
    return () => {
      window.removeEventListener('resize', syncViewportState);
      if (vv) {
        vv.removeEventListener('resize', syncViewportState);
      }
    };
  }, []);

  const resetSentinel = useCallback((el: HTMLInputElement | null) => {
    if (!el) return;
    if (el.value !== SENTINEL) {
      el.value = SENTINEL;
    }
    prevValueRef.current = SENTINEL;
    try {
      el.setSelectionRange(1, 1);
    } catch {
      // Some input types/states ignore setSelectionRange
    }
  }, []);

  const dispatchValueDiff = useCallback(
    (nextValue: string) => {
      const prevValue = prevValueRef.current;

      if (nextValue.length === 0) {
        const deletedCount = prevValue === SENTINEL ? 1 : Math.max(1, prevValue.replace(/^ /, '').length);
        for (let i = 0; i < deletedCount; i += 1) {
          callbacksRef.current.onBackspace?.();
        }
        prevValueRef.current = nextValue;
        return;
      }

      let commonLen = 0;
      const minLen = Math.min(prevValue.length, nextValue.length);
      while (commonLen < minLen && prevValue[commonLen] === nextValue[commonLen]) {
        commonLen += 1;
      }

      const deletedChars = prevValue.length - commonLen;
      for (let i = 0; i < deletedChars; i += 1) {
        callbacksRef.current.onBackspace?.();
      }

      const added = nextValue.slice(commonLen);
      for (let i = 0; i < added.length; i += 1) {
        const ch = added[i];
        if (/^[a-zA-Z]$/.test(ch)) {
          callbacksRef.current.onChar(ch.toUpperCase());
        }
      }

      prevValueRef.current = nextValue;
    },
    []
  );

  // Automatically dismiss mobile soft keyboard when typing is disabled (e.g. Pause / Shop)
  useEffect(() => {
    if (!enabled && inputRef.current && document.activeElement === inputRef.current) {
      isComposingRef.current = false;
      resetSentinel(inputRef.current);
      inputRef.current.blur();
      setIsMobileFocused(false);
    }
  }, [enabled, resetSentinel]);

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
    if (!isComposingRef.current) {
      resetSentinel(el);
    }
    try {
      el.focus({ preventScroll: true });
    } catch {
      el.focus();
    }
    if (!isComposingRef.current) {
      resetSentinel(el);
    }
    setIsMobileFocused(true);
  }, [enabled, resetSentinel]);

  const blurMobileInput = useCallback(() => {
    const el = inputRef.current;
    isComposingRef.current = false;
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
        isComposingRef.current = false;
        resetSentinel(el);
        return;
      }

      const nativeComposing =
        isComposingRef.current ||
        Boolean((e.nativeEvent as InputEvent | undefined)?.isComposing);

      if (newValue.length === 0) {
        dispatchValueDiff('');
        isComposingRef.current = false;
        resetSentinel(el);
        return;
      }

      dispatchValueDiff(newValue);

      // Never overwrite el.value mid-composition (prevents Android Gboard K -> KA duplication)
      if (!nativeComposing) {
        resetSentinel(el);
      }
    },
    [dispatchValueDiff, enabled, resetSentinel]
  );

  const handleCompositionStart = useCallback(() => {
    isComposingRef.current = true;
  }, []);

  const handleCompositionEnd = useCallback(
    (e: React.CompositionEvent<HTMLInputElement>) => {
      isComposingRef.current = false;
      const el = e.currentTarget;
      if (!enabled) {
        resetSentinel(el);
        return;
      }
      if (el.value !== prevValueRef.current) {
        dispatchValueDiff(el.value);
      }
      resetSentinel(el);
    },
    [dispatchValueDiff, enabled, resetSentinel]
  );

  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent<HTMLInputElement>) => {
      if (!enabled) return;
      const nativeKeyCode = (e.nativeEvent as KeyboardEvent | undefined)?.keyCode;
      if (
        isComposingRef.current ||
        e.key === 'Unidentified' ||
        e.keyCode === 229 ||
        nativeKeyCode === 229
      ) {
        return;
      }
      if (e.key === 'Enter') {
        e.preventDefault();
        callbacksRef.current.onEnter?.();
      } else if (e.key === ' ' && callbacksRef.current.onSpace) {
        e.preventDefault();
        callbacksRef.current.onSpace();
      }
    },
    [enabled]
  );

  const hiddenStyle: React.CSSProperties = {
    position: 'fixed',
    top: '16px',
    left: '50%',
    width: '2px',
    height: '2px',
    opacity: 0.001,
    fontSize: '16px',
    pointerEvents: 'none',
    border: 0,
    padding: 0,
    margin: 0,
    background: 'transparent',
    color: 'transparent',
    caretColor: 'transparent',
    zIndex: 1,
  };

  const handlePreventBlur = useCallback(
    (e: React.SyntheticEvent<HTMLElement>) => {
      if (!isTouchDevice) return;
      e.preventDefault();
    },
    [isTouchDevice]
  );

  return {
    inputRef,
    isMobileFocused,
    isTouchDevice,
    isVirtualKeyboardOpen: isTouchDevice && isViewportCompressed,
    focusMobileInput,
    blurMobileInput,
    preventBlurProps: {
      onPointerDown: handlePreventBlur,
      onMouseDown: handlePreventBlur,
    },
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
      onCompositionStart: handleCompositionStart,
      onCompositionEnd: handleCompositionEnd,
      onKeyDown: handleKeyDown,
      onFocus: () => {
        if (!isComposingRef.current) {
          resetSentinel(inputRef.current);
        }
        setIsMobileFocused(true);
      },
      onBlur: () => {
        isComposingRef.current = false;
        setIsMobileFocused(false);
      },
    },
  };
}
