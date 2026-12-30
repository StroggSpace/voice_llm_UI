import { lazy, Suspense } from "react";
import { WORKSPACE_COPY } from "./config/app";
import { useAuth } from "./hooks/useAuth";
import { useMobileViewport } from "./hooks/useMobileViewport";
import { useNativeZoomLock } from "./hooks/useNativeZoomLock";
import { LoginScreen } from "./components/LoginScreen";
import { NotificationCenter } from "./components/NotificationCenter";
import { PwaStatus } from "./components/PwaStatus";
import { ErrorState, LoadingState } from "./components/ui";

// Рабочее пространство грузится после входа: экран логина остаётся лёгким,
// а PWA кеширует чанк для офлайна.
const AssistantApp = lazy(() =>
  import("./components/AssistantApp").then((module) => ({
    default: module.AssistantApp,
  })),
);

export default function App() {
  useMobileViewport();
  useNativeZoomLock();
  const { auth, retry, handleLoginSuccess, handleLogout } = useAuth();

  return (
    <div className="flex h-[var(--app-height,100dvh)] min-h-0 flex-col overflow-hidden bg-background text-foreground">
      <PwaStatus />
      <NotificationCenter />

      {auth.status === "loading" ? (
        <LoadingState label={WORKSPACE_COPY.loadingSession} />
      ) : null}

      {auth.status === "error" ? (
        <ErrorState
          title={WORKSPACE_COPY.loadErrorTitle}
          message={auth.message}
          onRetry={retry}
          retryLabel={WORKSPACE_COPY.retry}
        />
      ) : null}

      {auth.status === "unauthenticated" ? (
        <LoginScreen onSuccess={handleLoginSuccess} />
      ) : null}

      {auth.status === "authenticated" ? (
        <Suspense fallback={<LoadingState label={WORKSPACE_COPY.loading} />}>
          <AssistantApp onLogout={handleLogout} />
        </Suspense>
      ) : null}
    </div>
  );
}
