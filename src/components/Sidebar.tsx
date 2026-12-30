import type { ReactNode } from "react";
import { motion } from "motion/react";
import type { TaskInfo, TaskStatus } from "../lib/api";
import { TasksPanel } from "./chat/TasksPanel";
import { SECTION_LABEL } from "./chat/styles";

export type SidebarTheme = "light" | "dark" | "system";

interface SidebarProps {
  open: boolean;
  statusText: string;
  statusActive: boolean;
  activeView: "chat" | "task" | "voice";
  theme: SidebarTheme;
  onChat: () => void;
  onVoice: () => void;
  onSettings: () => void;
  onCommand: () => void;
  onTheme: (theme: SidebarTheme) => void;
  onLogout: () => void | Promise<void>;
  tasks: TaskInfo[];
  pinnedTaskId: string | null;
  selectedStatuses: TaskStatus[];
  onChangeStatuses: (statuses: TaskStatus[]) => void;
  onClearStatuses: () => void;
  busy: boolean;
  onPin: (taskId: string) => void;
  onComplete: (taskId: string) => void;
  onReopen: (taskId: string) => void;
}

function ChatIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
    </svg>
  );
}

function MicIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M12 2a3 3 0 0 0-3 3v7a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3Z" />
      <path d="M19 10v2a7 7 0 0 1-14 0v-2M12 19v3" />
    </svg>
  );
}

function SlidersIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M4 21v-7M4 10V3M12 21v-9M12 8V3M20 21v-5M20 12V3M2 14h4M10 8h4M18 16h4" />
    </svg>
  );
}

function CommandIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <circle cx="11" cy="11" r="7" />
      <path d="m20 20-3.5-3.5" />
    </svg>
  );
}

function LogoutIcon() {
  return (
    <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4M16 17l5-5-5-5M21 12H9" />
    </svg>
  );
}

const THEME_OPTIONS: { value: SidebarTheme; label: string }[] = [
  { value: "light", label: "Светлая" },
  { value: "dark", label: "Тёмная" },
  { value: "system", label: "Авто" },
];

function NavButton({
  label,
  icon,
  active = false,
  shortcut,
  onClick,
}: {
  label: string;
  icon: ReactNode;
  active?: boolean;
  shortcut?: string;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`flex min-h-12 w-full items-center gap-3 rounded-xl px-3 text-left text-[15px] font-medium transition ${
        active
          ? "bg-secondary text-foreground"
          : "text-foreground/85 hover:bg-secondary/50 hover:text-foreground"
      }`}
    >
      <span className="flex size-6 shrink-0 items-center justify-center">{icon}</span>
      <span className="min-w-0 flex-1">{label}</span>
      {shortcut ? (
        <span className="font-mono text-[10px] text-muted-foreground">{shortcut}</span>
      ) : null}
    </button>
  );
}

/** Боковое меню (выезжает слева, основной экран сдвигается вправо). */
export function Sidebar({
  open,
  statusText,
  statusActive,
  activeView,
  theme,
  onChat,
  onVoice,
  onSettings,
  onCommand,
  onTheme,
  onLogout,
  tasks,
  pinnedTaskId,
  selectedStatuses,
  onChangeStatuses,
  onClearStatuses,
  busy,
  onPin,
  onComplete,
  onReopen,
}: SidebarProps) {
  return (
    <aside
      aria-label="Меню ассистента"
      aria-hidden={!open}
      inert={!open}
      className={`absolute inset-y-0 left-0 z-30 w-[min(84vw,340px)] ${
        open ? "pointer-events-auto" : "pointer-events-none"
      }`}
    >
      <motion.div
        initial={false}
        animate={{ opacity: open ? 1 : 0, x: open ? 0 : -12 }}
        transition={{ duration: 0.2, ease: "easeOut" }}
        className="flex h-full min-h-0 flex-col pb-[max(1rem,env(safe-area-inset-bottom))] pl-[max(1.25rem,env(safe-area-inset-left))] pr-4 pt-[max(1.25rem,calc(env(safe-area-inset-top)+0.75rem))]"
      >
        <div className="flex items-center gap-3">
          <img
            src="/icons/icon-192.png"
            alt=""
            className="size-9 rounded-xl border border-border/70"
          />
          <div className="min-w-0">
            <p className="text-xl font-semibold tracking-tight">Ассистент</p>
            <div className="mt-0.5 flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.12em] text-muted-foreground">
              <span
                aria-hidden="true"
                className={`inline-block size-1.5 rounded-[1px] ${
                  statusActive ? "animate-pulse bg-primary" : "bg-emerald-500"
                }`}
              />
              <span className="truncate">{statusText}</span>
            </div>
          </div>
        </div>

        <nav aria-label="Основное меню" className="mt-5 flex flex-col gap-0.5">
          <NavButton label="Диалог" icon={<ChatIcon />} active={activeView === "chat"} onClick={onChat} />
          <NavButton label="Голос" icon={<MicIcon />} active={activeView === "voice"} onClick={onVoice} />
          <NavButton label="Настройки" icon={<SlidersIcon />} onClick={onSettings} />
          <NavButton label="Команды" icon={<CommandIcon />} shortcut="⌘K" onClick={onCommand} />
          <div className="flex flex-col gap-2 px-3 py-2">
            <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-muted-foreground">
              Тема
            </span>
            <div className="flex rounded-lg border border-border/70 bg-card p-0.5" role="group" aria-label="Тема оформления">
              {THEME_OPTIONS.map((option) => (
                <button
                  key={option.value}
                  type="button"
                  aria-pressed={theme === option.value}
                  onClick={() => onTheme(option.value)}
                  className={`min-h-10 flex-1 rounded-md px-2 py-1.5 text-xs font-medium transition ${
                    theme === option.value
                      ? "bg-primary text-primary-foreground"
                      : "text-muted-foreground hover:bg-secondary hover:text-foreground"
                  }`}
                >
                  {option.label}
                </button>
              ))}
            </div>
          </div>
        </nav>

        <div className="my-3 h-px shrink-0 bg-border/70" />

        <div className="flex min-h-0 flex-1 flex-col gap-2.5">
          <div className="flex items-center justify-between px-1">
            <span className={SECTION_LABEL}>Задачи</span>
            <span className="font-mono text-[10px] text-muted-foreground">
              [{String(tasks.length).padStart(2, "0")}]
            </span>
          </div>
          <TasksPanel
            tasks={tasks}
            pinnedTaskId={pinnedTaskId}
            selectedStatuses={selectedStatuses}
            onChangeStatuses={onChangeStatuses}
            onClearStatuses={onClearStatuses}
            busy={busy}
            onPin={onPin}
            onComplete={onComplete}
            onReopen={onReopen}
          />
        </div>

        <div className="mt-3 shrink-0 border-t border-border/70 pt-2">
          <button
            type="button"
            onClick={() => void onLogout()}
            className="flex min-h-11 w-full items-center gap-3 rounded-xl px-3 text-sm text-muted-foreground transition hover:bg-secondary hover:text-foreground"
          >
            <LogoutIcon />
            Выйти
          </button>
        </div>
      </motion.div>
    </aside>
  );
}
