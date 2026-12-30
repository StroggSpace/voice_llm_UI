import { useAsciiReveal } from "../../hooks/useAsciiReveal";

interface AsciiRevealProps {
  text: string;
  animate?: boolean;
  className?: string;
}

/** ASCII-декодирование текста: шумовые глифы собираются в буквы. */
export function AsciiReveal({ text, animate = false, className }: AsciiRevealProps) {
  const shown = useAsciiReveal(text, animate);
  return (
    <span className={className} aria-label={text}>
      <span aria-hidden="true">{shown}</span>
    </span>
  );
}
