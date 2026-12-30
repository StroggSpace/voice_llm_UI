import { useEffect } from "react";
import { useRegisterSW } from "virtual:pwa-register/react";
import { NOTIFICATION_COPY, NOTIFICATION_KEYS } from "../config/notifications";
import { dismissNotification, notify } from "../lib/notifications";
import { useOnlineStatus } from "./useOnlineStatus";

/** Мост PWA/сети в единый центр уведомлений (сам ничего не рисует). */
export function usePwaNotifications(): void {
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
        key: NOTIFICATION_KEYS.pwaOffline,
        kind: "network",
        severity: "warning",
        title: NOTIFICATION_COPY.offlineTitle,
        description: NOTIFICATION_COPY.offlineDescription,
        duration: null,
        dismissible: false,
      });
    } else {
      dismissNotification(NOTIFICATION_KEYS.pwaOffline);
    }
  }, [online]);

  useEffect(() => {
    if (needRefresh) {
      notify({
        key: NOTIFICATION_KEYS.pwaUpdate,
        kind: "pwa",
        severity: "info",
        title: NOTIFICATION_COPY.updateTitle,
        description: NOTIFICATION_COPY.updateDescription,
        duration: null,
        actions: [
          {
            label: NOTIFICATION_COPY.updateAction,
            onClick: () => {
              void updateServiceWorker(true);
              setNeedRefresh(false);
            },
          },
        ],
      });
    } else {
      dismissNotification(NOTIFICATION_KEYS.pwaUpdate);
    }
  }, [needRefresh, setNeedRefresh, updateServiceWorker]);
}
