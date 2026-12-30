import { useEffect } from "react";

/** Не давать экрану гаснуть во время активной голосовой сессии. */
export function useWakeLock(enabled: boolean): void {
  useEffect(() => {
    if (!enabled) return;
    let sentinel: WakeLockSentinel | null = null;
    let disposed = false;

    const acquire = async () => {
      if (disposed || document.visibilityState !== "visible" || !("wakeLock" in navigator)) {
        return;
      }
      try {
        sentinel = await navigator.wakeLock.request("screen");
      } catch {
        // wake lock может быть запрещён политикой/энергосбережением
      }
    };

    const handleVisibility = () => {
      if (document.visibilityState === "visible") {
        void acquire();
      }
    };

    void acquire();
    document.addEventListener("visibilitychange", handleVisibility);
    return () => {
      disposed = true;
      document.removeEventListener("visibilitychange", handleVisibility);
      void sentinel?.release().catch(() => undefined);
    };
  }, [enabled]);
}
