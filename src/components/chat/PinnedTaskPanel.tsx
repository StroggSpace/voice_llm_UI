import type { ChatMessage, TaskInfo } from "../../lib/api";
import { ChatMessageList } from "./ChatMessageList";
import { BTN_SECONDARY, CARD_CLASS, STATUS_CLASSES, STATUS_LABELS } from "./styles";

interface PinnedTaskPanelProps {
  task: TaskInfo;
  messages: ChatMessage[];
  busy: boolean;
  onUnpin: () => void;
  onComplete: (taskId: string) => void;
  onReopen: (taskId: string) => void;
}

/** Панель закреплённой за чатом задачи: статус, сообщения, завершение. */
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
    <section className={CARD_CLASS}>
      <header className="flex flex-col gap-2 border-b border-border px-4 py-3">
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0">
            <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
              Задача в чате
            </p>
            <h2 className="mt-0.5 break-words text-sm font-semibold leading-snug">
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
          <button
            type="button"
            className="rounded-md border border-border px-2 py-1 text-xs font-medium hover:bg-secondary disabled:opacity-50"
            disabled={busy}
            onClick={onUnpin}
          >
            Открепить
          </button>
          {task.completed ? (
            <button
              type="button"
              className="rounded-md border border-border px-2 py-1 text-xs font-medium hover:bg-secondary disabled:opacity-50"
              disabled={busy}
              onClick={() => onReopen(task.id)}
            >
              Вернуть в работу
            </button>
          ) : (
            <button
              type="button"
              className={BTN_SECONDARY}
              disabled={busy}
              onClick={() => onComplete(task.id)}
            >
              Завершить задачу
            </button>
          )}
        </div>
      </header>

      <ChatMessageList
        messages={messages}
        empty={
          <p className="max-w-xs text-center">
            Сообщений в задаче пока нет.
          </p>
        }
      />
    </section>
  );
}
