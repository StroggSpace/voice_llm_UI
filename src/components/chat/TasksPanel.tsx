import { Button } from "@ui-sdk/react/button";
import { Toggle, ToggleGroup } from "@ui-sdk/react/toggle";
import type { TaskInfo, TaskStatus } from "../../lib/api";
import {
  BTN_SECONDARY,
  PANEL_CLASS,
  STATUS_CLASSES,
  STATUS_LABELS,
  formatTimestamp,
} from "./styles";

interface TasksPanelProps {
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

const STATUS_FILTERS: { value: TaskStatus; label: string }[] = [
  { value: "active", label: "Активные" },
  { value: "paused", label: "Пауза" },
  { value: "completed", label: "Завершённые" },
];

const FILTER_CHIP_CLASS =
  "h-auto rounded-full border border-border bg-card px-2.5 py-1 text-xs font-medium text-muted-foreground transition hover:bg-secondary data-pressed:border-primary data-pressed:bg-primary data-pressed:text-primary-foreground";

/** Список задач-сессий executor с фильтром по статусам и закреплением. */
export function TasksPanel({
  tasks,
  pinnedTaskId,
  selectedStatuses,
  onChangeStatuses,
  onClearStatuses,
  busy,
  onPin,
  onComplete,
  onReopen,
}: TasksPanelProps) {
  const hasFilter = selectedStatuses.length > 0;

  return (
    <section className={PANEL_CLASS}>
      <header className="flex flex-col gap-2.5 border-b border-border/70 px-4 py-3.5">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <h2 className="text-sm font-semibold">Задачи</h2>
            <span className="rounded-full bg-secondary px-1.5 py-0.5 text-[11px] font-medium text-muted-foreground">
              {tasks.length}
            </span>
          </div>
          {hasFilter ? (
            <button
              type="button"
              className="text-xs text-muted-foreground underline-offset-2 hover:text-foreground hover:underline"
              onClick={onClearStatuses}
            >
              Сбросить
            </button>
          ) : null}
        </div>
        <div className="flex flex-col gap-1.5">
          <div className="flex flex-wrap items-center gap-1.5">
            <Toggle
              pressed={!hasFilter}
              onPressedChange={() => onClearStatuses()}
              className={FILTER_CHIP_CLASS}
            >
              Все
            </Toggle>
            <ToggleGroup
              multiple
              aria-label="Фильтр задач по статусу"
              value={selectedStatuses}
              onValueChange={(value: string[]) =>
                onChangeStatuses(value as TaskStatus[])
              }
              className="flex flex-wrap gap-1.5"
            >
              {STATUS_FILTERS.map((filter) => (
                <Toggle
                  key={filter.value}
                  value={filter.value}
                  className={FILTER_CHIP_CLASS}
                >
                  {filter.label}
                </Toggle>
              ))}
            </ToggleGroup>
          </div>
        </div>
      </header>

      <div className="flex min-h-0 flex-1 flex-col gap-2 overflow-y-auto p-2.5">
        {tasks.length === 0 ? (
          <div className="flex flex-1 flex-col items-center justify-center gap-2 p-5 text-center">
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
                <path d="M9 11l3 3L22 4" />
                <path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11" />
              </svg>
            </div>
            <p className="text-sm text-muted-foreground">
              {hasFilter ? "Нет задач с выбранными статусами." : "Задач пока нет."}
            </p>
            <p className="text-xs text-muted-foreground/80">
              Задачи появляются, когда ассистент подключает исполнителя.
            </p>
          </div>
        ) : (
          tasks.map((task) => {
            const isPinned = task.id === pinnedTaskId;
            const statusLabel = STATUS_LABELS[task.status] ?? task.status;
            const statusClass = STATUS_CLASSES[task.status] ?? STATUS_CLASSES.active;
            return (
              <article
                key={task.id}
                className={`flex flex-col gap-2 rounded-xl border p-2.5 transition ${
                  isPinned
                    ? "border-primary/60 bg-accent/60 shadow-sm"
                    : "border-border/80 bg-background/40 hover:border-border hover:bg-secondary/40"
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <Button
                    type="button"
                    onClick={() => onPin(task.id)}
                    disabled={busy}
                    className="h-auto min-w-0 flex-1 justify-start whitespace-normal break-words rounded-none border-0 bg-transparent p-0 text-left text-sm font-medium leading-snug text-foreground hover:bg-transparent hover:text-primary"
                  >
                    {task.title}
                  </Button>
                  <span
                    className={`shrink-0 rounded-full px-2 py-0.5 text-[11px] font-medium ${statusClass}`}
                  >
                    {statusLabel}
                  </span>
                </div>
                <div className="flex items-center justify-between gap-2 text-[11px] text-muted-foreground">
                  <span>{formatTimestamp(task.updated ?? task.created)}</span>
                  {isPinned ? (
                    <span className="inline-flex items-center gap-1 text-primary">
                      <span className="size-1.5 rounded-full bg-primary" />
                      В чате
                    </span>
                  ) : null}
                </div>
                <div className="flex flex-wrap gap-1.5">
                  <Button
                    type="button"
                    className={`${BTN_SECONDARY} h-7 rounded-lg px-2 text-xs`}
                    disabled={busy}
                    onClick={() => onPin(task.id)}
                  >
                    {isPinned ? "Открыта" : "Закрепить"}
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
                      className={`${BTN_SECONDARY} h-7 rounded-lg px-2 text-xs`}
                      disabled={busy}
                      onClick={() => onComplete(task.id)}
                    >
                      Завершить
                    </Button>
                  )}
                </div>
              </article>
            );
          })
        )}
      </div>
    </section>
  );
}
