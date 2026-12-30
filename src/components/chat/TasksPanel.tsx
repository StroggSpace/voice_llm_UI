import { motion } from "motion/react";
import { Button } from "@ui-sdk/react/button";
import { Toggle, ToggleGroup } from "@ui-sdk/react/toggle";
import type { TaskInfo, TaskStatus } from "../../lib/api";
import {
  BTN_SECONDARY,
  PANEL_CLASS,
  SECTION_LABEL,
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
  "h-auto min-h-11 rounded-md border border-border/80 bg-transparent px-2.5 py-1 font-mono text-[10px] font-medium uppercase tracking-[0.08em] text-muted-foreground transition hover:bg-secondary data-pressed:border-primary data-pressed:bg-primary data-pressed:text-primary-foreground";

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
      <header className="flex flex-col gap-2.5 border-b border-border/80 px-4 py-3.5">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-baseline gap-2">
            <span className={SECTION_LABEL}>01 /</span>
            <h2 className="text-sm font-semibold tracking-tight">Задачи</h2>
            <span className="font-mono text-[10px] text-muted-foreground">
              [{String(tasks.length).padStart(2, "0")}]
            </span>
          </div>
          {hasFilter ? (
            <button
              type="button"
              className="font-mono text-[10px] uppercase tracking-wider text-muted-foreground underline-offset-2 hover:text-foreground hover:underline"
              onClick={onClearStatuses}
            >
              Сброс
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

      <div className="flex min-h-0 flex-1 flex-col gap-2 overflow-y-auto overscroll-contain p-2.5">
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
          tasks.map((task, index) => {
            const isPinned = task.id === pinnedTaskId;
            const statusLabel = STATUS_LABELS[task.status] ?? task.status;
            const statusClass = STATUS_CLASSES[task.status] ?? STATUS_CLASSES.active;
            return (
              <motion.article
                key={task.id}
                layout
                initial={{ opacity: 0, y: 4 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.18, ease: [0.2, 0.8, 0.2, 1] }}
                className={`flex flex-col gap-2 rounded-lg border p-2.5 transition ${
                  isPinned
                    ? "border-primary/50 bg-accent/50"
                    : "border-border/70 bg-background/30 hover:border-border hover:bg-secondary/30"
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
                    className={`shrink-0 rounded-md border px-1.5 py-0.5 font-mono text-[9px] uppercase tracking-wider ${statusClass}`}
                  >
                    {statusLabel}
                  </span>
                </div>
                <div className="flex items-center justify-between gap-2 font-mono text-[10px] text-muted-foreground">
                  <span>
                    {String(index + 1).padStart(2, "0")} / {formatTimestamp(task.updated ?? task.created)}
                  </span>
                  {isPinned ? (
                    <span className="inline-flex items-center gap-1 text-primary">
                      <span className="size-1.5 rounded-[1px] bg-primary" />
                      PIN
                    </span>
                  ) : null}
                </div>
                <div className="flex flex-wrap gap-1.5">
                  <Button
                    type="button"
                    className={`${BTN_SECONDARY} h-7 rounded-md px-2 text-xs`}
                    disabled={busy}
                    onClick={() => onPin(task.id)}
                  >
                    {isPinned ? "Открыта" : "Закрепить"}
                  </Button>
                  {task.completed ? (
                    <Button
                      type="button"
                      className={`${BTN_SECONDARY} h-7 rounded-md px-2 text-xs`}
                      disabled={busy}
                      onClick={() => onReopen(task.id)}
                    >
                      Вернуть
                    </Button>
                  ) : (
                    <Button
                      type="button"
                      className={`${BTN_SECONDARY} h-7 rounded-md px-2 text-xs`}
                      disabled={busy}
                      onClick={() => onComplete(task.id)}
                    >
                      Завершить
                    </Button>
                  )}
                </div>
              </motion.article>
            );
          })
        )}
      </div>
    </section>
  );
}
