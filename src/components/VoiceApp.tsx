import { useState } from "react";
import type { APIRequest, PipecatClient, PipecatClientOptions } from "@pipecat-ai/client-js";
import {
  Banner,
  BannerAction,
  BannerTitle,
  Button,
  Card,
  ConnectButton,
  type ConnectButtonStateContent,
  ControlBar,
  Conversation,
  LED,
  PipecatAppBase,
  SpinLoader,
  TranscriptOverlay,
  UserAudioControl,
  VoiceVisualizer,
  usePipecatConnectionState,
  usePipecatConversation,
} from "@pipecat-ai/voice-ui-kit";
import { SettingsDialog } from "./SettingsDialog";
import { ThemeMenu } from "./ThemeMenu";

interface VoiceAppProps {
  onLogout: () => void | Promise<void>;
  onSwitchMode: () => void;
}

// Константы вынесены на уровень модуля: PipecatAppBase пересоздаёт клиент
// при изменении ссылок на пропсы, поэтому они должны быть стабильными.
const CLIENT_OPTIONS: Partial<PipecatClientOptions> = {
  enableMic: true,
  enableCam: false,
};

const START_BOT: APIRequest = {
  endpoint: "/api/ws-ticket",
  requestData: {},
};

const CONNECT_LABELS: ConnectButtonStateContent = {
  disconnected: { children: "Подключиться", variant: "active" },
  initialized: { children: "Подключиться", variant: "active" },
  initializing: { children: "Инициализация…", variant: "secondary" },
  authenticating: { children: "Подключение…", variant: "secondary" },
  authenticated: { children: "Подключение…", variant: "secondary" },
  connecting: { children: "Подключение…", variant: "secondary" },
  connected: { children: "Подключение…", variant: "secondary" },
  ready: { children: "Отключиться", variant: "destructive" },
  disconnecting: { children: "Отключение…", variant: "secondary" },
  error: { children: "Ошибка", variant: "destructive" },
};

interface VoiceScreenProps {
  client: PipecatClient;
  handleConnect?: () => void | Promise<void>;
  handleDisconnect?: () => void | Promise<void>;
  error: string | null;
  onLogout: () => void | Promise<void>;
  onSwitchMode: () => void;
}

function VoiceScreen({
  client,
  handleConnect,
  handleDisconnect,
  error,
  onLogout,
  onSwitchMode,
}: VoiceScreenProps) {
  const { isConnected, isConnecting } = usePipecatConnectionState();
  const { messages } = usePipecatConversation();
  const [localError, setLocalError] = useState<string | null>(null);
  const [settingsOpen, setSettingsOpen] = useState(false);

  const shownError = error ?? localError;
  const statusText = isConnected
    ? "На связи"
    : isConnecting
      ? "Подключение…"
      : "Не подключено";

  const connect = async () => {
    setLocalError(null);
    try {
      if (client.needsInit()) {
        await client.initDevices();
      }
    } catch {
      setLocalError("Не удалось получить доступ к микрофону. Разрешите доступ в браузере.");
      return;
    }
    await handleConnect?.();
  };

  const disconnect = async () => {
    setLocalError(null);
    await handleDisconnect?.();
  };

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <header className="mx-auto flex w-full max-w-6xl items-center justify-between gap-3 px-4 pb-3 pt-[max(0.75rem,env(safe-area-inset-top))]">
        <div className="flex min-w-0 items-center gap-3">
          <img src="/icons/icon-192.png" alt="" className="size-9 rounded-xl" />
          <div className="min-w-0">
            <h1 className="truncate text-base font-semibold">Голосовой ассистент</h1>
            <div className="flex items-center gap-2 text-xs text-muted-foreground">
              <LED
                on={isConnected}
                blinking={isConnecting}
                className="size-2.5 rounded-full"
                classNames={{ on: "bg-active", off: "bg-muted-foreground" }}
              />
              <span>{statusText}</span>
            </div>
          </div>
        </div>
        <div className="flex shrink-0 items-center gap-1">
          <Button
            variant="ghost"
            size="sm"
            isIcon
            aria-label="Настройки"
            onClick={() => setSettingsOpen(true)}
          >
            <svg
              width="18"
              height="18"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <circle cx="12" cy="12" r="3" />
              <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09a1.65 1.65 0 0 0-1-1.51 1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09a1.65 1.65 0 0 0 1.51-1 1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33h.01a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82v.01a1.65 1.65 0 0 0 1.51 1H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1Z" />
            </svg>
          </Button>
          <Button variant="ghost" size="sm" onClick={onSwitchMode}>
            Чат
          </Button>
          <ThemeMenu />
          <Button variant="ghost" size="sm" onClick={() => void onLogout()}>
            Выйти
          </Button>
        </div>
      </header>

      {shownError ? (
        <div className="mx-auto w-full max-w-6xl px-4 pb-2">
          <Banner variant="destructive" visible inset>
            <BannerTitle>{shownError}</BannerTitle>
            <BannerAction onClick={() => void connect()}>Повторить</BannerAction>
          </Banner>
        </div>
      ) : null}

      <main className="mx-auto flex min-h-0 w-full max-w-6xl flex-1 flex-col gap-3 px-4 pb-3 lg:grid lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
        <Card className="relative flex min-h-[200px] flex-1 items-center justify-center overflow-hidden p-4 lg:min-h-0">
          <VoiceVisualizer
            participantType="bot"
            barColor="--color-primary"
            peakLineColor="--color-primary"
            barCount={7}
            barWidth={22}
            barGap={12}
            barMaxHeight={160}
            className="text-primary"
          />
          <div className="pointer-events-none absolute inset-x-4 bottom-4 flex justify-center">
            <TranscriptOverlay participant="remote" className="max-w-md" />
          </div>
          {!isConnected && !isConnecting ? (
            <div className="pointer-events-none absolute inset-0 flex items-center justify-center bg-background p-6 text-center">
              <p className="max-w-xs text-sm text-muted-foreground">
                Нажмите «Подключиться», чтобы начать голосовой диалог.
              </p>
            </div>
          ) : null}
        </Card>

        <Card className="flex min-h-[220px] flex-1 flex-col overflow-hidden lg:min-h-0">
          {messages.length === 0 && !isConnected && !isConnecting ? (
            <div className="flex flex-1 items-center justify-center p-6 text-center">
              <p className="max-w-sm text-sm text-muted-foreground">
                Здесь появится расшифровка диалога.
              </p>
            </div>
          ) : (
            <Conversation
              assistantLabel="Ассистент"
              clientLabel="Вы"
              noTextInput
              textRenderMode="karaoke"
              classNames={{ container: "h-full" }}
            />
          )}
        </Card>
      </main>

      <footer className="mx-auto w-full max-w-6xl px-4 pb-[max(0.75rem,env(safe-area-inset-bottom))]">
        <ControlBar className="w-full [&>div]:items-center [&>div]:justify-center">
          <UserAudioControl size="lg" />
          <ConnectButton
            size="xl"
            onConnect={() => void connect()}
            onDisconnect={() => void disconnect()}
            stateContent={CONNECT_LABELS}
          />
        </ControlBar>
      </footer>

      {settingsOpen ? <SettingsDialog onClose={() => setSettingsOpen(false)} /> : null}
    </div>
  );
}

/** Подключение к бэкенду через официальный WebSocketTransport и Voice UI Kit. */
export function VoiceApp({ onLogout, onSwitchMode }: VoiceAppProps) {
  return (
    <PipecatAppBase
      transportType="websocket"
      startBotParams={START_BOT}
      clientOptions={CLIENT_OPTIONS}
      noThemeProvider
    >
      {({ client, handleConnect, handleDisconnect, error }) =>
        !client ? (
          <div className="flex flex-1 items-center justify-center gap-3">
            <SpinLoader size={28} />
            <span className="text-sm text-muted-foreground">Загрузка…</span>
          </div>
        ) : (
          <VoiceScreen
            client={client}
            handleConnect={handleConnect}
            handleDisconnect={handleDisconnect}
            error={error ?? null}
            onLogout={onLogout}
            onSwitchMode={onSwitchMode}
          />
        )
      }
    </PipecatAppBase>
  );
}
