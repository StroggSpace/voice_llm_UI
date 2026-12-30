/** Общие ASCII-константы для ORB (WebGL-атлас) и AsciiReveal. */
export const ASCII_GLYPHS = " .:-=+*#%@";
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
  minCell: 9,
  maxCell: 15,
  cellDivisor: 21,
  fallbackDark: [0.54, 0.58, 0.62] as [number, number, number],
  fallbackHot: [0.13, 0.83, 0.93] as [number, number, number],
  fallbackError: [0.97, 0.44, 0.44] as [number, number, number],
  fallbackLabel: "[ASCII ORB]",
  fallbackAriaPrefix: "ASCII-орб",
  glContext: { alpha: true, antialias: true, premultipliedAlpha: false, powerPreference: "high-performance" },
} as const;
