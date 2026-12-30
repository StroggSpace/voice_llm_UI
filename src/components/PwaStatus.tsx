import { useEffect, useState } from "react";
import { useRegisterSW } from "virtual:pwa-register/react";
import { dismissNotification, notify } from "../lib/notifications";

function useOnlineStatus(): boolean {
  const [online, setOnline] = useState(() =>
    typeof navigator === "undefined" ? true : navigator.onLine,
  );

  useEffect(() => {
    const handleOnline = () => setOnline(true);
    const handleOffline = () => setOnline(false);
    window.addEventListener("online", handleOnline);
    window.addEventListener("offline", handleOffline);
    return () => {
      window.removeEventListener("online", handleOnline);
      window.removeEventListener("offline", handleOffline);
    };
  }, []);

  return online;
}

/** Мост PWA/сети в единый центр уведомлений (сам ничего не рисует). */
export function PwaStatus() {
  const online = useOnlineStatus();
  const {
    needRefresh: [needRefresh, setNeedRefresh],
    updateServiceWorker,
  } = useRegisterSW({
    onRegisterError(error) {
      console.error("SW registration failed", error);
    },
  });

  useEffect(() => {
    if (!online) {
      notify({
        key: "pwa-offline",
        kind: "network",
        severity: "warning",
        title: "Нет подключения к сети",
        description: "Ассистент недоступен без интернета.",
        duration: null,
        dismissible: false,
      });
    } else {
      dismissNotification("pwa-offline");
    }
  }, [online]);

  useEffect(() => {
    if (needRefresh) {
      notify({
        key: "pwa-update",
        kind: "pwa",
        severity: "info",
        title: "Доступно обновление",
        description: "Новая версия интерфейса готова к установке.",
        duration: null,
        actions: [
          {
            label: "Обновить",
            onClick: () => {
              void updateServiceWorker(true);
              setNeedRefresh(false);
            },
          },
        ],
      });
    } else {
      dismissNotification("pwa-update");
    }
  }, [needRefresh, setNeedRefresh, updateServiceWorker]);

  return null;
}
