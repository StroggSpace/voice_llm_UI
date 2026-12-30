import type { TaskStatus } from "../lib/api";
import type { BadgeTone } from "./types";

export type { BadgeTone };

export interface TaskStatusMeta {
  label: string;
  filterLabel: string;
  tone: BadgeTone;
}

export const TASK_STATUS_META: Record<TaskStatus, TaskStatusMeta> = {
  active: { label: "Активна", filterLabel: "Активные", tone: "primary" },
  paused: { label: "Пауза", filterLabel: "Пауза", tone: "warning" },
  completed: { label: "Завершена", filterLabel: "Готово", tone: "success" },
};

export const TASK_STATUS_FILTERS: { value: TaskStatus; label: string }[] = (
  Object.keys(TASK_STATUS_META) as TaskStatus[]
).map((value) => ({ value, label: TASK_STATUS_META[value].filterLabel }));

export const TASKS_COPY = {
  section: "Задачи",
  filterAll: "Все",
  filterAriaLabel: "Фильтр задач по статусу",
  empty: "Задач пока нет",
  emptyFiltered: "Нет задач с фильтром",
  emptyHint: "Задачи появляются, когда ассистент подключает исполнителя.",
  activeMark: "АКТИВНАЯ",
  open: "Открыть",
  opened: "Открыта",
  complete: "Завершить",
  reopen: "Вернуть",
  taskFinishedTitle: "Фоновая задача завершена",
  taskFinishedAction: "Открыть",
} as const;
