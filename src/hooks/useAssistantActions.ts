import { useCallback, useEffect, useRef, useState } from "react";
import { NOTIFICATION_COPY, NOTIFICATION_KEYS } from "../config/notifications";
import {
  cancelForm,
  completeTask,
  pinTask,
  reopenTask,
  replyForm,
  replyPermission,
  sendChatMessage,
  unpinTask,
} from "../lib/api";
import { dismissNotification, notify } from "../lib/notifications";
import { describeError } from "../lib/utils/errors";
import type { RefreshWorkspace } from "./useAssistantData";

interface UseAssistantActionsOptions {
  refresh: RefreshWorkspace;
  onTaskOpened: () => void;
  onTaskClosed: () => void;
}

interface ActionRequest {
  key: string;
  failTitle: string;
  successKey: string;
  action: () => Promise<unknown>;
  onSuccess?: () => void;
}

/** Все мутации рабочего пространства с единым busy-состоянием и уведомлениями. */
export function useAssistantActions({
  refresh,
  onTaskOpened,
  onTaskClosed,
}: UseAssistantActionsOptions) {
  const [busyAction, setBusyAction] = useState<string | null>(null);
  const busyRef = useRef(false);
  const performRef = useRef<(request: ActionRequest) => Promise<boolean>>(
    async () => false,
  );

  const perform = useCallback(
    async (request: ActionRequest): Promise<boolean> => {
      if (busyRef.current) return false;
      busyRef.current = true;
      setBusyAction(request.key);
      try {
        await request.action();
        await refresh();
        dismissNotification(request.successKey);
        dismissNotification(NOTIFICATION_KEYS.actionError);
        request.onSuccess?.();
        return true;
      } catch (err) {
        notify({
          key: NOTIFICATION_KEYS.actionError,
          kind: "service",
          severity: "error",
          title: request.failTitle,
          description: describeError(err),
          actions: [
            {
              label: NOTIFICATION_COPY.retry,
              onClick: () => {
                void performRef.current(request);
              },
            },
          ],
        });
        return false;
      } finally {
        busyRef.current = false;
        setBusyAction(null);
      }
    },
    [refresh],
  );

  useEffect(() => {
    performRef.current = perform;
  }, [perform]);

  const send = useCallback(
    (text: string) =>
      perform({
        key: "send",
        failTitle: NOTIFICATION_COPY.sendErrorTitle,
        successKey: NOTIFICATION_KEYS.actionSend,
        action: () => sendChatMessage(text),
      }),
    [perform],
  );

  const replyToForm = useCallback(
    (formId: string, answer: Record<string, unknown>) =>
      perform({
        key: `form:${formId}`,
        failTitle: NOTIFICATION_COPY.formErrorTitle,
        successKey: NOTIFICATION_KEYS.actionForm,
        action: () => replyForm(formId, answer),
      }),
    [perform],
  );

  const cancelFormById = useCallback(
    async (formId: string): Promise<void> => {
      await perform({
        key: `cancel-form:${formId}`,
        failTitle: NOTIFICATION_COPY.actionErrorTitle,
        successKey: NOTIFICATION_KEYS.actionCancelForm,
        action: () => cancelForm(formId),
      });
    },
    [perform],
  );

  const replyToPermission = useCallback(
    (requestId: string, decision: "once" | "reject") =>
      perform({
        key: `perm:${requestId}`,
        failTitle: NOTIFICATION_COPY.permissionErrorTitle,
        successKey: NOTIFICATION_KEYS.actionPermission,
        action: () => replyPermission(requestId, decision),
      }),
    [perform],
  );

  const pin = useCallback(
    (taskId: string) =>
      perform({
        key: `pin:${taskId}`,
        failTitle: NOTIFICATION_COPY.actionErrorTitle,
        successKey: NOTIFICATION_KEYS.actionPin,
        action: () => pinTask(taskId),
        onSuccess: onTaskOpened,
      }),
    [perform, onTaskOpened],
  );

  const unpin = useCallback(
    () =>
      perform({
        key: "unpin",
        failTitle: NOTIFICATION_COPY.actionErrorTitle,
        successKey: NOTIFICATION_KEYS.actionUnpin,
        action: () => unpinTask(),
        onSuccess: onTaskClosed,
      }),
    [perform, onTaskClosed],
  );

  const complete = useCallback(
    (taskId: string) =>
      perform({
        key: `complete:${taskId}`,
        failTitle: NOTIFICATION_COPY.actionErrorTitle,
        successKey: NOTIFICATION_KEYS.actionComplete,
        action: () => completeTask(taskId),
      }),
    [perform],
  );

  const reopen = useCallback(
    (taskId: string) =>
      perform({
        key: `reopen:${taskId}`,
        failTitle: NOTIFICATION_COPY.actionErrorTitle,
        successKey: NOTIFICATION_KEYS.actionReopen,
        action: () => reopenTask(taskId),
      }),
    [perform],
  );

  const openTaskFromNotification = useCallback(
    (taskId: string) =>
      perform({
        key: `notification-task:${taskId}`,
        failTitle: NOTIFICATION_COPY.actionErrorTitle,
        successKey: NOTIFICATION_KEYS.actionPin,
        action: () => pinTask(taskId),
        onSuccess: onTaskOpened,
      }),
    [perform, onTaskOpened],
  );

  return {
    busy: busyAction !== null,
    busyAction,
    send,
    replyToForm,
    cancelForm: cancelFormById,
    replyToPermission,
    pinTask: pin,
    unpinTask: unpin,
    completeTask: complete,
    reopenTask: reopen,
    openTaskFromNotification,
  };
}
