import { useEffect, useState } from "react";
import { useReducedMotion } from "motion/react";

const NOISE_CHARS = " .:-=+*#%@";

function makeNoise(text: string): string {
  const chars = Array.from(text);
  let out = "";
  for (let i = 0; i < chars.length; i += 1) {
    const ch = chars[i];
    if (ch === " " || ch === "\n" || ch === "\t" || ch === "\r") {
      out += ch;
    } else {
      out += NOISE_CHARS[(i * 13 + (i * i) % 7) % NOISE_CHARS.length];
    }
  }
  return out;
}

interface AsciiRevealProps {
  text: string;
  animate?: boolean;
  className?: string;
}

/** ASCII-декодирование текста: шумовые глифы собираются в буквы. */
export function AsciiReveal({ text, animate = false, className }: AsciiRevealProps) {
  const reducedMotion = useReducedMotion();
  const shouldAnimate = animate && !reducedMotion;
  const [display, setDisplay] = useState(() => (shouldAnimate ? makeNoise(text) : text));

  useEffect(() => {
    if (!shouldAnimate) return;
    const chars = Array.from(text);
    const duration = Math.min(1100, Math.max(420, 280 + chars.length * 6));
    const start = performance.now();
    let frame = 0;

    const tick = (now: number) => {
      const progress = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - progress, 2.4);
      const frameIndex = Math.floor(now / 55);
      let out = "";
      for (let i = 0; i < chars.length; i += 1) {
        const ch = chars[i];
        if (ch === " " || ch === "\n" || ch === "\t" || ch === "\r") {
          out += ch;
          continue;
        }
        const threshold = 0.06 + 0.78 * (i / Math.max(1, chars.length));
        if (eased >= threshold) {
          out += ch;
        } else {
          out += NOISE_CHARS[(frameIndex * 7 + i * 13 + (i * i) % 5) % NOISE_CHARS.length];
        }
      }
      setDisplay(out);
      if (progress < 1) {
        frame = requestAnimationFrame(tick);
      }
    };

    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [text, shouldAnimate]);

  const shown = shouldAnimate ? display : text;
  return (
    <span className={className} aria-label={text}>
      <span aria-hidden="true">{shown}</span>
    </span>
  );
}
