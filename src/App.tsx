import { lazy, Suspense, useCallback, useEffect, useState } from "react";
import { Button, ErrorCard, SpinLoader } from "@pipecat-ai/voice-ui-kit";
import { LoginScreen } from "./components/LoginScreen";
import { NotificationCenter } from "./components/NotificationCenter";
import { PwaStatus } from "./components/PwaStatus";
import { fetchSession, logout } from "./lib/api";
import { dismissAllNotifications } from "./lib/notifications";
import { useMobileViewport } from "./lib/viewport";

// Рабочее пространство грузится после входа: экран логина остаётся лёгким,
// а PWA кеширует чанк для офлайна.
const AssistantApp = lazy(() =>
  import("./components/AssistantApp").then((module) => ({
    default: module.AssistantApp,
  })),
);

type AuthState =
  | { status: "loading" }
  | { status: "authenticated" }
  | { status: "unauthenticated" }
  | { status: "error"; message: string };

function describeError(error: unknown): string {
  if (error instanceof TypeError) {
    return "Нет связи с сервером. Проверьте подключение к сети.";
  }
  if (error instanceof Error && error.message) {
    return error.message;
  }
  return "Неизвестная ошибка";
}

export default function App() {
  useMobileViewport();
  const [auth, setAuth] = useState<AuthState>({ status: "loading" });

  const applySession = useCallback((authenticated: boolean) => {
    setAuth({ status: authenticated ? "authenticated" : "unauthenticated" });
  }, []);

  const applySessionError = useCallback((error: unknown) => {
    setAuth({ status: "error", message: describeError(error) });
  }, []);

  const retrySession = useCallback(() => {
    setAuth({ status: "loading" });
    fetchSession().then(applySession, applySessionError);
  }, [applySession, applySessionError]);

  useEffect(() => {
    let cancelled = false;
    fetchSession().then(
      (authenticated) => {
        if (!cancelled) applySession(authenticated);
      },
      (error: unknown) => {
        if (!cancelled) applySessionError(error);
      },
    );
    return () => {
      cancelled = true;
    };
  }, [applySession, applySessionError]);

  const handleLogout = useCallback(async () => {
    try {
      await logout();
    } catch (error) {
      console.error("Logout request failed", error);
    } finally {
      dismissAllNotifications();
      setAuth({ status: "unauthenticated" });
    }
  }, []);

  return (
    <div className="app-shell flex min-h-0 flex-col overflow-hidden bg-background text-foreground">
      <PwaStatus />
      <NotificationCenter />

      {auth.status === "loading" ? (
        <main className="flex flex-1 items-center justify-center gap-3">
          <SpinLoader size={28} />
          <span className="text-sm text-muted-foreground">Проверка сессии…</span>
        </main>
      ) : null}

      {auth.status === "error" ? (
        <main className="flex flex-1 items-center justify-center p-4">
          <ErrorCard title="Нет связи с сервером">
            <div className="flex flex-col gap-3">
              <p className="text-sm text-muted-foreground">{auth.message}</p>
              <Button onClick={retrySession}>Повторить</Button>
            </div>
          </ErrorCard>
        </main>
      ) : null}

      {auth.status === "unauthenticated" ? (
        <LoginScreen onSuccess={() => setAuth({ status: "authenticated" })} />
      ) : null}

      {auth.status === "authenticated" ? (
        <Suspense
          fallback={
            <main className="flex flex-1 items-center justify-center gap-3">
              <SpinLoader size={28} />
              <span className="text-sm text-muted-foreground">Загрузка…</span>
            </main>
          }
        >
          <AssistantApp onLogout={handleLogout} />
        </Suspense>
      ) : null}
    </div>
  );
}
