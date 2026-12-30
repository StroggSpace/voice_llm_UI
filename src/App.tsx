import { lazy, Suspense } from "react";
import { WORKSPACE_COPY } from "./config/app";
import { useAuth, type AuthState } from "./hooks/useAuth";
import { useIOSKeyboardViewport } from "./hooks/useIOSKeyboardViewport";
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

interface AuthGateProps {
  auth: AuthState;
  onRetry: () => void;
  onLoginSuccess: () => void;
  onLogout: () => void | Promise<void>;
}

function AuthenticatedApp({ onLogout }: { onLogout: () => void | Promise<void> }) {
  return (
    <Suspense fallback={<LoadingState label={WORKSPACE_COPY.loading} />}>
      <AssistantApp onLogout={onLogout} />
    </Suspense>
  );
}

function AuthGate({ auth, onRetry, onLoginSuccess, onLogout }: AuthGateProps) {
  switch (auth.status) {
    case "loading":
      return <LoadingState label={WORKSPACE_COPY.loadingSession} />;
    case "error":
      return (
        <ErrorState
          title={WORKSPACE_COPY.loadErrorTitle}
          message={auth.message}
          onRetry={onRetry}
          retryLabel={WORKSPACE_COPY.retry}
        />
      );
    case "unauthenticated":
      return <LoginScreen onSuccess={onLoginSuccess} />;
    case "authenticated":
      return <AuthenticatedApp onLogout={onLogout} />;
  }
}

export default function App() {
  useNativeZoomLock();
  useIOSKeyboardViewport();
  const { auth, retry, handleLoginSuccess, handleLogout } = useAuth();

  return (
    <div className="flex h-full min-h-0 flex-col overflow-hidden bg-background text-foreground">
      <PwaStatus />
      <NotificationCenter />
      <AuthGate
        auth={auth}
        onRetry={retry}
        onLoginSuccess={handleLoginSuccess}
        onLogout={handleLogout}
      />
    </div>
  );
}
