export const VIEWPORT_CONFIG = {
  maxTrustedScale: 1.05,
  heightEpsilonPx: 2,
  keyboardOpenPx: 80,
} as const;

/** Proprietary iOS/Safari gesture events, which pinch-zoom fires around the gesture. */
export const ZOOM_LOCK_EVENTS = [
  "gesturestart",
  "gesturechange",
  "gestureend",
] as const;

export const MULTI_TOUCH_PREVENT_MIN = 2;
