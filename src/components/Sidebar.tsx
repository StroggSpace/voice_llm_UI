import type { ReactNode } from "react";
import { motion } from "motion/react";
import { APP_CONFIG } from "../config/app";
import {
  LOGOUT_ITEM,
  NAVIGATION_ITEMS,
  SIDEBAR_COPY,
  SIDEBAR_TABS,
  THEME_OPTIONS,
  type NavigationId,
  type SidebarTab,
  type ThemePreference,
  type WorkspaceView,
} from "../config/navigation";
import { TASKS_COPY } from "../config/tasks";
import type { TaskInfo, TaskStatus } from "../lib/api";
import { cn } from "../lib/utils/cn";
import { formatCount } from "../lib/utils/format";
import { TasksPanel } from "./chat/TasksPanel";
import {
  Button,
  Divider,
  NAV_BUTTON_ACTIVE,
  NAV_BUTTON_BASE,
  NAV_BUTTON_INACTIVE,
  SECTION_LABEL_CLASS,
  SectionLabel,
  SIDEBAR_PANEL_CLASS,
  SegmentToggle,
  SegmentToggleGroup,
  StatusDot,
  Tabs,
  TabsList,
  TabsPanel,
  TabsTab,
} from "./ui";

interface SidebarProps {
  open: boolean;
  statusText: string;
  statusActive: boolean;
  activeView: WorkspaceView;
  tab: SidebarTab;
  onTabChange: (tab: SidebarTab) => void;
  theme: ThemePreference;
  onChat: () => void;
  onVoice: () => void;
  onSettings: () => void;
  onCommand: () => void;
  onTheme: (theme: ThemePreference) => void;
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

function SidebarHeader({
  statusText,
  statusActive,
}: Pick<SidebarProps, "statusText" | "statusActive">) {
  return (
    <div className="flex shrink-0 items-center gap-3">
      <img
        src={APP_CONFIG.iconSrc}
        alt=""
        className="size-10 rounded-xl border border-border/70"
      />
      <div className="min-w-0">
        <p className="text-xl font-semibold tracking-tight">{APP_CONFIG.name}</p>
        <div className="mt-0.5 flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.12em] text-muted-foreground">
          <StatusDot active={statusActive} />
          <span className="truncate">{statusText}</span>
        </div>
      </div>
    </div>
  );
}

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
      className={cn(
        NAV_BUTTON_BASE,
        active ? NAV_BUTTON_ACTIVE : NAV_BUTTON_INACTIVE,
      )}
    >
      <span className="flex size-6 shrink-0 items-center justify-center">{icon}</span>
      <span className="min-w-0 flex-1">{label}</span>
      {shortcut ? (
        <span className="font-mono text-[10px] text-muted-foreground">{shortcut}</span>
      ) : null}
    </button>
  );
}

function SidebarThemeControl({
  theme,
  onTheme,
}: Pick<SidebarProps, "theme" | "onTheme">) {
  return (
    <div className="mt-2 flex flex-col gap-2 px-3 py-2">
      <SectionLabel>{SIDEBAR_COPY.themeLabel}</SectionLabel>
      <SegmentToggleGroup
        value={theme}
        onValueChange={(next) => onTheme(next as ThemePreference)}
        ariaLabel={SIDEBAR_COPY.themeAriaLabel}
      >
        {THEME_OPTIONS.map((option) => {
          const Icon = option.icon;
          return (
            <SegmentToggle key={option.value} value={option.value}>
              <span className="inline-flex items-center justify-center gap-1.5">
                <Icon className="size-3.5" aria-hidden="true" />
                {option.label}
              </span>
            </SegmentToggle>
          );
        })}
      </SegmentToggleGroup>
    </div>
  );
}

function SidebarMenuTab({
  activeView,
  theme,
  onChat,
  onVoice,
  onSettings,
  onCommand,
  onTheme,
  onLogout,
}: Pick<
  SidebarProps,
  | "activeView"
  | "theme"
  | "onChat"
  | "onVoice"
  | "onSettings"
  | "onCommand"
  | "onTheme"
  | "onLogout"
>) {
  const actions: Record<NavigationId, () => void> = {
    chat: onChat,
    voice: onVoice,
    settings: onSettings,
    commands: onCommand,
  };

  return (
    <TabsPanel
      value="menu"
      className="mt-1 flex flex-col gap-1.5 overflow-y-auto overscroll-contain"
    >
      <nav aria-label={SIDEBAR_COPY.navAriaLabel} className="flex flex-col gap-0.5">
        {NAVIGATION_ITEMS.map((item) => {
          const Icon = item.icon;
          const active =
            (item.id === "chat" && activeView === "chat") ||
            (item.id === "voice" && activeView === "voice");
          return (
            <NavButton
              key={item.id}
              label={item.label}
              icon={<Icon className="size-5" aria-hidden="true" />}
              active={active}
              shortcut={item.shortcut}
              onClick={actions[item.id]}
            />
          );
        })}
      </nav>

      <SidebarThemeControl theme={theme} onTheme={onTheme} />
      <Divider className="my-1" />

      <Button
        variant="ghost"
        fullWidth
        className="justify-start gap-3 rounded-xl px-3 text-sm"
        onClick={() => void onLogout()}
      >
        <LOGOUT_ITEM.icon className="size-5" aria-hidden="true" />
        {LOGOUT_ITEM.label}
      </Button>
    </TabsPanel>
  );
}

function SidebarTasksTab({
  tasks,
  pinnedTaskId,
  selectedStatuses,
  onChangeStatuses,
  onClearStatuses,
  busy,
  onPin,
  onComplete,
  onReopen,
}: Pick<
  SidebarProps,
  | "tasks"
  | "pinnedTaskId"
  | "selectedStatuses"
  | "onChangeStatuses"
  | "onClearStatuses"
  | "busy"
  | "onPin"
  | "onComplete"
  | "onReopen"
>) {
  return (
    <TabsPanel value="tasks" className="mt-0 flex min-h-0 flex-col gap-2.5">
      <div className="flex shrink-0 items-center justify-between px-1">
        <span className={SECTION_LABEL_CLASS}>{TASKS_COPY.section}</span>
        <span className="font-mono text-[10px] text-muted-foreground">
          [{formatCount(tasks.length)}]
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
    </TabsPanel>
  );
}

/** Боковое меню (выезжает слева, основной экран сдвигается вправо). */
export function Sidebar({
  open,
  statusText,
  statusActive,
  activeView,
  tab,
  onTabChange,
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
      aria-label={SIDEBAR_COPY.ariaLabel}
      aria-hidden={!open}
      inert={!open}
      className={cn(
        "absolute inset-y-0 left-0 z-30 w-[min(84vw,340px)]",
        open ? "pointer-events-auto" : "pointer-events-none",
      )}
    >
      <motion.div
        initial={false}
        animate={{ opacity: open ? 1 : 0, x: open ? 0 : -12 }}
        transition={{ duration: 0.2, ease: "easeOut" }}
        className={SIDEBAR_PANEL_CLASS}
      >
        <SidebarHeader statusText={statusText} statusActive={statusActive} />

        <Tabs
          value={tab}
          onValueChange={(next: string | null) => {
            if (next === "menu" || next === "tasks") onTabChange(next);
          }}
          className="mt-5 flex min-h-0 flex-1 flex-col"
        >
          <TabsList aria-label={SIDEBAR_COPY.ariaLabel} className="shrink-0">
            {SIDEBAR_TABS.map((item) => (
              <TabsTab key={item.value} value={item.value}>
                {item.label}
                {item.value === "tasks"
                  ? ` [${formatCount(tasks.length)}]`
                  : ""}
              </TabsTab>
            ))}
          </TabsList>

          <SidebarMenuTab
            activeView={activeView}
            theme={theme}
            onChat={onChat}
            onVoice={onVoice}
            onSettings={onSettings}
            onCommand={onCommand}
            onTheme={onTheme}
            onLogout={onLogout}
          />

          <SidebarTasksTab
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
        </Tabs>
      </motion.div>
    </aside>
  );
}
