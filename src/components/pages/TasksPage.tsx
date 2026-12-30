import { AnimatePresence, motion } from "motion/react";
import { PAGE_VARIANTS } from "../../config/motion";
import type { ChatMessage, TaskInfo, TaskStatus } from "../../lib/api";
import { ActiveTaskView } from "../tasks/ActiveTaskView";
import { TasksPanel } from "../tasks/TasksPanel";
import { Screen, ScreenBody } from "../ui";

interface TasksPageProps {
  tasks: TaskInfo[];
  pinnedTask: TaskInfo | null;
  messages: ChatMessage[];
  showTaskView: boolean;
  selectedStatuses: TaskStatus[];
  onChangeStatuses: (statuses: TaskStatus[]) => void;
  onClearStatuses: () => void;
  busy: boolean;
  onPin: (taskId: string) => void;
  onComplete: (taskId: string) => void;
  onReopen: (taskId: string) => void;
  onBack: () => void;
  onUnpin: () => void;
}

function TasksListView({
  tasks,
  pinnedTaskId,
  selectedStatuses,
  onChangeStatuses,
  onClearStatuses,
  busy,
  onPin,
  onComplete,
  onReopen,
}: Omit<
  TasksPageProps,
  "pinnedTask" | "messages" | "showTaskView" | "onBack" | "onUnpin"
> & { pinnedTaskId: string | null }) {
  return (
    <motion.div
      key="tasks-list"
      variants={PAGE_VARIANTS}
      initial="hidden"
      animate="visible"
      exit="exit"
      className="flex min-h-0 flex-1 flex-col"
    >
      <Screen>
        <ScreenBody className="px-4 pb-4 pt-4 sm:px-6">
          <TasksPanel
            tasks={tasks}
            pinnedTaskId={pinnedTaskId}
            selectedStatuses={selectedStatuses}
            onChangeStatuses={onChangeStatuses}
            onClearStatuses={onClearStatuses}
            busy={busy}
            onPin={onPin}
            onComplete={onComplete}
            onReopen={onReopen}
          />
        </ScreenBody>
      </Screen>
    </motion.div>
  );
}

function ActiveTaskScreen({
  task,
  messages,
  busy,
  onBack,
  onUnpin,
  onComplete,
  onReopen,
}: Pick<TasksPageProps, "busy" | "onBack" | "onUnpin" | "onComplete" | "onReopen"> & {
  task: TaskInfo;
  messages: ChatMessage[];
}) {
  return (
    <motion.div
      variants={PAGE_VARIANTS}
      initial="hidden"
      animate="visible"
      exit="exit"
      className="flex min-h-0 flex-1 flex-col"
    >
      <ActiveTaskView
        task={task}
        messages={messages}
        busy={busy}
        onBack={onBack}
        onUnpin={onUnpin}
        onComplete={onComplete}
        onReopen={onReopen}
      />
    </motion.div>
  );
}

/** Страница задач: список с фильтрами или детальный экран активной задачи. */
export function TasksPage({
  tasks,
  pinnedTask,
  messages,
  showTaskView,
  selectedStatuses,
  onChangeStatuses,
  onClearStatuses,
  busy,
  onPin,
  onComplete,
  onReopen,
  onBack,
  onUnpin,
}: TasksPageProps) {
  const activeTask = showTaskView ? pinnedTask : null;

  return (
    <AnimatePresence initial={false} mode="wait">
      {activeTask ? (
        <ActiveTaskScreen
          key="tasks-active"
          task={activeTask}
          messages={messages}
          busy={busy}
          onBack={onBack}
          onUnpin={onUnpin}
          onComplete={onComplete}
          onReopen={onReopen}
        />
      ) : (
        <TasksListView
          key="tasks-list"
          tasks={tasks}
          pinnedTaskId={pinnedTask?.id ?? null}
          selectedStatuses={selectedStatuses}
          onChangeStatuses={onChangeStatuses}
          onClearStatuses={onClearStatuses}
          busy={busy}
          onPin={onPin}
          onComplete={onComplete}
          onReopen={onReopen}
        />
      )}
    </AnimatePresence>
  );
}
