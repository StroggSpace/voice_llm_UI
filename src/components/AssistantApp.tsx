import { useCallback, useEffect, useRef, useState } from "react";
import { SpinLoader, useTheme } from "@pipecat-ai/voice-ui-kit";
import { Button } from "@ui-sdk/react/button";
import { AnimatePresence, motion } from "motion/react";
import {
  ApiError,
  cancelForm,
  completeTask,
  fetchChat,
  fetchTasks,
  pinTask,
  reopenTask,
  replyForm,
  replyPermission,
  sendChatMessage,
  unpinTask,
  type ChatData,
  type TaskInfo,
  type TaskStatus,
} from "../lib/api";
import { dismissNotification, notify } from "../lib/notifications";
import { ActiveTaskView } from "./chat/ActiveTaskView";
import { ChatPanel } from "./chat/ChatPanel";
import { CommandPalette } from "./CommandPalette";
import { SettingsDialog } from "./SettingsDialog";
import { Sidebar, type SidebarTheme } from "./Sidebar";
import { ThemeMenu } from "./ThemeMenu";
import { VoiceControl } from "./voice/VoiceControl";

interface AssistantAppProps {
  onLogout: () => void | Promise<void>;
}

interface ShortcutParams {
  voice: boolean;
  tasks: boolean;
  settings: boolean;
}

function readInitialShortcut(): ShortcutParams {
  if (typeof window === "undefined") {
    return { voice: false, tasks: false, settings: false };
  }
  const params = new URLSearchParams(window.location.search);
  return {
    voice: params.get("action") === "voice",
    tasks: params.get("view") === "tasks",
    settings: params.get("settings") === "1",
  };
}

function describeError(error: unknown): string {
  if (error instanceof ApiError) return error.message;
  if (error instanceof TypeError) {
    return "Нет связи с сервером. Проверьте подключение к сети.";
  }
  if (error instanceof Error && error.message) return error.message;
  return "Неизвестная ошибка";
}

function MenuIcon() {
  return (
    <svg
      width="20"
      height="20"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M4 8h16M4 16h16" />
    </svg>
  );
}

function SlidersIcon() {
  return (
    <svg
      width="18"
      height="18"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M4 21v-7M4 10V3M12 21v-9M12 8V3M20 21v-5M20 12V3M2 14h4M10 8h4M18 16h4" />
    </svg>
  );
}

const ICON_BUTTON_CLASS =
  "inline-flex size-11 shrink-0 items-center justify-center rounded-full border-0 bg-transparent p-0 text-muted-foreground transition hover:bg-secondary hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/40 disabled:cursor-not-allowed disabled:opacity-50";

/** Рабочее пространство ассистента: диалог, голос, меню и активная задача. */
export function AssistantApp({ onLogout }: AssistantAppProps) {
  const { theme, setTheme } = useTheme();
  const [chat, setChat] = useState<ChatData | null>(null);
  const [tasks, setTasks] = useState<TaskInfo[]>([]);
  const [selectedStatuses, setSelectedStatuses] = useState<TaskStatus[]>([]);
  const [loading, setLoading] = useState(true);
  const [busyAction, setBusyAction] = useState<string | null>(null);
  const [shortcut] = useState(readInitialShortcut);
  const [sidebarOpen, setSidebarOpen] = useState(shortcut.tasks);
  const [settingsOpen, setSettingsOpen] = useState(shortcut.settings);
  const [paletteOpen, setPaletteOpen] = useState(false);
  const [voiceOpen, setVoiceOpen] = useState(shortcut.voice);
  const [taskViewOpen, setTaskViewOpen] = useState(false);
  const outcomesRef = useRef<Map<string, string | null>>(new Map());
  const tasksInitializedRef = useRef(false);
  const mountedRef = useRef(true);
  const refreshRef = useRef<() => Promise<void>>(async () => {});
  const lastPollErrorRef = useRef<string | null>(null);

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
    };
  }, []);

  const filterKey = [...selectedStatuses].sort().join(",");

  const refresh = useCallback(async (): Promise<void> => {
    const statuses = filterKey ? (filterKey.split(",") as TaskStatus[]) : undefined;
    try {
      const [chatData, tasksData] = await Promise.all([
        fetchChat(),
        fetchTasks(statuses),
      ]);
      if (!mountedRef.current) return;

      let finished: TaskInfo | null = null;
      const previous = outcomesRef.current;
      if (tasksInitializedRef.current) {
        for (const task of tasksData.tasks) {
          const prevOutcome = previous.get(task.id);
          if (
            prevOutcome !== undefined &&
            prevOutcome !== "succeeded" &&
            task.outcome === "succeeded"
          ) {
            finished = task;
          }
        }
      }
      for (const task of tasksData.tasks) {
        previous.set(task.id, task.outcome ?? null);
      }
      tasksInitializedRef.current = true;
      if (finished) {
        const completedTask = finished;
        notify({
          key: `task-complete-${completedTask.id}`,
          kind: "task",
          severity: "success",
          title: "Фоновая задача завершена",
          description: completedTask.title,
          duration: 9000,
          actions: [
            {
              label: "Открыть",
              onClick: async () => {
                await pinTask(completedTask.id);
                setTaskViewOpen(true);
                setSidebarOpen(false);
                await refreshRef.current();
              },
            },
          ],
        });
      }

      lastPollErrorRef.current = null;
      dismissNotification("assistant-network");
      setChat(chatData);
      setTasks(tasksData.tasks);
    } catch (err) {
      if (mountedRef.current) {
        const message = describeError(err);
        if (lastPollErrorRef.current !== message) {
          lastPollErrorRef.current = message;
          notify({
            key: "assistant-network",
            kind: "network",
            severity: "error",
            title: "Ошибка связи с ассистентом",
            description: message,
            actions: [
              {
                label: "Повторить",
                onClick: () => {
                  void refreshRef.current();
                },
              },
            ],
          });
        }
      }
    } finally {
      if (mountedRef.current) setLoading(false);
    }
  }, [filterKey]);

  useEffect(() => {
    refreshRef.current = refresh;
  }, [refresh]);

  useEffect(() => {
    if (shortcut.voice || shortcut.tasks || shortcut.settings) {
      const url = new URL(window.location.href);
      url.searchParams.delete("action");
      url.searchParams.delete("view");
      url.searchParams.delete("settings");
      window.history.replaceState(null, "", `${url.pathname}${url.search}${url.hash}`);
    }
  }, [shortcut]);

  useEffect(() => {
    const initial = window.setTimeout(() => void refresh(), 0);
    const interval = window.setInterval(() => {
      if (document.visibilityState === "visible") {
        void refresh();
      }
    }, 2000);
    return () => {
      window.clearTimeout(initial);
      window.clearInterval(interval);
    };
  }, [refresh]);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        setPaletteOpen((open) => !open);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  const pinnedTask = chat?.pinned_task ?? null;
  const showTaskView = taskViewOpen && pinnedTask !== null;

  const runAction = async (
    key: string,
    action: () => Promise<unknown>,
  ): Promise<boolean> => {
    if (busyAction) return false;
    setBusyAction(key);
    try {
      await action();
      await refresh();
      dismissNotification("action-error");
      return true;
    } catch (err) {
      notify({
        key: "action-error",
        kind: "service",
        severity: "error",
        title: "Не удалось выполнить действие",
        description: describeError(err),
        actions: [
          {
            label: "Повторить",
            onClick: () => {
              void runAction(key, action);
            },
          },
        ],
      });
      return false;
    } finally {
      setBusyAction(null);
    }
  };

  const handleSend = async (text: string): Promise<boolean> => {
    if (busyAction) return false;
    setBusyAction("send");
    try {
      await sendChatMessage(text);
      await refresh();
      dismissNotification("action-send");
      return true;
    } catch (err) {
      notify({
        key: "action-send",
        kind: "service",
        severity: "error",
        title: "Не удалось отправить сообщение",
        description: describeError(err),
        actions: [
          {
            label: "Повторить",
            onClick: () => {
              void handleSend(text);
            },
          },
        ],
      });
      return false;
    } finally {
      setBusyAction(null);
    }
  };

  const handleReplyForm = async (
    formId: string,
    answer: Record<string, unknown>,
  ): Promise<boolean> => {
    if (busyAction) return false;
    setBusyAction(`form:${formId}`);
    try {
      await replyForm(formId, answer);
      await refresh();
      dismissNotification("action-form");
      return true;
    } catch (err) {
      notify({
        key: "action-form",
        kind: "service",
        severity: "error",
        title: "Не удалось ответить на вопрос",
        description: describeError(err),
        actions: [
          {
            label: "Повторить",
            onClick: () => {
              void handleReplyForm(formId, answer);
            },
          },
        ],
      });
      return false;
    } finally {
      setBusyAction(null);
    }
  };

  const handleCancelForm = async (formId: string): Promise<void> => {
    await runAction(`cancel-form:${formId}`, () => cancelForm(formId));
  };

  const handleReplyPermission = async (
    requestId: string,
    decision: "once" | "reject",
  ): Promise<boolean> => {
    if (busyAction) return false;
    setBusyAction(`perm:${requestId}`);
    try {
      await replyPermission(requestId, decision);
      await refresh();
      dismissNotification("action-permission");
      return true;
    } catch (err) {
      notify({
        key: "action-permission",
        kind: "service",
        severity: "error",
        title: "Не удалось отправить подтверждение",
        description: describeError(err),
        actions: [
          {
            label: "Повторить",
            onClick: () => {
              void handleReplyPermission(requestId, decision);
            },
          },
        ],
      });
      return false;
    } finally {
      setBusyAction(null);
    }
  };

  const handlePin = (taskId: string) => {
    void runAction(`pin:${taskId}`, async () => {
      await pinTask(taskId);
      setTaskViewOpen(true);
      setSidebarOpen(false);
    });
  };

  const handleUnpin = () => {
    void runAction("unpin", async () => {
      await unpinTask();
      setTaskViewOpen(false);
    });
  };

  const handleComplete = (taskId: string) => {
    void runAction(`complete:${taskId}`, () => completeTask(taskId));
  };

  const handleReopen = (taskId: string) => {
    void runAction(`reopen:${taskId}`, () => reopenTask(taskId));
  };

  const handleChat = () => {
    setSidebarOpen(false);
    setTaskViewOpen(false);
    setVoiceOpen(false);
  };

  const handleVoice = () => {
    setSidebarOpen(false);
    setVoiceOpen(true);
  };

  const handleOpenSettings = () => {
    setSidebarOpen(false);
    setSettingsOpen(true);
  };

  const handleOpenCommand = () => {
    setSidebarOpen(false);
    setPaletteOpen(true);
  };

  const busy = busyAction !== null;
  const pendingCount =
    (chat?.pending_forms.length ?? 0) + (chat?.pending_permissions.length ?? 0);
  const statusText = !chat
    ? "Загрузка…"
    : chat.pending_forms.length > 0
      ? "Нужен ответ на вопрос"
      : chat.pending_permissions.length > 0
        ? "Нужно подтверждение"
        : chat.running
          ? "Ассистент отвечает…"
          : voiceOpen
            ? "Голосовой режим"
            : "На связи";
  const statusActive = Boolean(
    chat &&
      (chat.pending_forms.length > 0 ||
        chat.pending_permissions.length > 0 ||
        chat.running ||
        voiceOpen),
  );
  const activeView = voiceOpen ? "voice" : showTaskView ? "task" : "chat";

  return (
    <div className="app-shell">
      <Sidebar
        open={sidebarOpen}
        statusText={statusText}
        statusActive={statusActive}
        activeView={activeView}
        theme={theme as SidebarTheme}
        onChat={handleChat}
        onVoice={handleVoice}
        onSettings={handleOpenSettings}
        onCommand={handleOpenCommand}
        onTheme={(next) => setTheme(next)}
        onLogout={onLogout}
        tasks={tasks}
        pinnedTaskId={pinnedTask?.id ?? null}
        selectedStatuses={selectedStatuses}
        onChangeStatuses={setSelectedStatuses}
        onClearStatuses={() => setSelectedStatuses([])}
        busy={busy}
        onPin={handlePin}
        onComplete={handleComplete}
        onReopen={handleReopen}
      />

      <div className="workspace-surface" data-sidebar-open={sidebarOpen ? "true" : "false"}>
        <header className="relative z-20 shrink-0 border-b border-border/60 bg-background/85 pt-[env(safe-area-inset-top)] backdrop-blur">
          <div className="mx-auto flex h-14 w-full max-w-3xl items-center justify-between gap-2 px-3 sm:px-6">
            <div className="flex min-w-0 items-center gap-2.5">
              <button
                type="button"
                aria-label="Открыть меню"
                title="Меню"
                onClick={() => setSidebarOpen(true)}
                className="inline-flex size-11 shrink-0 items-center justify-center rounded-full border border-border/80 bg-card/70 text-foreground transition hover:bg-secondary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/40"
              >
                <MenuIcon />
              </button>
              <div className="min-w-0">
                <h1 className="truncate text-[15px] font-semibold tracking-tight">
                  Ассистент
                </h1>
                <div className="flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.1em] text-muted-foreground">
                  <span
                    aria-hidden="true"
                    className={`inline-block size-1.5 rounded-[1px] ${
                      statusActive ? "animate-pulse bg-primary" : "bg-emerald-500"
                    }`}
                  />
                  <span className="truncate">{statusText}</span>
                  {pendingCount > 0 ? (
                    <span className="rounded-sm bg-red-600 px-1 text-[9px] leading-4 text-white">
                      {pendingCount}
                    </span>
                  ) : null}
                </div>
              </div>
            </div>

            <div className="flex shrink-0 items-center gap-1 rounded-full border border-border/70 bg-card/70 p-1">
              <Button
                type="button"
                aria-label="Настройки"
                title="Настройки"
                onClick={handleOpenSettings}
                className={ICON_BUTTON_CLASS}
              >
                <SlidersIcon />
              </Button>
              <ThemeMenu />
            </div>
          </div>
        </header>

        <div className="relative z-10 flex min-h-0 flex-1 flex-col overflow-hidden">
          {!chat ? (
            <main className="flex flex-1 items-center justify-center gap-3 p-6">
              {loading ? (
                <>
                  <SpinLoader size={28} />
                  <span className="font-mono text-xs uppercase tracking-[0.14em] text-muted-foreground">
                    Загрузка…
                  </span>
                </>
              ) : (
                <Button
                  type="button"
                  className="inline-flex min-h-11 items-center rounded-lg border border-border bg-card px-4 py-2 text-sm text-foreground hover:bg-secondary"
                  onClick={() => void refresh()}
                >
                  Повторить загрузку
                </Button>
              )}
            </main>
          ) : (
            <div className="flex min-h-0 flex-1 flex-col" inert={voiceOpen}>
              <AnimatePresence initial={false} mode="wait">
              {showTaskView && pinnedTask ? (
                <motion.div
                  key="task-view"
                  initial={{ opacity: 0, x: 14 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -10 }}
                  transition={{ duration: 0.22, ease: [0.2, 0.8, 0.2, 1] }}
                  className="flex min-h-0 flex-1 flex-col"
                >
                  <ActiveTaskView
                    task={pinnedTask}
                    messages={chat.pinned_task_messages}
                    busy={busy}
                    onBack={() => setTaskViewOpen(false)}
                    onUnpin={handleUnpin}
                    onComplete={handleComplete}
                    onReopen={handleReopen}
                  />
                </motion.div>
              ) : (
                <motion.div
                  key="chat-view"
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: 14 }}
                  transition={{ duration: 0.22, ease: [0.2, 0.8, 0.2, 1] }}
                  className="flex min-h-0 flex-1 flex-col"
                >
                  <ChatPanel
                    chat={chat}
                    busy={busy}
                    sending={busyAction === "send"}
                    onSend={handleSend}
                    onReplyForm={handleReplyForm}
                    onCancelForm={handleCancelForm}
                    onReplyPermission={handleReplyPermission}
                    onOpenVoice={() => setVoiceOpen(true)}
                  />
                </motion.div>
              )}
              </AnimatePresence>
            </div>
          )}

          <VoiceControl open={voiceOpen} onOpenChange={setVoiceOpen} />
        </div>

        {sidebarOpen ? (
          <button
            type="button"
            aria-label="Закрыть меню"
            onClick={() => setSidebarOpen(false)}
            className="absolute inset-0 z-40 cursor-default bg-black/20"
          />
        ) : null}
      </div>

      {settingsOpen ? (
        <SettingsDialog onClose={() => setSettingsOpen(false)} />
      ) : null}

      <CommandPalette
        open={paletteOpen}
        onOpenChange={setPaletteOpen}
        actions={{
          onChat: handleChat,
          onTasks: () => {
            setSidebarOpen(true);
          },
          onOpenVoice: handleVoice,
          onOpenSettings: handleOpenSettings,
          onTheme: (next) => setTheme(next),
          onLogout,
        }}
      />
    </div>
  );
}
