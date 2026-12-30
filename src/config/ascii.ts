/** Общие ASCII-константы для ORB (WebGL-атлас) и AsciiReveal. */
export const ASCII_GLYPHS = " .:-=+*#%@";
/** Расширенная палитра органического орба: первые 10 — базовая шкала яркости. */
export const ORB_GLYPHS = " .:-=+*#%@·•,;'~xX&$oO0";
export const ASCII_WHITESPACE = " \n\t\r";

export const ASCII_REVEAL_CONFIG = {
  minDurationMs: 420,
  maxDurationMs: 1100,
  baseDurationMs: 280,
  perCharMs: 6,
  frameMs: 55,
  easePower: 2.4,
  startThreshold: 0.06,
  thresholdRange: 0.78,
  noiseStep: 7,
  noiseStride: 13,
  noiseSquareMod: 5,
  noiseInitialSquareMod: 7,
} as const;

export const ASCII_ORB_CONFIG = {
  atlasCell: 64,
  atlasFont: '700 42px "Geist Mono Variable", "Geist Mono", "SF Mono", ui-monospace, monospace',
  atlasBaselineOffset: 3,
  maxDpr: 2,
  minCell: 5,
  maxCell: 9,
  cellDivisor: 52,
  fallbackLabel: "[ASCII ORB]",
  fallbackAriaPrefix: "ASCII-орб",
  glContext: { alpha: true, antialias: true, premultipliedAlpha: false, powerPreference: "high-performance" },
} as const;
