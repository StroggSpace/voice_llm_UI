/** Общие классы для текстового режима (токены из theme.css). */

export const CARD_CLASS =
  "flex min-h-0 flex-1 flex-col overflow-hidden rounded-2xl border border-border bg-card text-card-foreground shadow-sm";

export const SECTION_LABEL =
  "font-mono text-[10px] uppercase tracking-[0.18em] text-muted-foreground";

export const INPUT_CLASS =
  "h-auto min-h-11 w-full rounded-lg border border-input bg-background px-3 py-2 text-base text-foreground placeholder:text-muted-foreground focus:border-ring focus:outline-none focus:ring-2 focus:ring-ring/25 disabled:cursor-not-allowed disabled:opacity-50 sm:text-sm";

export const BTN_BASE =
  "inline-flex h-auto min-h-11 items-center justify-center gap-1.5 rounded-lg border px-3 py-2 text-sm font-medium transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/40 disabled:cursor-not-allowed disabled:opacity-50";

export const BTN_PRIMARY = `${BTN_BASE} border-transparent bg-primary text-primary-foreground hover:opacity-90`;

export const BTN_SECONDARY = `${BTN_BASE} border-border bg-card text-foreground hover:bg-secondary`;

export const BTN_GHOST = `${BTN_BASE} border-transparent bg-transparent text-muted-foreground hover:bg-secondary hover:text-foreground`;

export const BTN_DANGER = `${BTN_BASE} border-transparent bg-red-600 text-white hover:bg-red-700`;

export const HEADER_ICON_BTN =
  "relative inline-flex size-11 shrink-0 items-center justify-center rounded-lg border border-border/80 bg-card p-0 text-muted-foreground transition hover:border-border hover:bg-secondary hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/40 disabled:cursor-not-allowed disabled:opacity-50";

export const PANEL_CLASS =
  "flex min-h-0 flex-1 flex-col overflow-hidden rounded-xl border border-border/80 bg-card text-card-foreground shadow-sm";

export const STATUS_LABELS: Record<string, string> = {
  active: "Активна",
  paused: "Пауза",
  completed: "Завершена",
};

export const STATUS_CLASSES: Record<string, string> = {
  active:
    "bg-primary/15 text-primary border border-primary/30",
  paused:
    "bg-amber-500/15 text-amber-700 border border-amber-500/30 dark:text-amber-300",
  completed:
    "bg-emerald-500/15 text-emerald-700 border border-emerald-500/30 dark:text-emerald-300",
};

export function formatTimestamp(value?: number | null): string {
  if (!value) return "";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  return date.toLocaleString("ru-RU", {
    day: "2-digit",
    month: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
  });
}
