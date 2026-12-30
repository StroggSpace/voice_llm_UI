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
 * text field is focused. Thresholds exclude the cold-start standalone gap,
 * small hardware-keyboard bars, and the top safe-area inset.
 */
export const KEYBOARD_VIEWPORT_CONFIG = {
  activeThresholdPx: 80,
  screenKeyboardMinPx: 140,
  screenKeyboardRatio: 0.15,
  /** First-focus pre-lift height as a share of screen height; last real height is reused afterwards. */
  preliftVisibleRatio: 0.48,
  preliftReleaseMs: 1000,
  settleDelaysMs: [50, 100, 200, 400, 800, 1200],
} as const;
