import { useEffect } from "react";
import { KEYBOARD_VIEWPORT_CONFIG } from "../config/viewport";

function isIOSRuntime(): boolean {
  if (typeof navigator === "undefined") return false;
  const userAgent = navigator.userAgent || "";
  if (/iPhone|iPad|iPod/i.test(userAgent)) return true;
  return navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1;
}

function isTextEntryFocused(): boolean {
  const active = document.activeElement;
  if (!active) return false;
  const tag = active.tagName.toLowerCase();
  if (tag === "textarea" || tag === "select") return true;
  if (tag === "input") {
    const type = (active as HTMLInputElement).type.toLowerCase();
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
  if (active instanceof HTMLElement && active.isContentEditable) return true;
  return Boolean(
    active.closest?.('[contenteditable="true"], [contenteditable="plaintext-only"]'),
  );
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
    // iOS can reject scroll writes mid-gesture; the next tick retries.
  }
}

/**
 * iOS keyboard viewport fix (standalone PWA + Safari tab).
 *
 * iOS keyboard shrinks the visual viewport instead of the layout viewport and
 * pans the page to reveal the focused input; without this the whole app window
 * jumps and leaves blank bands. While a text field is focused and the visual
 * viewport is materially shorter than innerHeight, the root height follows
 * visualViewport.height and the page scroll is pinned to 0. When the keyboard
 * closes the CSS fallback (100vh in standalone, 100% in browser) takes over
 * again. Inner chat scroll is not touched.
 */
export function useIOSKeyboardViewport(): void {
  useEffect(() => {
    if (!isIOSRuntime()) return;
    const root = document.documentElement;
    const viewport = window.visualViewport;
    const timers = new Set<number>();
    let raf = 0;

    const clearTimers = () => {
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
      const keyboardActive =
        isTextEntryFocused() && height > 0 && (innerShrunk || screenShrunk);

      if (keyboardActive) {
        root.style.setProperty("--app-height", `${height}px`);
        root.dataset.keyboardOpen = "true";
        resetPageScroll();
      } else {
        root.style.removeProperty("--app-height");
        delete root.dataset.keyboardOpen;
      }
    };

    const scheduleSync = () => {
      if (raf) return;
      raf = window.requestAnimationFrame(() => {
        raf = 0;
        sync();
      });
    };

    const resetScrollSequence = () => {
      for (const delay of KEYBOARD_VIEWPORT_CONFIG.scrollResetDelaysMs) {
        if (delay === 0) resetPageScroll();
        else later(resetPageScroll, delay);
      }
    };

    const settle = (withScrollReset: boolean) => {
      scheduleSync();
      if (withScrollReset) resetScrollSequence();
      for (const delay of KEYBOARD_VIEWPORT_CONFIG.settleDelaysMs) {
        later(() => {
          sync();
          if (withScrollReset) resetPageScroll();
        }, delay);
      }
    };

    const handleFocusIn = () => settle(true);
    const handleFocusOut = () => settle(true);
    const handleViewportScroll = () => {
      if (root.dataset.keyboardOpen === "true") resetPageScroll();
    };
    const handleViewportResize = () => scheduleSync();
    const handleWindowResize = () => settle(false);

    sync();
    document.addEventListener("focusin", handleFocusIn, true);
    document.addEventListener("focusout", handleFocusOut, true);
    viewport?.addEventListener("resize", handleViewportResize);
    viewport?.addEventListener("scroll", handleViewportScroll);
    window.addEventListener("resize", handleWindowResize);
    window.addEventListener("orientationchange", handleWindowResize);
    window.addEventListener("pageshow", handleWindowResize);
    document.addEventListener("visibilitychange", handleWindowResize);

    return () => {
      if (raf) window.cancelAnimationFrame(raf);
      clearTimers();
      document.removeEventListener("focusin", handleFocusIn, true);
      document.removeEventListener("focusout", handleFocusOut, true);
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
