import { useCallback, useEffect, useState } from "react";
import { fetchSession, logout } from "../lib/api";
import { dismissAllNotifications } from "../lib/notifications";
import { describeError } from "../lib/utils/errors";

export type AuthState =
  | { status: "loading" }
  | { status: "authenticated" }
  | { status: "unauthenticated" }
  | { status: "error"; message: string };

/** Сессия пользователя: проверка cookie, повтор, вход и выход. */
export function useAuth() {
  const [auth, setAuth] = useState<AuthState>({ status: "loading" });

  const applySession = useCallback((authenticated: boolean) => {
    setAuth({ status: authenticated ? "authenticated" : "unauthenticated" });
  }, []);

  const applySessionError = useCallback((error: unknown) => {
    setAuth({ status: "error", message: describeError(error) });
  }, []);

  const retry = useCallback(() => {
    setAuth({ status: "loading" });
    void fetchSession().then(applySession, applySessionError);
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

  const handleLoginSuccess = useCallback(() => {
    setAuth({ status: "authenticated" });
  }, []);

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

  return {
    auth,
    retry,
    handleLoginSuccess,
    handleLogout,
  };
}
