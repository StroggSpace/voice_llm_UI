import { useEffect } from "react";
import { VIEWPORT_CONFIG } from "../config/viewport";

interface StandaloneNavigator extends Navigator {
  standalone?: boolean;
}

function prefersStandalone(): boolean {
  if (typeof window === "undefined") return false;
  const media = window.matchMedia("(display-mode: standalone)").matches;
  return media || (navigator as StandaloneNavigator).standalone === true;
}

/**
 * Синхронизирует высоту приложения с visualViewport (клавиатура iOS),
 * выставляет CSS-переменные --app-height/--keyboard-inset и класс pwa-standalone.
 * Не двигает shell по offsetTop и не вызывает scrollIntoView — без рывков.
 */
export function useMobileViewport(): void {
  useEffect(() => {
    const root = document.documentElement;
    const viewport = window.visualViewport;
    let raf = 0;
    let lastHeight = 0;
    let lastKeyboard = -1;

    const apply = () => {
      raf = 0;
      const height = Math.round(viewport?.height ?? window.innerHeight);
      const scale = viewport?.scale ?? 1;
      if (viewport && scale > VIEWPORT_CONFIG.maxTrustedScale) {
        return;
      }
      const layoutHeight = Math.round(window.innerHeight);
      const keyboard = Math.max(0, layoutHeight - height);
      if (
        lastHeight === 0 ||
        Math.abs(height - lastHeight) >= VIEWPORT_CONFIG.heightEpsilonPx
      ) {
        root.style.setProperty("--app-height", `${height}px`);
        lastHeight = height;
      }
      if (keyboard !== lastKeyboard) {
        root.style.setProperty("--keyboard-inset", `${keyboard}px`);
        lastKeyboard = keyboard;
      }
      if (keyboard > VIEWPORT_CONFIG.keyboardOpenPx) {
        root.dataset.keyboardOpen = "true";
      } else {
        delete root.dataset.keyboardOpen;
      }
      root.classList.toggle("pwa-standalone", prefersStandalone());
    };

    const schedule = () => {
      if (!raf) raf = window.requestAnimationFrame(apply);
    };

    const displayModeQuery = window.matchMedia("(display-mode: standalone)");

    apply();
    viewport?.addEventListener("resize", schedule);
    window.addEventListener("resize", schedule);
    window.addEventListener("orientationchange", schedule);
    displayModeQuery.addEventListener?.("change", schedule);

    return () => {
      if (raf) window.cancelAnimationFrame(raf);
      viewport?.removeEventListener("resize", schedule);
      window.removeEventListener("resize", schedule);
      window.removeEventListener("orientationchange", schedule);
      displayModeQuery.removeEventListener?.("change", schedule);
    };
  }, []);
}
