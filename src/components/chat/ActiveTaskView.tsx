import { Button } from "@ui-sdk/react/button";
import type { ChatMessage, TaskInfo } from "../../lib/api";
import { ChatMessageList } from "./ChatMessageList";
import {
  BTN_PRIMARY,
  BTN_SECONDARY,
  SECTION_LABEL,
  STATUS_CLASSES,
  STATUS_LABELS,
} from "./styles";

interface ActiveTaskViewProps {
  task: TaskInfo;
  messages: ChatMessage[];
  busy: boolean;
  onBack: () => void;
  onUnpin: () => void;
  onComplete: (taskId: string) => void;
  onReopen: (taskId: string) => void;
}

/** Экран активной задачи, выбранной из бокового меню. */
export function ActiveTaskView({
  task,
  messages,
  busy,
  onBack,
  onUnpin,
  onComplete,
  onReopen,
}: ActiveTaskViewProps) {
  const statusLabel = STATUS_LABELS[task.status] ?? task.status;
  const statusClass = STATUS_CLASSES[task.status] ?? STATUS_CLASSES.active;

  return (
    <section className="flex min-h-0 flex-1 flex-col">
      <div className="mx-auto w-full max-w-3xl shrink-0 px-4 pb-2 pt-3 sm:px-6">
        <div className="flex items-start gap-3">
          <button
            type="button"
            onClick={onBack}
            aria-label="Вернуться к диалогу"
            title="К диалогу"
            className="inline-flex size-11 shrink-0 items-center justify-center rounded-full border border-border/80 bg-card text-lg text-muted-foreground transition hover:bg-secondary hover:text-foreground"
          >
            ←
          </button>
          <div className="min-w-0 flex-1">
            <p className={SECTION_LABEL}>Активная задача</p>
            <h2 className="mt-1 break-words text-base font-semibold leading-snug tracking-tight">
              {task.title}
            </h2>
            <div className="mt-2 flex flex-wrap items-center gap-2">
              <span
                className={`rounded-md border px-1.5 py-0.5 font-mono text-[9px] uppercase tracking-wider ${statusClass}`}
              >
                {statusLabel}
              </span>
              <Button
                type="button"
                className={`${BTN_SECONDARY} min-h-10 rounded-lg px-3 py-1.5 text-xs`}
                disabled={busy}
                onClick={onUnpin}
              >
                Открепить
              </Button>
              {task.completed ? (
                <Button
                  type="button"
                  className={`${BTN_SECONDARY} min-h-10 rounded-lg px-3 py-1.5 text-xs`}
                  disabled={busy}
                  onClick={() => onReopen(task.id)}
                >
                  Вернуть в работу
                </Button>
              ) : (
                <Button
                  type="button"
                  className={`${BTN_PRIMARY} min-h-10 rounded-lg px-3 py-1.5 text-xs`}
                  disabled={busy}
                  onClick={() => onComplete(task.id)}
                >
                  Завершить задачу
                </Button>
              )}
            </div>
          </div>
        </div>
      </div>

      <div className="mx-auto flex min-h-0 w-full max-w-3xl flex-1 flex-col">
        <ChatMessageList
          messages={messages}
          empty={
            <div className="flex flex-col items-center gap-2">
              <div className="flex size-11 items-center justify-center rounded-xl border border-border/80 bg-card/60 text-muted-foreground">
                <svg
                  width="19"
                  height="19"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.75"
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
      </div>
    </section>
  );
}
