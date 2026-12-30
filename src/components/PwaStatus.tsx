import { useEffect, useState } from "react";
import { useRegisterSW } from "virtual:pwa-register/react";
import {
  Banner,
  BannerAction,
  BannerClose,
  BannerTitle,
} from "@pipecat-ai/voice-ui-kit";

/** Следим за online/offline без внешних зависимостей. */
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

/**
 * PWA-статусы поверх интерфейса:
 * - нет сети (деструктивный баннер);
 * - приложение готово к офлайн-работе;
 * - доступно обновление (применяется только по кнопке, не посреди разговора).
 */
export function PwaStatus() {
  const online = useOnlineStatus();
  const {
    offlineReady: [offlineReady, setOfflineReady],
    needRefresh: [needRefresh, setNeedRefresh],
    updateServiceWorker,
  } = useRegisterSW({
    onRegisterError(error) {
      console.error("SW registration failed", error);
    },
  });

  if (online && !offlineReady && !needRefresh) {
    return null;
  }

  return (
    <div className="flex shrink-0 flex-col gap-2 p-3 pb-0">
      {!online ? (
        <Banner variant="destructive" visible inset>
          <BannerTitle>Нет подключения к сети</BannerTitle>
        </Banner>
      ) : null}

      {offlineReady ? (
        <Banner visible inset onClose={() => setOfflineReady(false)}>
          <BannerTitle>Приложение готово к работе офлайн</BannerTitle>
          <BannerClose />
        </Banner>
      ) : null}

      {needRefresh ? (
        <Banner visible inset onClose={() => setNeedRefresh(false)}>
          <BannerTitle>Доступно обновление</BannerTitle>
          <BannerAction onClick={() => void updateServiceWorker(true)}>
            Обновить
          </BannerAction>
          <BannerClose />
        </Banner>
      ) : null}
    </div>
  );
}
