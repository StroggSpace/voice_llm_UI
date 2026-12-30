import { useEffect } from "react";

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
 * выставляет CSS-переменные --app-height/--app-offset-top/--keyboard-inset
 * и класс pwa-standalone. Помогает держать композер над клавиатурой.
 */
export function useMobileViewport(): void {
  useEffect(() => {
    const root = document.documentElement;
    const viewport = window.visualViewport;
    let raf = 0;
    let lastHeight = 0;
    let lastOffset = 0;
    let lastKeyboard = 0;

    const apply = () => {
      raf = 0;
      const height = Math.round(viewport?.height ?? window.innerHeight);
      const offsetTop = Math.max(0, Math.round(viewport?.offsetTop ?? 0));
      const scale = viewport?.scale ?? 1;
      if (viewport && scale > 1.05) {
        return;
      }
      const layoutHeight = Math.round(window.innerHeight);
      const keyboard = Math.max(0, layoutHeight - height - offsetTop);
      if (height !== lastHeight) {
        root.style.setProperty("--app-height", `${height}px`);
        lastHeight = height;
      }
      if (offsetTop !== lastOffset) {
        root.style.setProperty("--app-offset-top", `${offsetTop}px`);
        lastOffset = offsetTop;
      }
      if (keyboard !== lastKeyboard) {
        root.style.setProperty("--keyboard-inset", `${keyboard}px`);
        lastKeyboard = keyboard;
      }
      if (keyboard > 80) {
        root.dataset.keyboardOpen = "true";
      } else {
        delete root.dataset.keyboardOpen;
      }
      root.classList.toggle("pwa-standalone", prefersStandalone());
    };

    const schedule = () => {
      if (!raf) raf = window.requestAnimationFrame(apply);
    };

    const handleFocusIn = (event: FocusEvent) => {
      const target = event.target as HTMLElement | null;
      if (!target) return;
      if (!target.matches("input, textarea, select, [contenteditable='true']")) return;
      window.setTimeout(() => {
        target.scrollIntoView({ block: "nearest", inline: "nearest" });
        schedule();
      }, 320);
    };

    const displayModeQuery = window.matchMedia("(display-mode: standalone)");

    apply();
    viewport?.addEventListener("resize", schedule);
    viewport?.addEventListener("scroll", schedule);
    window.addEventListener("resize", schedule);
    window.addEventListener("orientationchange", schedule);
    document.addEventListener("focusin", handleFocusIn);
    displayModeQuery.addEventListener?.("change", schedule);

    return () => {
      if (raf) window.cancelAnimationFrame(raf);
      viewport?.removeEventListener("resize", schedule);
      viewport?.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      window.removeEventListener("orientationchange", schedule);
      document.removeEventListener("focusin", handleFocusIn);
      displayModeQuery.removeEventListener?.("change", schedule);
    };
  }, []);
}
