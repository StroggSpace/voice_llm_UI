import { useState } from "react";
import type { APIRequest, PipecatClient, PipecatClientOptions } from "@pipecat-ai/client-js";
import {
  Button,
  ConnectButton,
  type ConnectButtonStateContent,
  ControlBar,
  Conversation,
  PipecatAppBase,
  TranscriptOverlay,
  UserAudioControl,
  VoiceVisualizer,
  usePipecatConnectionState,
  usePipecatConversation,
} from "@pipecat-ai/voice-ui-kit";
import {
  Drawer,
  DrawerBackdrop,
  DrawerClose,
  DrawerContent,
  DrawerDescription,
  DrawerTitle,
} from "@ui-sdk/react/drawer";
import { HEADER_ICON_BTN } from "../chat/styles";

interface VoiceControlProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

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
  connected: { children: "Подключиться", variant: "active" },
  ready: { children: "Отключиться", variant: "destructive" },
  disconnecting: { children: "Отключение…", variant: "secondary" },
  error: { children: "Ошибка", variant: "destructive" },
};

function MicIcon() {
  return (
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
      <path d="M12 2a3 3 0 0 0-3 3v7a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3Z" />
      <path d="M19 10v2a7 7 0 0 1-14 0v-2M12 19v3" />
    </svg>
  );
}

interface VoiceInnerProps {
  client: PipecatClient;
  handleConnect?: () => void | Promise<void>;
  handleDisconnect?: () => void | Promise<void>;
  error: string | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

function VoiceInner({
  client,
  handleConnect,
  handleDisconnect,
  error,
  open,
  onOpenChange,
}: VoiceInnerProps) {
  const { isConnected, isConnecting } = usePipecatConnectionState();
  const { messages } = usePipecatConversation();
  const [localError, setLocalError] = useState<string | null>(null);

  const shownError = error ?? localError;
  const statusText = isConnected
    ? "На связи — говорите"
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
    <>
      <Button
        type="button"
        aria-label="Голосовой диалог"
        title="Голосовой диалог"
        onClick={() => onOpenChange(true)}
        className={`${HEADER_ICON_BTN} ${
          isConnected
            ? "border-primary/40 bg-primary/10 text-primary hover:bg-primary/15"
            : isConnecting
              ? "border-primary/40 text-primary"
              : ""
        }`}
      >
        <MicIcon />
        {isConnected ? (
          <span className="absolute right-1.5 top-1.5 size-2 rounded-full bg-emerald-500 ring-2 ring-card" />
        ) : isConnecting ? (
          <span className="absolute right-1.5 top-1.5 size-2 animate-pulse rounded-full bg-primary ring-2 ring-card" />
        ) : null}
      </Button>

      <Drawer open={open} onOpenChange={onOpenChange} side="right" preventEdgeSwipe>
        <DrawerBackdrop className="bg-slate-900/45 backdrop-blur-[2px]" />
        <DrawerContent className="w-[26rem] max-w-[92vw] gap-3 border-l border-border bg-card p-4 text-card-foreground shadow-2xl sm:p-5">
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <DrawerTitle className="text-base font-semibold">
                Голосовой диалог
              </DrawerTitle>
              <DrawerDescription className="mt-0.5 text-xs text-muted-foreground">
                {statusText}
              </DrawerDescription>
            </div>
            <DrawerClose
              aria-label="Закрыть голосовой диалог"
              className="inline-flex size-8 shrink-0 items-center justify-center rounded-lg border-0 bg-transparent p-0 text-lg leading-none text-muted-foreground hover:bg-secondary hover:text-foreground"
            >
              ×
            </DrawerClose>
          </div>

          {shownError ? (
            <div
              role="alert"
              className="flex items-center justify-between gap-2 rounded-xl border border-red-300 bg-red-50 px-3 py-2 text-sm text-red-800 dark:border-red-900 dark:bg-red-950/40 dark:text-red-200"
            >
              <span className="min-w-0 break-words">{shownError}</span>
              <Button
                type="button"
                className="h-auto shrink-0 rounded-lg border border-current bg-transparent px-2 py-1 text-xs text-current hover:bg-red-100 dark:hover:bg-red-950"
                onClick={() => void connect()}
              >
                Повторить
              </Button>
            </div>
          ) : null}

          <div className="relative flex h-44 shrink-0 items-center justify-center overflow-hidden rounded-2xl border border-border bg-background/70">
            <VoiceVisualizer
              participantType="bot"
              barColor="--color-primary"
              peakLineColor="--color-primary"
              barCount={7}
              barWidth={18}
              barGap={10}
              barMaxHeight={130}
              className="text-primary"
            />
            {!isConnected && !isConnecting ? (
              <div className="pointer-events-none absolute inset-0 flex items-center justify-center bg-background/95 p-4 text-center text-sm text-muted-foreground">
                Нажмите «Подключиться», чтобы начать голосовой диалог.
              </div>
            ) : null}
            {messages.length > 0 ? (
              <div className="pointer-events-none absolute inset-x-3 bottom-3 flex justify-center">
                <TranscriptOverlay participant="remote" className="max-w-full" />
              </div>
            ) : null}
          </div>

          <div className="flex min-h-0 flex-1 flex-col overflow-hidden rounded-2xl border border-border bg-background/50">
            {messages.length === 0 ? (
              <div className="flex flex-1 items-center justify-center p-4 text-center text-sm text-muted-foreground">
                Здесь появится расшифровка голосового диалога.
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
          </div>

          <ControlBar className="w-full shrink-0 [&>div]:items-center [&>div]:justify-center">
            <UserAudioControl size="lg" />
            <ConnectButton
              size="xl"
              onConnect={() => void connect()}
              onDisconnect={() => void disconnect()}
              stateContent={CONNECT_LABELS}
            />
          </ControlBar>
        </DrawerContent>
      </Drawer>
    </>
  );
}

/** Кнопка микрофона в шапке и выдвижная панель голосового диалога. */
export function VoiceControl({ open, onOpenChange }: VoiceControlProps) {
  return (
    <PipecatAppBase
      transportType="websocket"
      startBotParams={START_BOT}
      clientOptions={CLIENT_OPTIONS}
      noThemeProvider
    >
      {({ client, handleConnect, handleDisconnect, error }) =>
        !client ? (
          <button
            type="button"
            disabled
            aria-label="Голосовой диалог"
            className={HEADER_ICON_BTN}
          >
            <MicIcon />
          </button>
        ) : (
          <VoiceInner
            client={client}
            handleConnect={handleConnect}
            handleDisconnect={handleDisconnect}
            error={error ?? null}
            open={open}
            onOpenChange={onOpenChange}
          />
        )
      }
    </PipecatAppBase>
  );
}
