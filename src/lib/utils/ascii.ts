import { ASCII_GLYPHS, ASCII_REVEAL_CONFIG, ASCII_WHITESPACE } from "../../config/ascii";

/** Детерминированный ASCII-шум той же длины, что и исходный текст. */
export function makeAsciiNoise(text: string): string {
  const chars = Array.from(text);
  let out = "";
  for (let index = 0; index < chars.length; index += 1) {
    const char = chars[index];
    if (ASCII_WHITESPACE.includes(char)) {
      out += char;
    } else {
      const glyphIndex =
        (index * ASCII_REVEAL_CONFIG.noiseStride +
          ((index * index) % ASCII_REVEAL_CONFIG.noiseInitialSquareMod)) %
        ASCII_GLYPHS.length;
      out += ASCII_GLYPHS[glyphIndex];
    }
  }
  return out;
}

/** Один кадр декодирования текста из ASCII-шума при заданном прогрессе. */
export function buildAsciiRevealFrame(text: string, progress: number, timeMs: number): string {
  const chars = Array.from(text);
  const eased = 1 - Math.pow(1 - progress, ASCII_REVEAL_CONFIG.easePower);
  const frameIndex = Math.floor(timeMs / ASCII_REVEAL_CONFIG.frameMs);
  let out = "";
  for (let index = 0; index < chars.length; index += 1) {
    const char = chars[index];
    if (ASCII_WHITESPACE.includes(char)) {
      out += char;
      continue;
    }
    const threshold =
      ASCII_REVEAL_CONFIG.startThreshold +
      ASCII_REVEAL_CONFIG.thresholdRange * (index / Math.max(1, chars.length));
    if (eased >= threshold) {
      out += char;
    } else {
      const glyphIndex =
        (frameIndex * ASCII_REVEAL_CONFIG.noiseStep +
          index * ASCII_REVEAL_CONFIG.noiseStride +
          ((index * index) % ASCII_REVEAL_CONFIG.noiseSquareMod)) %
        ASCII_GLYPHS.length;
      out += ASCII_GLYPHS[glyphIndex];
    }
  }
  return out;
}

/** Длительность анимации декодирования пропорциональна длине текста. */
export function getAsciiRevealDuration(text: string): number {
  const length = Array.from(text).length;
  return Math.min(
    ASCII_REVEAL_CONFIG.maxDurationMs,
    Math.max(
      ASCII_REVEAL_CONFIG.minDurationMs,
      ASCII_REVEAL_CONFIG.baseDurationMs + length * ASCII_REVEAL_CONFIG.perCharMs,
    ),
  );
}
