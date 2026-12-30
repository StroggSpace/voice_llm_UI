/** Proprietary iOS/Safari gesture events, which pinch-zoom fires around the gesture. */
export const ZOOM_LOCK_EVENTS = [
  "gesturestart",
  "gesturechange",
  "gestureend",
] as const;

export const MULTI_TOUCH_PREVENT_MIN = 2;

/**
 * iOS ignores `interactive-widget=resizes-content` (WebKit #259770), so the
 * keyboard is handled by syncing the root height to visualViewport while a
 * text field is focused. Threshold excludes the cold-start standalone gap and
 * small hardware-keyboard bars.
 */
export const KEYBOARD_VIEWPORT_CONFIG = {
  activeThresholdPx: 80,
  screenKeyboardMinPx: 120,
  screenKeyboardRatio: 0.16,
  settleDelaysMs: [16, 50, 100, 200, 420, 800, 1200],
  scrollResetDelaysMs: [0, 16, 50, 100, 200],
} as const;
