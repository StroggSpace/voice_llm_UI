import { useCallback, useEffect, useRef, useState } from "react";
import { WORKSPACE_CONFIG } from "../config/app";
import { NOTIFICATION_COPY, NOTIFICATION_KEYS } from "../config/notifications";
import {
  fetchChat,
  fetchTasks,
  type ChatData,
  type TaskInfo,
  type TaskStatus,
} from "../lib/api";
import { dismissNotification, notify } from "../lib/notifications";
import { describeError } from "../lib/utils/errors";

export type RefreshWorkspace = () => Promise<void>;

interface UseAssistantDataOptions {
  onTaskFinished?: (task: TaskInfo, refresh: RefreshWorkspace) => void;
}

/** Опрос чата и задач, фильтр по статусам и уведомления о сетевых ошибках/завершении задач. */
export function useAssistantData({ onTaskFinished }: UseAssistantDataOptions = {}) {
  const [chat, setChat] = useState<ChatData | null>(null);
  const [tasks, setTasks] = useState<TaskInfo[]>([]);
  const [selectedStatuses, setSelectedStatuses] = useState<TaskStatus[]>([]);
  const [loading, setLoading] = useState(true);

  const outcomesRef = useRef<Map<string, string | null>>(new Map());
  const tasksInitializedRef = useRef(false);
  const mountedRef = useRef(true);
  const refreshRef = useRef<RefreshWorkspace>(async () => {});
  const lastPollErrorRef = useRef<string | null>(null);
  const onTaskFinishedRef = useRef(onTaskFinished);

  useEffect(() => {
    onTaskFinishedRef.current = onTaskFinished;
  }, [onTaskFinished]);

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
        onTaskFinishedRef.current?.(finished, () => refreshRef.current());
      }

      lastPollErrorRef.current = null;
      dismissNotification(NOTIFICATION_KEYS.network);
      setChat(chatData);
      setTasks(tasksData.tasks);
    } catch (err) {
      if (!mountedRef.current) return;
      const message = describeError(err);
      if (lastPollErrorRef.current !== message) {
        lastPollErrorRef.current = message;
        notify({
          key: NOTIFICATION_KEYS.network,
          kind: "network",
          severity: "error",
          title: NOTIFICATION_COPY.networkTitle,
          description: message,
          actions: [
            {
              label: NOTIFICATION_COPY.retry,
              onClick: () => {
                void refreshRef.current();
              },
            },
          ],
        });
      }
    } finally {
      if (mountedRef.current) setLoading(false);
    }
  }, [filterKey]);

  useEffect(() => {
    refreshRef.current = refresh;
  }, [refresh]);

  useEffect(() => {
    const initial = window.setTimeout(() => void refresh(), 0);
    const interval = window.setInterval(() => {
      if (document.visibilityState === "visible") {
        void refresh();
      }
    }, WORKSPACE_CONFIG.pollIntervalMs);
    return () => {
      window.clearTimeout(initial);
      window.clearInterval(interval);
    };
  }, [refresh]);

  const clearStatuses = useCallback(() => setSelectedStatuses([]), []);

  return {
    chat,
    tasks,
    selectedStatuses,
    setSelectedStatuses,
    clearStatuses,
    loading,
    refresh,
  };
}
