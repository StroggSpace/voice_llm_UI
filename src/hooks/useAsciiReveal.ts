import { useEffect, useState } from "react";
import { useReducedMotion } from "motion/react";
import {
  buildAsciiRevealFrame,
  getAsciiRevealDuration,
  makeAsciiNoise,
} from "../lib/utils/ascii";

/** Декодирование текста из ASCII-шума с уважением prefers-reduced-motion. */
export function useAsciiReveal(text: string, animate: boolean): string {
  const reducedMotion = useReducedMotion();
  const shouldAnimate = animate && !reducedMotion;
  const [display, setDisplay] = useState(() =>
    shouldAnimate ? makeAsciiNoise(text) : text,
  );

  useEffect(() => {
    if (!shouldAnimate) return;
    const duration = getAsciiRevealDuration(text);
    const start = performance.now();
    let frame = 0;

    const tick = (now: number) => {
      const progress = Math.min(1, (now - start) / duration);
      setDisplay(buildAsciiRevealFrame(text, progress, now));
      if (progress < 1) {
        frame = requestAnimationFrame(tick);
      }
    };

    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [text, shouldAnimate]);

  return shouldAnimate ? display : text;
}
