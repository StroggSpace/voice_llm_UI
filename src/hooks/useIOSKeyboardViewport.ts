import { useEffect } from "react";
import { KEYBOARD_VIEWPORT_CONFIG } from "../config/viewport";

function isIOSRuntime(): boolean {
  if (typeof navigator === "undefined") return false;
  const userAgent = navigator.userAgent || "";
  if (/iPhone|iPad|iPod/i.test(userAgent)) return true;
  return navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1;
}

function isTextEntryElement(element: Element | null): element is HTMLElement {
  if (!element) return false;
  const tag = element.tagName.toLowerCase();
  if (tag === "textarea" || tag === "select") return true;
  if (tag === "input") {
    const type = (element as HTMLInputElement).type.toLowerCase();
    return ![
      "button",
      "checkbox",
      "color",
      "file",
      "hidden",
      "image",
      "radio",
      "range",
      "reset",
      "submit",
    ].includes(type);
  }
  if (element instanceof HTMLElement && element.isContentEditable) return true;
  return Boolean(
    element.closest?.('[contenteditable="true"], [contenteditable="plaintext-only"]'),
  );
}

function isTextEntryFocused(): boolean {
  return isTextEntryElement(document.activeElement);
}

function getScreenHeight(): number {
  const width = window.screen?.width ?? 0;
  const height = window.screen?.height ?? 0;
  if (!width || !height) return 0;
  const landscape = window.innerWidth > window.innerHeight;
  return Math.round(landscape ? Math.min(width, height) : Math.max(width, height));
}

function resetPageScroll(): void {
  try {
    window.scrollTo(0, 0);
    if (document.scrollingElement) {
      document.scrollingElement.scrollTop = 0;
      document.scrollingElement.scrollLeft = 0;
    }
    document.documentElement.scrollTop = 0;
    document.documentElement.scrollLeft = 0;
    document.body.scrollTop = 0;
    document.body.scrollLeft = 0;
  } catch {
    // iOS can reject scroll writes mid-gesture; the next event retries.
  }
}

/**
 * iOS keyboard viewport fix.
 *
 * Two iOS quirks are handled here:
 * 1. `interactive-widget=resizes-content` is ignored (WebKit #259770): the
 *    keyboard shrinks visualViewport (and sometimes innerHeight), so the root
 *    height follows visualViewport.height while a text field is focused.
 * 2. Safari runs a synchronous visibility check BEFORE focus and may pan/scroll
 *    the page to reveal the input. On `mousedown` (before focus) the shell is
 *    pre-lifted to the last known keyboard-open height, so Safari already sees
 *    the input above the upcoming keyboard and skips its scroll prediction.
 *    If there is no previous height yet, a conservative ~48% of screen height
 *    is used for the first focus; the real visualViewport height takes over as
 *    soon as the keyboard reports it.
 */
export function useIOSKeyboardViewport(): void {
  useEffect(() => {
    if (!isIOSRuntime()) return;
    const root = document.documentElement;
    const viewport = window.visualViewport;
    const timers = new Set<number>();
    let raf = 0;
    let lastVisibleHeight = 0;
    let preliftActive = false;
    let keyboardOpen = false;
    let preliftTimer: number | null = null;

    const clearPreliftTimer = () => {
      if (preliftTimer !== null) {
        window.clearTimeout(preliftTimer);
        preliftTimer = null;
      }
    };

    const clearSettleTimers = () => {
      for (const timer of timers) window.clearTimeout(timer);
      timers.clear();
    };

    const later = (callback: () => void, delay: number) => {
      const timer = window.setTimeout(() => {
        timers.delete(timer);
        callback();
      }, delay);
      timers.add(timer);
    };

    const applyOpenHeight = (height: number) => {
      root.style.setProperty("--app-height", `${height}px`);
      root.dataset.keyboardOpen = "true";
    };

    const clearOpenHeight = () => {
      root.style.removeProperty("--app-height");
      delete root.dataset.keyboardOpen;
    };

    const sync = () => {
      const height = viewport ? Math.round(viewport.height) : 0;
      const innerShrunk =
        window.innerHeight > 0 &&
        height < window.innerHeight - KEYBOARD_VIEWPORT_CONFIG.activeThresholdPx;
      const screenHeight = getScreenHeight();
      const screenThreshold = Math.max(
        KEYBOARD_VIEWPORT_CONFIG.screenKeyboardMinPx,
        Math.round(screenHeight * KEYBOARD_VIEWPORT_CONFIG.screenKeyboardRatio),
      );
      const screenShrunk =
        screenHeight > 0 && height < screenHeight - screenThreshold;
      const focused = isTextEntryFocused();
      // The screen signal is only trusted once a field is focused or the
      // keyboard was already open; otherwise iPad/desktop Safari chrome could
      // look like a keyboard at rest.
      const keyboardVisible =
        height > 0 && (innerShrunk || (screenShrunk && (focused || keyboardOpen)));
      keyboardOpen = keyboardVisible;

      if (keyboardVisible) {
        lastVisibleHeight = height;
        preliftActive = false;
        clearPreliftTimer();
        applyOpenHeight(height);
        resetPageScroll();
        return;
      }

      if (!focused) {
        // While the keyboard is still dismissing after blur, keep following
        // the visible height, then hand control back to the CSS fallback.
        preliftActive = false;
        clearPreliftTimer();
        if (keyboardVisible) {
          applyOpenHeight(height);
        } else {
          clearOpenHeight();
        }
        return;
      }

      // Focused, keyboard not visible yet: keep pre-lift until either the
      // keyboard reports its real height or the release timer fires.
      if (preliftActive) return;

      clearOpenHeight();
    };

    const scheduleSync = () => {
      if (raf) return;
      raf = window.requestAnimationFrame(() => {
        raf = 0;
        sync();
      });
    };

    const settle = () => {
      scheduleSync();
      for (const delay of KEYBOARD_VIEWPORT_CONFIG.settleDelaysMs) {
        later(scheduleSync, delay);
      }
    };

    const handleMouseDown = (event: MouseEvent) => {
      const target = event.target instanceof Element ? event.target : null;
      if (!isTextEntryElement(target)) return;
      if ((target as HTMLInputElement).disabled) return;
      if (root.dataset.keyboardOpen === "true") return;

      const screenHeight = getScreenHeight();
      const preliftHeight =
        lastVisibleHeight ||
        Math.round(screenHeight * KEYBOARD_VIEWPORT_CONFIG.preliftVisibleRatio);
      if (preliftHeight <= 0) return;

      // Safari's pre-focus visibility check runs after mousedown and before
      // focus. Shrink the shell now so it sees the input above the future
      // keyboard and doesn't scroll/pan the page.
      preliftActive = true;
      applyOpenHeight(preliftHeight);
      resetPageScroll();
      clearPreliftTimer();
      preliftTimer = window.setTimeout(() => {
        preliftTimer = null;
        if (!preliftActive) return;
        preliftActive = false;
        if (!isTextEntryFocused()) {
          clearOpenHeight();
          return;
        }
        // No virtual keyboard appeared (hardware keyboard/pointer): restore.
        if (root.dataset.keyboardOpen === "true") {
          // Let sync decide using the current visualViewport height; if the
          // keyboard did open, active detection above already took over.
          sync();
        }
      }, KEYBOARD_VIEWPORT_CONFIG.preliftReleaseMs);
    };

    const handleFocusIn = () => {
      resetPageScroll();
      settle();
    };
    const handleFocusOut = () => {
      clearPreliftTimer();
      preliftActive = false;
      resetPageScroll();
      settle();
    };
    const handlePageScroll = () => {
      if (root.dataset.keyboardOpen === "true") resetPageScroll();
    };
    const handleViewportScroll = () => {
      if (root.dataset.keyboardOpen === "true") resetPageScroll();
    };
    const handleViewportResize = () => scheduleSync();
    const handleWindowResize = () => settle();

    sync();
    document.addEventListener("mousedown", handleMouseDown, true);
    document.addEventListener("focusin", handleFocusIn, true);
    document.addEventListener("focusout", handleFocusOut, true);
    window.addEventListener("scroll", handlePageScroll, { passive: true });
    viewport?.addEventListener("resize", handleViewportResize);
    viewport?.addEventListener("scroll", handleViewportScroll);
    window.addEventListener("resize", handleWindowResize);
    window.addEventListener("orientationchange", handleWindowResize);
    window.addEventListener("pageshow", handleWindowResize);
    document.addEventListener("visibilitychange", handleWindowResize);

    return () => {
      if (raf) window.cancelAnimationFrame(raf);
      clearPreliftTimer();
      clearSettleTimers();
      document.removeEventListener("mousedown", handleMouseDown, true);
      document.removeEventListener("focusin", handleFocusIn, true);
      document.removeEventListener("focusout", handleFocusOut, true);
      window.removeEventListener("scroll", handlePageScroll);
      viewport?.removeEventListener("resize", handleViewportResize);
      viewport?.removeEventListener("scroll", handleViewportScroll);
      window.removeEventListener("resize", handleWindowResize);
      window.removeEventListener("orientationchange", handleWindowResize);
      window.removeEventListener("pageshow", handleWindowResize);
      document.removeEventListener("visibilitychange", handleWindowResize);
      root.style.removeProperty("--app-height");
      delete root.dataset.keyboardOpen;
    };
  }, []);
}
