import type { BadgeTone } from "../../config/types";

/**
 * Пресеты UI-кита: единые классы на токенах темы.
 * Здесь нет бизнес-логики и текстов — только визуальные варианты.
 */

export const FOCUS_RING =
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/40 focus-visible:ring-offset-0";

// ─── Button ──────────────────────────────────────────────────────────────────

export const BUTTON_BASE = `inline-flex shrink-0 items-center justify-center gap-2 border font-medium leading-none transition-[background-color,color,border-color,opacity,box-shadow,transform] active:scale-[0.98] disabled:pointer-events-none disabled:opacity-50 ${FOCUS_RING}`;

export type ButtonVariant =
  | "primary"
  | "secondary"
  | "ghost"
  | "danger"
  | "outline"
  | "bare";
export type ButtonSize =
  | "sm"
  | "md"
  | "lg"
  | "icon"
  | "iconLg"
  | "iconSm"
  | "bare";

export const BUTTON_VARIANTS: Record<ButtonVariant, string> = {
  primary: "border-transparent bg-primary text-primary-foreground hover:opacity-90",
  secondary: "border-border/80 bg-card text-foreground hover:bg-secondary",
  ghost: "border-transparent bg-transparent text-muted-foreground hover:bg-secondary hover:text-foreground",
  danger: "border-transparent bg-destructive text-destructive-foreground hover:opacity-90",
  outline: "border-border bg-transparent text-foreground hover:bg-secondary",
  bare: "border-transparent bg-transparent p-0 text-left text-foreground hover:bg-transparent hover:text-primary",
};

export const BUTTON_SIZES: Record<ButtonSize, string> = {
  sm: "min-h-11 rounded-lg px-2.5 py-2 text-xs",
  md: "min-h-11 rounded-xl px-4 py-2.5 text-sm",
  lg: "min-h-12 rounded-full px-5 py-3 text-sm",
  icon: "size-11 rounded-full p-0",
  iconLg: "size-12 rounded-full p-0",
  iconSm: "size-9 rounded-full p-0",
  bare: "rounded-none p-0",
};

export const BUTTON_FULL_WIDTH = "w-full";

export const ICON_BUTTON_ACTIVE = "bg-secondary text-foreground";

export const COMPACT_ACTION_BUTTON_CLASS = "min-h-11 rounded-lg px-2 py-1.5 text-xs";

export const SPINNER_SIZES = {
  sm: "size-4",
  md: "size-5",
  lg: "size-7",
} as const;

// ─── Surfaces / Cards ────────────────────────────────────────────────────────

export type SurfaceVariant = "default" | "subtle" | "inset" | "accent" | "warning";
export type SurfacePadding = "none" | "sm" | "md" | "lg";

export const SURFACE_BASE = "rounded-2xl border text-card-foreground";

export const SURFACE_VARIANTS: Record<SurfaceVariant, string> = {
  default: "border-border bg-card shadow-sm",
  subtle: "border-border/70 bg-card/70",
  inset: "border-border/70 bg-background/50",
  accent: "border-primary/30 bg-accent/35",
  warning: "border-warning/40 bg-warning/10",
};

export const SURFACE_PADDING: Record<SurfacePadding, string> = {
  none: "",
  sm: "p-3",
  md: "p-4",
  lg: "p-5",
};

// ─── Badges / Status ─────────────────────────────────────────────────────────

export type { BadgeTone };

export const BADGE_BASE =
  "inline-flex shrink-0 items-center gap-1 rounded-md border px-1.5 py-0.5 font-mono text-[9px] font-medium uppercase tracking-wider";

export const BADGE_TONES: Record<BadgeTone, string> = {
  neutral: "border-border/80 bg-secondary text-secondary-foreground",
  primary: "border-primary/30 bg-primary/10 text-primary",
  success: "border-success/30 bg-success/10 text-success",
  warning: "border-warning/30 bg-warning/10 text-warning",
  danger: "border-destructive/30 bg-destructive/10 text-destructive",
  muted: "border-border/60 bg-transparent text-muted-foreground",
};

export const STATUS_DOT_BASE = "inline-block size-1.5 shrink-0 rounded-[1px]";
export const STATUS_DOT_ACTIVE = "animate-pulse bg-primary";
export const STATUS_DOT_IDLE = "bg-success";

// ─── Typography ──────────────────────────────────────────────────────────────

export const SECTION_LABEL_CLASS =
  "font-mono text-[10px] uppercase tracking-[0.18em] text-muted-foreground";

export const DIVIDER_CLASS = "h-px w-full shrink-0 border-0 bg-border/70";

export const MONO_META_CLASS =
  "font-mono text-[10px] uppercase tracking-[0.12em] text-muted-foreground";

export const PAGE_TITLE_CLASS = "truncate text-[15px] font-semibold tracking-tight";

export const EMPTY_TITLE_CLASS =
  "font-mono text-[11px] uppercase tracking-[0.12em] text-muted-foreground";

// ─── Fields / Controls ───────────────────────────────────────────────────────

export const FIELD_LABEL_CLASS = "text-sm font-medium text-foreground";
export const FIELD_DESCRIPTION_CLASS = "text-xs leading-relaxed text-muted-foreground";
export const FIELD_ERROR_CLASS = "text-sm text-destructive";

export const CONTROL_BASE = `w-full rounded-xl border border-input bg-background px-3 py-2 text-base text-foreground placeholder:text-muted-foreground transition focus:border-ring focus:outline-none focus:ring-2 focus:ring-ring/20 disabled:cursor-not-allowed disabled:opacity-50 sm:text-sm ${FOCUS_RING}`;

export const INPUT_CLASS = `${CONTROL_BASE} min-h-11`;
export const TEXTAREA_CLASS = `${CONTROL_BASE} min-h-12 resize-none`;

export const OPTION_ROW_CLASS =
  "flex min-h-11 cursor-pointer items-start gap-2.5 rounded-xl border border-border px-3 py-2.5 text-sm transition hover:bg-secondary/50 has-[:checked]:border-primary/50 has-[:checked]:bg-accent/30 has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-ring/40";

export const OPTION_INPUT_CLASS = "mt-0.5 size-5 accent-primary";

export const SELECT_CONTENT_CLASS =
  "z-50 max-h-64 overflow-y-auto rounded-xl border border-border bg-popover p-1 text-popover-foreground shadow-lg";

export const SELECT_ITEM_CLASS =
  "flex min-h-11 cursor-pointer items-center justify-between rounded-lg px-2.5 py-2 text-sm text-popover-foreground outline-none data-highlighted:bg-secondary data-selected:font-medium data-selected:text-primary";

// ─── Toggles / Filters ───────────────────────────────────────────────────────

export const TOGGLE_CHIP_CLASS =
  "h-auto min-h-11 rounded-lg border border-border/80 bg-transparent px-2.5 py-1 font-mono text-[10px] font-medium uppercase tracking-[0.08em] text-muted-foreground transition hover:bg-secondary data-pressed:border-primary data-pressed:bg-primary data-pressed:text-primary-foreground";

export const TOGGLE_SEGMENT_CLASS =
  "h-auto min-h-11 flex-1 rounded-lg border-0 bg-transparent px-2 py-1.5 text-xs font-medium text-muted-foreground transition hover:bg-secondary hover:text-foreground data-pressed:bg-primary data-pressed:text-primary-foreground";

export const TOGGLE_GROUP_CLASS = "flex flex-wrap gap-1.5";

// ─── Tabs ────────────────────────────────────────────────────────────────────

export const TABS_LIST_CLASS =
  "m-0 flex gap-1 rounded-xl border border-border/70 bg-card p-1";

export const TABS_TAB_CLASS = `m-0 inline-flex min-h-11 flex-1 items-center justify-center gap-1.5 rounded-lg border-0 px-3 py-2 text-xs font-medium text-muted-foreground transition hover:text-foreground data-selected:border-transparent data-selected:bg-secondary data-selected:text-foreground ${FOCUS_RING}`;

// ─── Modal / Dialog ──────────────────────────────────────────────────────────

export const MODAL_BACKDROP_CLASS = "bg-overlay backdrop-blur-[2px]";

export const MODAL_CONTENT_BASE =
  "z-50 flex max-h-[calc(var(--app-height,100dvh)-2rem)] w-[calc(100%-2rem)] flex-col rounded-2xl border border-border bg-card text-card-foreground shadow-2xl";

export const MODAL_SIZES = {
  sm: "max-w-sm overflow-y-auto overscroll-contain p-5",
  md: "max-w-md overflow-y-auto overscroll-contain p-5",
  lg: "max-w-lg overflow-y-auto overscroll-contain p-5",
  command: "max-w-lg overflow-hidden p-0",
} as const;

export type ModalSize = keyof typeof MODAL_SIZES;

export const MODAL_BODY_CLASS = "min-h-0 flex-1 overflow-y-auto overscroll-contain";
export const MODAL_FOOTER_CLASS =
  "mt-4 flex shrink-0 flex-wrap items-center justify-end gap-2 border-t border-border/70 pt-4";

export const MODAL_EYEBROW_CLASS =
  "font-mono text-[10px] uppercase tracking-[0.18em] text-muted-foreground";

// ─── Sidebar / Navigation ────────────────────────────────────────────────────

export const NAV_BUTTON_BASE = `flex min-h-12 w-full items-center gap-3 rounded-xl px-3 text-left text-[15px] font-medium transition ${FOCUS_RING}`;
export const NAV_BUTTON_ACTIVE = "bg-secondary text-foreground";
export const NAV_BUTTON_INACTIVE = "text-foreground/85 hover:bg-secondary/50 hover:text-foreground";

export const SIDEBAR_PANEL_CLASS =
  "flex h-full min-h-0 flex-col pb-[max(1rem,env(safe-area-inset-bottom))] pl-[max(1.25rem,env(safe-area-inset-left))] pr-4 pt-[max(1.25rem,calc(env(safe-area-inset-top)+0.75rem))]";

// ─── Screen / Chat ───────────────────────────────────────────────────────────

export const SCREEN_CLASS = "flex min-h-0 flex-1 flex-col";
export const SCREEN_BODY_CLASS = "mx-auto flex min-h-0 w-full max-w-3xl flex-1 flex-col";
export const SCREEN_COLUMN_CLASS = "mx-auto w-full max-w-3xl shrink-0 px-4 sm:px-6";
export const CHAT_SCROLL_CLASS =
  "flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto overscroll-contain px-4 py-4 [overflow-anchor:none] sm:px-5";

export const MESSAGE_BUBBLE_BASE =
  "whitespace-pre-wrap break-words px-3.5 py-2.5 text-sm leading-relaxed";
export const MESSAGE_BUBBLE_USER =
  "rounded-lg rounded-br-sm bg-primary text-primary-foreground";
export const MESSAGE_BUBBLE_ASSISTANT =
  "rounded-lg rounded-bl-sm border border-border/80 bg-card/60 text-card-foreground";

export const COMPOSER_SHELL_CLASS =
  "flex min-h-[52px] flex-1 items-end gap-1 rounded-[28px] border border-border/80 bg-card/90 p-1.5 pl-3 shadow-sm transition focus-within:border-ring/60 focus-within:ring-2 focus-within:ring-ring/15";

export const COMPOSER_TEXTAREA_CLASS =
  "min-h-10 max-h-32 w-full resize-none overflow-y-auto rounded-none border-0 bg-transparent px-0 py-2.5 text-base text-foreground outline-none placeholder:text-muted-foreground focus:border-transparent focus:ring-0 focus-visible:border-transparent focus-visible:outline-none focus-visible:ring-0 disabled:cursor-not-allowed disabled:opacity-60 sm:text-sm";

// ─── Menu ────────────────────────────────────────────────────────────────────

export const MENU_CONTENT_CLASS =
  "z-50 min-w-44 rounded-xl border border-border bg-popover p-1 text-popover-foreground shadow-lg";

export const MENU_ITEM_CLASS =
  "flex min-h-11 cursor-pointer items-center justify-between gap-3 rounded-lg px-2.5 py-2 text-sm text-popover-foreground outline-none data-highlighted:bg-secondary data-selected:text-primary";

export const MENU_ITEM_ACTIVE_CLASS = "font-semibold text-primary";

// ─── Command palette ─────────────────────────────────────────────────────────

export const COMMAND_GROUP_LABEL_CLASS =
  "px-2 py-1 text-[11px] font-semibold uppercase tracking-wide text-muted-foreground";

export const COMMAND_ITEM_CLASS =
  "flex min-h-11 cursor-pointer items-center rounded-lg px-2.5 py-2 text-sm text-foreground data-highlighted:bg-secondary";

export const COMMAND_ITEM_DESTRUCTIVE_CLASS = "text-destructive";

// ─── Notifications ───────────────────────────────────────────────────────────

export const NOTIFICATION_BASE =
  "pointer-events-auto relative overflow-hidden rounded-xl border bg-card/95 text-card-foreground shadow-xl backdrop-blur";

export const NOTIFICATION_TONE_BAR: Record<string, string> = {
  info: "bg-primary",
  success: "bg-success",
  warning: "bg-warning",
  error: "bg-destructive",
};

export const NOTIFICATION_TONE_BORDER: Record<string, string> = {
  info: "border-primary/40",
  success: "border-success/40",
  warning: "border-warning/40",
  error: "border-destructive/40",
};

export const NOTIFICATION_TONE_TEXT: Record<string, string> = {
  info: "text-primary",
  success: "text-success",
  warning: "text-warning",
  error: "text-destructive",
};
