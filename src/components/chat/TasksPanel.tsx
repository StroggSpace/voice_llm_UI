import type { TaskInfo, TaskStatus } from "../../lib/api";
import { CARD_CLASS, STATUS_CLASSES, STATUS_LABELS, formatTimestamp } from "./styles";

interface TasksPanelProps {
  tasks: TaskInfo[];
  pinnedTaskId: string | null;
  selectedStatuses: TaskStatus[];
  onToggleStatus: (status: TaskStatus) => void;
  onClearStatuses: () => void;
  busy: boolean;
  onPin: (taskId: string) => void;
  onComplete: (taskId: string) => void;
  onReopen: (taskId: string) => void;
}

const STATUS_FILTERS: { value: TaskStatus; label: string }[] = [
  { value: "active", label: "Активные" },
  { value: "paused", label: "Пауза" },
  { value: "completed", label: "Завершённые" },
];

/** Список задач-сессий executor с фильтром по статусам и закреплением. */
export function TasksPanel({
  tasks,
  pinnedTaskId,
  selectedStatuses,
  onToggleStatus,
  onClearStatuses,
  busy,
  onPin,
  onComplete,
  onReopen,
}: TasksPanelProps) {
  const hasFilter = selectedStatuses.length > 0;

  return (
    <section className={CARD_CLASS}>
      <header className="flex flex-col gap-2 border-b border-border px-4 py-3">
        <div className="flex items-center justify-between gap-2">
          <h2 className="text-sm font-semibold">
            Задачи
            {tasks.length > 0 ? (
              <span className="ml-1.5 text-xs font-normal text-muted-foreground">
                {tasks.length}
              </span>
            ) : null}
          </h2>
          {hasFilter ? (
            <button
              type="button"
              className="text-xs text-muted-foreground underline-offset-2 hover:underline"
              onClick={onClearStatuses}
            >
              Сбросить
            </button>
          ) : null}
        </div>
        <div className="flex flex-wrap gap-1.5" role="group" aria-label="Фильтр задач по статусу">
          <button
            type="button"
            aria-pressed={!hasFilter}
            onClick={onClearStatuses}
            className={`rounded-full border px-2.5 py-1 text-xs font-medium transition ${
              !hasFilter
                ? "border-primary bg-primary text-primary-foreground"
                : "border-border bg-card text-muted-foreground hover:bg-secondary"
            }`}
          >
            Все
          </button>
          {STATUS_FILTERS.map((filter) => {
            const active = selectedStatuses.includes(filter.value);
            return (
              <button
                key={filter.value}
                type="button"
                aria-pressed={active}
                onClick={() => onToggleStatus(filter.value)}
                className={`rounded-full border px-2.5 py-1 text-xs font-medium transition ${
                  active
                    ? "border-primary bg-primary text-primary-foreground"
                    : "border-border bg-card text-muted-foreground hover:bg-secondary"
                }`}
              >
                {filter.label}
              </button>
            );
          })}
        </div>
      </header>

      <div className="flex min-h-0 flex-1 flex-col gap-2 overflow-y-auto p-2.5">
        {tasks.length === 0 ? (
          <div className="flex flex-1 items-center justify-center p-4 text-center text-sm text-muted-foreground">
            {hasFilter ? "Нет задач с выбранными статусами." : "Задач пока нет."}
          </div>
        ) : (
          tasks.map((task) => {
            const isPinned = task.id === pinnedTaskId;
            const statusLabel = STATUS_LABELS[task.status] ?? task.status;
            const statusClass = STATUS_CLASSES[task.status] ?? STATUS_CLASSES.active;
            return (
              <div
                key={task.id}
                role="button"
                tabIndex={0}
                onClick={() => {
                  if (!busy) onPin(task.id);
                }}
                onKeyDown={(event) => {
                  if ((event.key === "Enter" || event.key === " ") && !busy) {
                    event.preventDefault();
                    onPin(task.id);
                  }
                }}
                className={`flex cursor-pointer flex-col gap-2 rounded-xl border p-2.5 transition ${
                  isPinned
                    ? "border-primary bg-accent/60"
                    : "border-border bg-card hover:bg-secondary/50"
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <p className="min-w-0 break-words text-sm font-medium leading-snug">
                    {task.title}
                  </p>
                  <span
                    className={`shrink-0 rounded-full px-2 py-0.5 text-[11px] font-medium ${statusClass}`}
                  >
                    {statusLabel}
                  </span>
                </div>
                <div className="flex items-center justify-between gap-2 text-[11px] text-muted-foreground">
                  <span>{formatTimestamp(task.updated ?? task.created)}</span>
                  {isPinned ? (
                    <span className="text-primary">Закреплена</span>
                  ) : null}
                </div>
                <div className="flex flex-wrap gap-1.5">
                  <button
                    type="button"
                    className="rounded-md border border-border px-2 py-1 text-xs font-medium text-foreground hover:bg-secondary disabled:opacity-50"
                    disabled={busy}
                    onClick={(event) => {
                      event.stopPropagation();
                      onPin(task.id);
                    }}
                  >
                    {isPinned ? "Открыта" : "Закрепить"}
                  </button>
                  {task.completed ? (
                    <button
                      type="button"
                      className="rounded-md border border-border px-2 py-1 text-xs font-medium text-foreground hover:bg-secondary disabled:opacity-50"
                      disabled={busy}
                      onClick={(event) => {
                        event.stopPropagation();
                        onReopen(task.id);
                      }}
                    >
                      Вернуть в работу
                    </button>
                  ) : (
                    <button
                      type="button"
                      className="rounded-md border border-border px-2 py-1 text-xs font-medium text-foreground hover:bg-secondary disabled:opacity-50"
                      disabled={busy}
                      onClick={(event) => {
                        event.stopPropagation();
                        onComplete(task.id);
                      }}
                    >
                      Завершить
                    </button>
                  )}
                </div>
              </div>
            );
          })
        )}
      </div>
    </section>
  );
}
