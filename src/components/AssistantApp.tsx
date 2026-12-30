import {
  startTransition,
  useCallback,
  useEffect,
  useRef,
  useState,
  ViewTransition,
} from "react";
import { SpinLoader, useTheme } from "@pipecat-ai/voice-ui-kit";
import { Button } from "@ui-sdk/react/button";
import { Tabs, TabsList, TabsTab } from "@ui-sdk/react/tabs";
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
import { CommandPalette } from "./CommandPalette";
import { SettingsDialog } from "./SettingsDialog";
import { ThemeMenu } from "./ThemeMenu";
import { VoiceControl } from "./voice/VoiceControl";
import { ChatPanel } from "./chat/ChatPanel";
import { PinnedTaskPanel } from "./chat/PinnedTaskPanel";
import { TasksPanel } from "./chat/TasksPanel";
import { BTN_SECONDARY, HEADER_ICON_BTN } from "./chat/styles";

interface AssistantAppProps {
  onLogout: () => void | Promise<void>;
}

type MobileView = "chat" | "tasks" | "task";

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

function SearchIcon() {
  return (
    <svg
      width="17"
      height="17"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <circle cx="11" cy="11" r="8" />
      <path d="m21 21-4.3-4.3" />
    </svg>
  );
}

function SettingsIcon() {
  return (
    <svg
      width="18"
      height="18"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <circle cx="12" cy="12" r="3" />
      <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09a1.65 1.65 0 0 0-1-1.51 1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09a1.65 1.65 0 0 0 1.51-1 1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33h.01a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82v.01a1.65 1.65 0 0 0 1.51 1H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1Z" />
    </svg>
  );
}

function LogoutIcon() {
  return (
    <svg
      width="17"
      height="17"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
      <path d="m16 17 5-5-5-5M21 12H9" />
    </svg>
  );
}

/** Единое рабочее пространство ассистента: диалог, задачи, голос, настройки. */
export function AssistantApp({ onLogout }: AssistantAppProps) {
  const { setTheme } = useTheme();
  const [chat, setChat] = useState<ChatData | null>(null);
  const [tasks, setTasks] = useState<TaskInfo[]>([]);
  const [selectedStatuses, setSelectedStatuses] = useState<TaskStatus[]>([]);
  const [loading, setLoading] = useState(true);
  const [busyAction, setBusyAction] = useState<string | null>(null);
  const [shortcut] = useState(readInitialShortcut);
  const [mobileView, setMobileView] = useState<MobileView>(() =>
    shortcut.tasks ? "tasks" : "chat",
  );
  const [settingsOpen, setSettingsOpen] = useState(shortcut.settings);
  const [paletteOpen, setPaletteOpen] = useState(false);
  const [voiceOpen, setVoiceOpen] = useState(shortcut.voice);
  const outcomesRef = useRef<Map<string, string | null>>(new Map());
  const tasksInitializedRef = useRef(false);
  const mountedRef = useRef(true);
  const refreshRef = useRef<() => Promise<void>>(async () => {});
  const transitionNextRef = useRef(false);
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
                setMobileView("task");
                transitionNextRef.current = true;
                await refreshRef.current();
              },
            },
          ],
        });
      }

      lastPollErrorRef.current = null;
      dismissNotification("assistant-network");
      const apply = () => {
        setChat(chatData);
        setTasks(tasksData.tasks);
      };
      if (transitionNextRef.current) {
        transitionNextRef.current = false;
        startTransition(apply);
      } else {
        apply();
      }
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
      window.history.replaceState(
        null,
        "",
        `${url.pathname}${url.search}${url.hash}`,
      );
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
  const activeMobileView: MobileView =
    mobileView === "task" && !pinnedTask ? "chat" : mobileView;

  const runAction = async (
    key: string,
    action: () => Promise<unknown>,
    withTransition = false,
  ): Promise<boolean> => {
    if (busyAction) return false;
    setBusyAction(key);
    try {
      await action();
      if (withTransition) transitionNextRef.current = true;
      await refresh();
      dismissNotification("action-error");
      return true;
    } catch (err) {
      transitionNextRef.current = false;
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
              void runAction(key, action, withTransition);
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
    void runAction(
      `pin:${taskId}`,
      async () => {
        await pinTask(taskId);
        setMobileView("task");
      },
      true,
    );
  };

  const handleUnpin = () => {
    void runAction(
      "unpin",
      async () => {
        await unpinTask();
        setMobileView("chat");
      },
      true,
    );
  };

  const handleComplete = (taskId: string) => {
    void runAction(`complete:${taskId}`, () => completeTask(taskId));
  };

  const handleReopen = (taskId: string) => {
    void runAction(`reopen:${taskId}`, () => reopenTask(taskId));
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
          : "На связи";
  const statusActive = Boolean(
    chat &&
      (chat.pending_forms.length > 0 ||
        chat.pending_permissions.length > 0 ||
        chat.running),
  );

  return (
    <div className="relative flex min-h-0 flex-1 flex-col overflow-hidden bg-background text-foreground">
      <div
        aria-hidden="true"
        className="blueprint-grid pointer-events-none absolute inset-x-0 top-0 h-[420px] opacity-70"
      />

      <header className="relative z-10 shrink-0 border-b border-border/80 bg-background/90 pt-[env(safe-area-inset-top)] backdrop-blur">
        <div className="mx-auto flex h-14 w-full max-w-[1440px] items-center justify-between gap-2 px-3 sm:px-4">
          <div className="flex min-w-0 items-center gap-2.5">
            <img
              src="/icons/icon-192.png"
              alt=""
              className="size-8 rounded-md border border-border/70"
            />
            <div className="min-w-0">
              <div className="flex items-baseline gap-2">
                <h1 className="truncate text-[15px] font-semibold tracking-tight">
                  Ассистент
                </h1>
                <span className="hidden font-mono text-[9px] uppercase tracking-[0.2em] text-muted-foreground sm:inline">
                  // SYS.01
                </span>
              </div>
              <div className="flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.1em] text-muted-foreground">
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

          <div className="flex shrink-0 items-center gap-1.5">
            <div className="hidden sm:block">
              <Button
                type="button"
                aria-label="Команды"
                title="Команды (⌘K)"
                onClick={() => setPaletteOpen(true)}
                className={HEADER_ICON_BTN}
              >
                <SearchIcon />
              </Button>
            </div>
            <VoiceControl open={voiceOpen} onOpenChange={setVoiceOpen} />
            <Button
              type="button"
              aria-label="Настройки"
              title="Настройки"
              onClick={() => setSettingsOpen(true)}
              className={HEADER_ICON_BTN}
            >
              <SettingsIcon />
            </Button>
            <ThemeMenu />
            <Button
              type="button"
              aria-label="Выйти"
              title="Выйти"
              onClick={() => void onLogout()}
              className="relative inline-flex h-11 w-auto shrink-0 items-center justify-center gap-1.5 rounded-lg border border-border/80 bg-card px-2.5 text-muted-foreground transition hover:border-border hover:bg-secondary hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/40"
            >
              <LogoutIcon />
              <span className="hidden text-xs font-medium md:inline">Выйти</span>
            </Button>
          </div>
        </div>
      </header>

      <div className="relative z-10 flex min-h-0 flex-1 flex-col">
        {chat ? (
          <div className="mx-auto w-full max-w-[1440px] px-3 pt-3 sm:px-4 lg:hidden">
            <Tabs
              value={activeMobileView}
              onValueChange={(value: string | null) => {
                if (value === "chat" || value === "tasks" || value === "task") {
                  setMobileView(value);
                }
              }}
            >
              <TabsList
                aria-label="Разделы ассистента"
                className="grid w-full grid-cols-3 gap-1 rounded-lg border border-border/80 bg-card p-1"
              >
                <TabsTab
                  value="chat"
                  className="inline-flex min-h-11 items-center justify-center gap-1.5 rounded-md border-0 bg-transparent px-2 py-2 font-mono text-[10px] font-medium uppercase tracking-[0.1em] text-muted-foreground data-selected:bg-primary data-selected:text-primary-foreground"
                >
                  Диалог
                  {pendingCount > 0 ? (
                    <span className="rounded-sm bg-red-600 px-1 text-[9px] leading-4 text-white">
                      {pendingCount}
                    </span>
                  ) : null}
                </TabsTab>
                <TabsTab
                  value="tasks"
                  className="inline-flex min-h-11 items-center justify-center gap-1.5 rounded-md border-0 bg-transparent px-2 py-2 font-mono text-[10px] font-medium uppercase tracking-[0.1em] text-muted-foreground data-selected:bg-primary data-selected:text-primary-foreground"
                >
                  Задачи
                  {tasks.length > 0 ? (
                    <span className="text-[9px] opacity-80">{tasks.length}</span>
                  ) : null}
                </TabsTab>
                <TabsTab
                  value="task"
                  disabled={!pinnedTask}
                  className="inline-flex min-h-11 items-center justify-center rounded-md border-0 bg-transparent px-2 py-2 font-mono text-[10px] font-medium uppercase tracking-[0.1em] text-muted-foreground data-disabled:opacity-40 data-selected:bg-primary data-selected:text-primary-foreground"
                >
                  Задача
                </TabsTab>
              </TabsList>
            </Tabs>
          </div>
        ) : null}

        {!chat ? (
          <main className="flex flex-1 items-center justify-center gap-3 p-6">
            {loading ? (
              <>
                <SpinLoader size={28} />
                <span className="text-sm text-muted-foreground">Загрузка…</span>
              </>
            ) : (
              <Button
                type="button"
                className={BTN_SECONDARY}
                onClick={() => void refresh()}
              >
                Повторить загрузку
              </Button>
            )}
          </main>
        ) : (
          <main
            className={`mx-auto grid min-h-0 w-full max-w-[1440px] flex-1 gap-3 px-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] pt-3 sm:px-4 lg:grid ${
              pinnedTask
                ? "lg:grid-cols-[290px_minmax(0,1fr)_330px]"
                : "lg:grid-cols-[290px_minmax(0,1fr)]"
            }`}
          >
            <div
              className={`${
                activeMobileView === "tasks" ? "flex" : "hidden"
              } min-h-0 flex-1 flex-col lg:flex`}
            >
              <TasksPanel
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
            </div>

            <div
              className={`${
                activeMobileView === "chat" ? "flex" : "hidden"
              } min-h-0 flex-1 flex-col lg:flex`}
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
            </div>

            {pinnedTask ? (
              <ViewTransition
                name="pinned-task-panel"
                default="none"
                enter="vt-panel-in"
                exit="vt-panel-out"
              >
                <div
                  className={`${
                    activeMobileView === "task" ? "flex" : "hidden"
                  } min-h-0 flex-1 flex-col lg:flex`}
                >
                  <PinnedTaskPanel
                    task={pinnedTask}
                    messages={chat.pinned_task_messages}
                    busy={busy}
                    onUnpin={handleUnpin}
                    onComplete={handleComplete}
                    onReopen={handleReopen}
                  />
                </div>
              </ViewTransition>
            ) : null}
          </main>
        )}
      </div>

      {settingsOpen ? (
        <SettingsDialog onClose={() => setSettingsOpen(false)} />
      ) : null}

      <CommandPalette
        open={paletteOpen}
        onOpenChange={setPaletteOpen}
        actions={{
          onChat: () => setMobileView("chat"),
          onTasks: () => setMobileView("tasks"),
          onOpenVoice: () => setVoiceOpen(true),
          onOpenSettings: () => setSettingsOpen(true),
          onTheme: (theme) => setTheme(theme),
          onLogout,
        }}
      />
    </div>
  );
}
