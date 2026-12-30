import { lazy, Suspense, useCallback, useEffect, useRef } from "react";
import { AnimatePresence, motion } from "motion/react";
import { WORKSPACE_COPY } from "../config/app";
import { VOICE_COPY } from "../config/voice";
import type { AppPage } from "../config/navigation";
import { PAGE_VARIANTS } from "../config/motion";
import { NOTIFICATION_COPY, NOTIFICATION_KEYS } from "../config/notifications";
import { TASKS_COPY } from "../config/tasks";
import { useAssistantActions } from "../hooks/useAssistantActions";
import { useAssistantData } from "../hooks/useAssistantData";
import { useAssistantNavigation } from "../hooks/useAssistantNavigation";
import type { ChatData } from "../lib/api";
import { notify } from "../lib/notifications";
import { AppShell } from "./layout/AppShell";
import { ChatPage } from "./pages/ChatPage";
import { SettingsPage } from "./pages/SettingsPage";
import { TasksPage } from "./pages/TasksPage";
import { Sidebar } from "./Sidebar";
import { ErrorState, LoadingState } from "./ui";

// Голосовой стек (Pipecat + Voice UI Kit + WebSocket transport) грузится
// только при открытии страницы «Голос» — не входит в стартовый бандл.
const VoicePage = lazy(() =>
  import("./pages/VoicePage").then((module) => ({ default: module.VoicePage })),
);

type DataState = ReturnType<typeof useAssistantData>;
type ActionsState = ReturnType<typeof useAssistantActions>;
type NavigationState = ReturnType<typeof useAssistantNavigation>;

interface AssistantAppProps {
  onLogout: () => void | Promise<void>;
}

function WorkspaceFallback({
  loading,
  onRetry,
}: {
  loading: boolean;
  onRetry: () => void;
}) {
  if (loading) {
    return <LoadingState label={WORKSPACE_COPY.loading} className="flex-1" />;
  }
  return (
    <ErrorState
      title={WORKSPACE_COPY.loadErrorTitle}
      onRetry={onRetry}
      retryLabel={WORKSPACE_COPY.retryLoad}
      className="flex-1"
    />
  );
}

function TasksRoute({
  chat,
  data,
  actions,
  navigation,
  showTaskView,
}: {
  chat: ChatData;
  data: DataState;
  actions: ActionsState;
  navigation: NavigationState;
  showTaskView: boolean;
}) {
  return (
    <TasksPage
      tasks={data.tasks}
      pinnedTask={chat.pinned_task}
      messages={chat.pinned_task_messages}
      showTaskView={showTaskView}
      selectedStatuses={data.selectedStatuses}
      onChangeStatuses={data.setSelectedStatuses}
      onClearStatuses={data.clearStatuses}
      busy={actions.busy}
      onPin={(taskId) => void actions.pinTask(taskId)}
      onComplete={(taskId) => void actions.completeTask(taskId)}
      onReopen={(taskId) => void actions.reopenTask(taskId)}
      onBack={navigation.closeTaskView}
      onUnpin={() => void actions.unpinTask()}
    />
  );
}

function ChatRoute({
  chat,
  actions,
}: {
  chat: ChatData;
  actions: ActionsState;
}) {
  return (
    <ChatPage
      chat={chat}
      busy={actions.busy}
      sending={actions.busyAction === "send"}
      onSend={actions.send}
      onReplyForm={actions.replyToForm}
      onCancelForm={actions.cancelForm}
      onReplyPermission={actions.replyToPermission}
    />
  );
}

interface WorkspacePageProps {
  page: AppPage;
  chat: ChatData | null;
  showTaskView: boolean;
  data: DataState;
  actions: ActionsState;
  navigation: NavigationState;
}

function WorkspacePage({
  page,
  chat,
  showTaskView,
  data,
  actions,
  navigation,
}: WorkspacePageProps) {
  if (page === "voice") {
    return (
      <Suspense
        fallback={<LoadingState label={VOICE_COPY.loading} className="flex-1" />}
      >
        <VoicePage onLeave={navigation.openChat} />
      </Suspense>
    );
  }
  if (page === "settings") return <SettingsPage />;
  if (!chat) {
    return (
      <WorkspaceFallback loading={data.loading} onRetry={() => void data.refresh()} />
    );
  }
  if (page === "tasks") {
    return (
      <TasksRoute
        chat={chat}
        data={data}
        actions={actions}
        navigation={navigation}
        showTaskView={showTaskView}
      />
    );
  }
  return <ChatRoute chat={chat} actions={actions} />;
}

/** Рабочее пространство ассистента: сайдбар, активная страница и уведомления. */
export function AssistantApp({ onLogout }: AssistantAppProps) {
  const navigation = useAssistantNavigation();
  const actionsRef = useRef<ActionsState | null>(null);

  const handleTaskFinished = useCallback((task: { id: string; title: string }) => {
    notify({
      key: NOTIFICATION_KEYS.taskComplete(task.id),
      kind: "task",
      severity: "success",
      title: TASKS_COPY.taskFinishedTitle,
      description: task.title,
      duration: NOTIFICATION_COPY.taskFinishedDuration,
      actions: [
        {
          label: TASKS_COPY.taskFinishedAction,
          onClick: () => {
            void actionsRef.current?.openTaskFromNotification(task.id);
          },
        },
      ],
    });
  }, []);

  const data = useAssistantData({ onTaskFinished: handleTaskFinished });
  const actions = useAssistantActions({
    refresh: data.refresh,
    onTaskOpened: navigation.openTaskView,
    onTaskClosed: navigation.closeTaskView,
  });

  useEffect(() => {
    actionsRef.current = actions;
  }, [actions]);

  const pinnedTask = data.chat?.pinned_task ?? null;
  const showTaskView = navigation.taskViewOpen && pinnedTask !== null;

  return (
    <AppShell
      page={navigation.page}
      sidebarOpen={navigation.sidebarOpen}
      sidebarCollapsed={navigation.sidebarCollapsed}
      onOpenSidebar={navigation.openSidebar}
      onCloseSidebar={navigation.closeSidebar}
      onToggleSidebarCollapsed={navigation.toggleSidebarCollapsed}
      renderSidebar={(collapsed) => (
        <Sidebar
          page={navigation.page}
          tasksCount={data.tasks.length}
          collapsed={collapsed}
          onNavigate={navigation.openPage}
          onLogout={onLogout}
        />
      )}
    >
      <AnimatePresence initial={false} mode="wait">
        <motion.div
          key={navigation.page}
          variants={PAGE_VARIANTS}
          initial="hidden"
          animate="visible"
          exit="exit"
          className="flex min-h-0 flex-1 flex-col"
        >
          <WorkspacePage
            page={navigation.page}
            chat={data.chat}
            showTaskView={showTaskView}
            data={data}
            actions={actions}
            navigation={navigation}
          />
        </motion.div>
      </AnimatePresence>
    </AppShell>
  );
}
