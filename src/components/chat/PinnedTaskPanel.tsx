import { Button } from "@ui-sdk/react/button";
import type { ChatMessage, TaskInfo } from "../../lib/api";
import { ChatMessageList } from "./ChatMessageList";
import {
  BTN_PRIMARY,
  BTN_SECONDARY,
  PANEL_CLASS,
  STATUS_CLASSES,
  STATUS_LABELS,
} from "./styles";

interface PinnedTaskPanelProps {
  task: TaskInfo;
  messages: ChatMessage[];
  busy: boolean;
  onUnpin: () => void;
  onComplete: (taskId: string) => void;
  onReopen: (taskId: string) => void;
}

/** Панель закреплённой за диалогом задачи: статус, сообщения, завершение. */
export function PinnedTaskPanel({
  task,
  messages,
  busy,
  onUnpin,
  onComplete,
  onReopen,
}: PinnedTaskPanelProps) {
  const statusLabel = STATUS_LABELS[task.status] ?? task.status;
  const statusClass = STATUS_CLASSES[task.status] ?? STATUS_CLASSES.active;

  return (
    <section className={PANEL_CLASS}>
      <header className="flex flex-col gap-2.5 border-b border-border/70 px-4 py-3.5">
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0">
            <p className="text-[11px] font-medium uppercase tracking-wider text-muted-foreground">
              Задача в диалоге
            </p>
            <h2 className="mt-1 break-words text-sm font-semibold leading-snug">
              {task.title}
            </h2>
          </div>
          <span
            className={`shrink-0 rounded-full px-2 py-0.5 text-[11px] font-medium ${statusClass}`}
          >
            {statusLabel}
          </span>
        </div>
        <div className="flex flex-wrap gap-1.5">
          <Button
            type="button"
            className={`${BTN_SECONDARY} h-7 rounded-lg px-2 text-xs`}
            disabled={busy}
            onClick={onUnpin}
          >
            Открепить
          </Button>
          {task.completed ? (
            <Button
              type="button"
              className={`${BTN_SECONDARY} h-7 rounded-lg px-2 text-xs`}
              disabled={busy}
              onClick={() => onReopen(task.id)}
            >
              Вернуть в работу
            </Button>
          ) : (
            <Button
              type="button"
              className={`${BTN_PRIMARY} h-7 rounded-lg px-2 text-xs`}
              disabled={busy}
              onClick={() => onComplete(task.id)}
            >
              Завершить задачу
            </Button>
          )}
        </div>
      </header>

      <ChatMessageList
        messages={messages}
        empty={
          <div className="flex flex-col items-center gap-2">
            <div className="flex size-10 items-center justify-center rounded-2xl bg-secondary text-muted-foreground">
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
                <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
              </svg>
            </div>
            <p className="max-w-xs text-center text-sm text-muted-foreground">
              Сообщений в задаче пока нет.
            </p>
          </div>
        }
      />
    </section>
  );
}
