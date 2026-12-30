import { useCallback, useEffect, useRef, useState } from "react";
import { SpinLoader } from "@pipecat-ai/voice-ui-kit";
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
import { SettingsDialog } from "./SettingsDialog";
import { ThemeMenu } from "./ThemeMenu";
import { ChatPanel } from "./chat/ChatPanel";
import { PinnedTaskPanel } from "./chat/PinnedTaskPanel";
import { TasksPanel } from "./chat/TasksPanel";
import { BTN_SECONDARY } from "./chat/styles";

interface ChatAppProps {
  onLogout: () => void | Promise<void>;
  onSwitchMode: () => void;
}

function describeError(error: unknown): string {
  if (error instanceof ApiError) return error.message;
  if (error instanceof TypeError) {
    return "Нет связи с сервером. Проверьте подключение к сети.";
  }
  if (error instanceof Error && error.message) return error.message;
  return "Неизвестная ошибка";
}

type MobileTab = "chat" | "tasks" | "task";

/** Текстовый режим: общий чат, задачи-исполнители, формы и подтверждения. */
export function ChatApp({ onLogout, onSwitchMode }: ChatAppProps) {
  const [chat, setChat] = useState<ChatData | null>(null);
  const [tasks, setTasks] = useState<TaskInfo[]>([]);
  const [selectedStatuses, setSelectedStatuses] = useState<TaskStatus[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);
  const [busyAction, setBusyAction] = useState<string | null>(null);
  const [mobileTab, setMobileTab] = useState<MobileTab>("chat");
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [notice, setNotice] = useState<TaskInfo | null>(null);
  const outcomesRef = useRef<Map<string, string | null>>(new Map());
  const tasksInitializedRef = useRef(false);
  const mountedRef = useRef(true);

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

      // Уведомление о фоновой задаче, завершившейся между опросами.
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
      if (finished) setNotice(finished);

      setChat(chatData);
      setTasks(tasksData.tasks);
      setError(null);
    } catch (err) {
      if (mountedRef.current) setError(describeError(err));
    } finally {
      if (mountedRef.current) setLoading(false);
    }
  }, [filterKey]);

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

  const pinnedTask = chat?.pinned_task ?? null;
  const activeTab: MobileTab = mobileTab === "task" && !pinnedTask ? "chat" : mobileTab;

  const runAction = async (key: string, action: () => Promise<unknown>): Promise<boolean> => {
    if (busyAction) return false;
    setBusyAction(key);
    setActionError(null);
    try {
      await action();
      await refresh();
      return true;
    } catch (err) {
      setActionError(describeError(err));
      return false;
    } finally {
      setBusyAction(null);
    }
  };

  const handleSend = async (text: string): Promise<boolean> => {
    if (busyAction) return false;
    setBusyAction("send");
    setActionError(null);
    try {
      await sendChatMessage(text);
      await refresh();
      return true;
    } catch (err) {
      setActionError(describeError(err));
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
    setActionError(null);
    try {
      await replyForm(formId, answer);
      await refresh();
      return true;
    } catch (err) {
      setActionError(describeError(err));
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
    setActionError(null);
    try {
      await replyPermission(requestId, decision);
      await refresh();
      return true;
    } catch (err) {
      setActionError(describeError(err));
      return false;
    } finally {
      setBusyAction(null);
    }
  };

  const handlePin = (taskId: string) => {
    void runAction(`pin:${taskId}`, async () => {
      await pinTask(taskId);
      setMobileTab("task");
    });
  };

  const handleUnpin = () => {
    void runAction("unpin", async () => {
      await unpinTask();
      setMobileTab("chat");
    });
  };

  const handleComplete = (taskId: string) => {
    void runAction(`complete:${taskId}`, () => completeTask(taskId));
  };

  const handleReopen = (taskId: string) => {
    void runAction(`reopen:${taskId}`, () => reopenTask(taskId));
  };

  const handleToggleStatus = (status: TaskStatus) => {
    setSelectedStatuses((prev) =>
      prev.includes(status) ? prev.filter((item) => item !== status) : [...prev, status],
    );
  };

  const handleClearStatuses = () => setSelectedStatuses([]);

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
    chat && (chat.pending_forms.length > 0 || chat.pending_permissions.length > 0 || chat.running),
  );
  const displayError = actionError ?? error;
  const dismissError = () => {
    setActionError(null);
    setError(null);
  };

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <header className="mx-auto flex w-full max-w-7xl items-center justify-between gap-3 px-4 pb-3 pt-[max(0.75rem,env(safe-area-inset-top))]">
        <div className="flex min-w-0 items-center gap-3">
          <img src="/icons/icon-192.png" alt="" className="size-9 rounded-xl" />
          <div className="min-w-0">
            <h1 className="truncate text-base font-semibold">Голосовой ассистент</h1>
            <div className="flex items-center gap-2 text-xs text-muted-foreground">
              <span
                aria-hidden="true"
                className={`inline-block size-2.5 rounded-full ${
                  statusActive ? "animate-pulse bg-primary" : "bg-muted-foreground/50"
                }`}
              />
              <span className="truncate">{statusText}</span>
            </div>
          </div>
        </div>
        <div className="flex shrink-0 items-center gap-1">
          <button
            type="button"
            aria-label="Настройки"
            title="Настройки"
            className="rounded-lg p-2 text-muted-foreground transition hover:bg-secondary hover:text-foreground"
            onClick={() => setSettingsOpen(true)}
          >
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
          </button>
          <button type="button" className={BTN_SECONDARY} onClick={onSwitchMode}>
            <svg
              width="16"
              height="16"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="M12 2a3 3 0 0 0-3 3v7a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3Z" />
              <path d="M19 10v2a7 7 0 0 1-14 0v-2M12 19v3" />
            </svg>
            Голос
          </button>
          <ThemeMenu />
          <button
            type="button"
            className="rounded-lg px-2.5 py-1.5 text-sm text-muted-foreground transition hover:bg-secondary hover:text-foreground"
            onClick={() => void onLogout()}
          >
            Выйти
          </button>
        </div>
      </header>

      {displayError ? (
        <div className="mx-auto w-full max-w-7xl px-4 pb-2">
          <div
            role="alert"
            className="flex items-center justify-between gap-3 rounded-xl border border-red-300 bg-red-50 px-3 py-2 text-sm text-red-800 dark:border-red-900 dark:bg-red-950/40 dark:text-red-200"
          >
            <span className="min-w-0 break-words">{displayError}</span>
            <div className="flex shrink-0 items-center gap-2">
              <button
                type="button"
                className="rounded-md border border-current px-2 py-0.5 text-xs font-medium"
                onClick={() => void refresh()}
              >
                Повторить
              </button>
              <button
                type="button"
                aria-label="Скрыть сообщение об ошибке"
                className="px-1 text-base leading-none"
                onClick={dismissError}
              >
                ×
              </button>
            </div>
          </div>
        </div>
      ) : null}

      {notice ? (
        <div className="mx-auto w-full max-w-7xl px-4 pb-2">
          <div className="flex items-center justify-between gap-3 rounded-xl border border-primary/30 bg-accent px-3 py-2 text-sm text-accent-foreground">
            <span className="min-w-0 break-words">
              Фоновая задача завершена: «{notice.title}»
            </span>
            <div className="flex shrink-0 items-center gap-2">
              <button
                type="button"
                className="rounded-md bg-primary px-2 py-0.5 text-xs font-medium text-primary-foreground"
                onClick={() => {
                  const taskId = notice.id;
                  setNotice(null);
                  handlePin(taskId);
                }}
              >
                Открыть
              </button>
              <button
                type="button"
                aria-label="Скрыть уведомление"
                className="px-1 text-base leading-none"
                onClick={() => setNotice(null)}
              >
                ×
              </button>
            </div>
          </div>
        </div>
      ) : null}

      {chat ? (
        <div className="mx-auto flex w-full max-w-7xl gap-1.5 px-4 pb-2 lg:hidden" role="tablist">
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === "chat"}
            onClick={() => setMobileTab("chat")}
            className={`flex flex-1 items-center justify-center gap-1.5 rounded-lg border px-3 py-1.5 text-sm font-medium transition ${
              activeTab === "chat"
                ? "border-primary bg-primary text-primary-foreground"
                : "border-border bg-card text-muted-foreground"
            }`}
          >
            Чат
            {pendingCount > 0 ? (
              <span className="rounded-full bg-red-600 px-1.5 text-[11px] text-white">
                {pendingCount}
              </span>
            ) : null}
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === "tasks"}
            onClick={() => setMobileTab("tasks")}
            className={`flex-1 rounded-lg border px-3 py-1.5 text-sm font-medium transition ${
              activeTab === "tasks"
                ? "border-primary bg-primary text-primary-foreground"
                : "border-border bg-card text-muted-foreground"
            }`}
          >
            Задачи{tasks.length > 0 ? ` (${tasks.length})` : ""}
          </button>
          {pinnedTask ? (
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === "task"}
              onClick={() => setMobileTab("task")}
              className={`flex-1 rounded-lg border px-3 py-1.5 text-sm font-medium transition ${
                activeTab === "task"
                  ? "border-primary bg-primary text-primary-foreground"
                  : "border-border bg-card text-muted-foreground"
              }`}
            >
              Задача
            </button>
          ) : null}
        </div>
      ) : null}

      {!chat ? (
        <main className="flex flex-1 items-center justify-center gap-3 p-6">
          {loading ? (
            <>
              <SpinLoader size={28} />
              <span className="text-sm text-muted-foreground">Загрузка чата…</span>
            </>
          ) : (
            <button type="button" className={BTN_SECONDARY} onClick={() => void refresh()}>
              Повторить загрузку
            </button>
          )}
        </main>
      ) : (
        <main
          className={`mx-auto grid min-h-0 w-full max-w-7xl flex-1 gap-3 px-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] lg:grid ${
            pinnedTask
              ? "lg:grid-cols-[280px_minmax(0,1fr)_320px]"
              : "lg:grid-cols-[300px_minmax(0,1fr)]"
          }`}
        >
          <div
            className={`${
              activeTab === "tasks" ? "flex" : "hidden"
            } min-h-0 flex-1 flex-col lg:flex`}
          >
            <TasksPanel
              tasks={tasks}
              pinnedTaskId={pinnedTask?.id ?? null}
              selectedStatuses={selectedStatuses}
              onToggleStatus={handleToggleStatus}
              onClearStatuses={handleClearStatuses}
              busy={busy}
              onPin={handlePin}
              onComplete={handleComplete}
              onReopen={handleReopen}
            />
          </div>

          <div
            className={`${
              activeTab === "chat" ? "flex" : "hidden"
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
            />
          </div>

          {pinnedTask ? (
            <div
              className={`${
                activeTab === "task" ? "flex" : "hidden"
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
          ) : null}
        </main>
      )}
      {settingsOpen ? <SettingsDialog onClose={() => setSettingsOpen(false)} /> : null}
    </div>
  );
}
