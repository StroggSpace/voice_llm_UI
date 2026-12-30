/** Proprietary iOS/Safari gesture events, which pinch-zoom fires around the gesture. */
export const ZOOM_LOCK_EVENTS = [
  "gesturestart",
  "gesturechange",
  "gestureend",
] as const;

export const MULTI_TOUCH_PREVENT_MIN = 2;
