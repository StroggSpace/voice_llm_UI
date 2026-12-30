import { useCallback, useEffect, useRef, useState } from "react";
import type { APIRequest, PipecatClient, PipecatClientOptions } from "@pipecat-ai/client-js";
import { RTVIEvent } from "@pipecat-ai/client-js";
import { useRTVIClientEvent } from "@pipecat-ai/client-react";
import {
  Button,
  ConnectButton,
  type ConnectButtonStateContent,
  ControlBar,
  Conversation,
  PipecatAppBase,
  UserAudioControl,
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
import { AsciiOrb } from "./AsciiOrb";
import { ORB_STATE_LABELS, type OrbState } from "./orb-states";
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

type AudioSessionNavigator = Navigator & {
  audioSession?: { type: string };
};

function setAudioSessionType(type: "auto" | "play-and-record"): void {
  try {
    const session = (navigator as AudioSessionNavigator).audioSession;
    if (session) session.type = type;
  } catch {
    // Audio Session API доступен не во всех браузерах
  }
}

function MicIcon() {
  return (
    <svg
      width="18"
      height="18"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M12 2a3 3 0 0 0-3 3v7a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3Z" />
      <path d="M19 10v2a7 7 0 0 1-14 0v-2M12 19v3" />
    </svg>
  );
}

function useVoiceOrbSignal(hasError: boolean) {
  const { state: connectionState } = usePipecatConnectionState();
  const inputVolumeRef = useRef(0);
  const outputVolumeRef = useRef(0);
  const [botSpeaking, setBotSpeaking] = useState(false);
  const [thinking, setThinking] = useState(false);
  const thinkingTimer = useRef<number | null>(null);

  const clearThinkingTimer = useCallback(() => {
    if (thinkingTimer.current !== null) {
      window.clearTimeout(thinkingTimer.current);
      thinkingTimer.current = null;
    }
  }, []);

  const scheduleThinking = useCallback(() => {
    clearThinkingTimer();
    setThinking(true);
    thinkingTimer.current = window.setTimeout(() => {
      setThinking(false);
      thinkingTimer.current = null;
    }, 6000);
  }, [clearThinkingTimer]);

  useEffect(
    () => () => {
      clearThinkingTimer();
    },
    [clearThinkingTimer],
  );

  const setInput = useCallback((level: number) => {
    inputVolumeRef.current = Math.max(0, Math.min(1, Number.isFinite(level) ? level : 0));
  }, []);
  const setOutput = useCallback((level: number) => {
    outputVolumeRef.current = Math.max(0, Math.min(1, Number.isFinite(level) ? level : 0));
  }, []);

  useRTVIClientEvent(RTVIEvent.ClientUserAudioLevel, setInput);
  useRTVIClientEvent(RTVIEvent.LocalAudioLevel, setInput);
  useRTVIClientEvent(RTVIEvent.ClientBotAudioLevel, setOutput);
  useRTVIClientEvent(RTVIEvent.RemoteAudioLevel, setOutput);

  useRTVIClientEvent(
    RTVIEvent.UserStartedSpeaking,
    useCallback(() => {
      clearThinkingTimer();
      setThinking(false);
    }, [clearThinkingTimer]),
  );
  useRTVIClientEvent(
    RTVIEvent.UserStoppedSpeaking,
    useCallback(() => {
      scheduleThinking();
    }, [scheduleThinking]),
  );
  useRTVIClientEvent(
    RTVIEvent.BotLlmStarted,
    useCallback(() => {
      scheduleThinking();
    }, [scheduleThinking]),
  );
  useRTVIClientEvent(
    RTVIEvent.BotTtsStarted,
    useCallback(() => {
      scheduleThinking();
    }, [scheduleThinking]),
  );
  useRTVIClientEvent(
    RTVIEvent.BotStartedSpeaking,
    useCallback(() => {
      clearThinkingTimer();
      setThinking(false);
      setBotSpeaking(true);
    }, [clearThinkingTimer]),
  );
  useRTVIClientEvent(
    RTVIEvent.BotStoppedSpeaking,
    useCallback(() => {
      setBotSpeaking(false);
      setThinking(false);
    }, []),
  );
  useRTVIClientEvent(
    RTVIEvent.BotInterrupted,
    useCallback(() => {
      clearThinkingTimer();
      setBotSpeaking(false);
      setThinking(false);
    }, [clearThinkingTimer]),
  );
  useRTVIClientEvent(
    RTVIEvent.Disconnected,
    useCallback(() => {
      clearThinkingTimer();
      setBotSpeaking(false);
      setThinking(false);
      inputVolumeRef.current = 0;
      outputVolumeRef.current = 0;
    }, [clearThinkingTimer]),
  );

  let state: OrbState;
  if (hasError) {
    state = "error";
  } else if (connectionState === "connecting") {
    state = "connecting";
  } else if (connectionState !== "connected") {
    state = "idle";
  } else if (botSpeaking) {
    state = "speaking";
  } else if (thinking) {
    state = "thinking";
  } else {
    state = "listening";
  }

  return { state, inputVolumeRef, outputVolumeRef };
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
  const orb = useVoiceOrbSignal(Boolean(shownError));
  const stateLabel = ORB_STATE_LABELS[orb.state];

  useEffect(() => {
    if (!isConnected) return;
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
  }, [isConnected]);

  const connect = async () => {
    setLocalError(null);
    setAudioSessionType("play-and-record");
    try {
      if (client.needsInit()) {
        await client.initDevices();
      }
    } catch {
      setAudioSessionType("auto");
      setLocalError("Не удалось получить доступ к микрофону. Разрешите доступ в браузере.");
      return;
    }
    try {
      await handleConnect?.();
    } catch (err) {
      setAudioSessionType("auto");
      throw err;
    }
  };

  const disconnect = async () => {
    setLocalError(null);
    await handleDisconnect?.();
    setAudioSessionType("auto");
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
            ? "border-primary/50 bg-primary/10 text-primary hover:bg-primary/15"
            : isConnecting
              ? "border-primary/40 text-primary"
              : ""
        }`}
      >
        <MicIcon />
        {isConnected ? (
          <span className="absolute right-1.5 top-1.5 size-1.5 rounded-full bg-emerald-500 ring-2 ring-card" />
        ) : isConnecting ? (
          <span className="absolute right-1.5 top-1.5 size-1.5 animate-pulse rounded-full bg-primary ring-2 ring-card" />
        ) : null}
      </Button>

      <Drawer open={open} onOpenChange={onOpenChange} side="right" preventEdgeSwipe>
        <DrawerBackdrop className="bg-black/55 backdrop-blur-[2px]" />
        <DrawerContent className="w-[27rem] max-w-[94vw] gap-0 border-l border-border bg-card p-0 text-card-foreground shadow-2xl">
          <header className="flex items-start justify-between gap-3 border-b border-border/80 pb-3.5 pl-[max(1rem,env(safe-area-inset-left))] pr-[max(1rem,env(safe-area-inset-right))] pt-[max(0.875rem,calc(env(safe-area-inset-top)+0.5rem))]">
            <div className="min-w-0">
              <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-muted-foreground">
                Voice Console / 01
              </p>
              <DrawerTitle className="mt-1 text-sm font-semibold tracking-tight">
                Голосовой диалог
              </DrawerTitle>
              <DrawerDescription className="mt-0.5 font-mono text-[11px] uppercase tracking-[0.12em] text-muted-foreground">
                {isConnected ? "Канал активен" : isConnecting ? "Установка канала" : "Канал закрыт"}
              </DrawerDescription>
            </div>
            <DrawerClose
              aria-label="Закрыть голосовой диалог"
              className="inline-flex size-11 shrink-0 items-center justify-center rounded-md border border-border bg-transparent p-0 text-xl leading-none text-muted-foreground hover:bg-secondary hover:text-foreground"
            >
              ×
            </DrawerClose>
          </header>

          {shownError ? (
            <div
              role="alert"
              className="mx-4 mt-3 flex items-center justify-between gap-2 rounded-lg border border-red-400/40 bg-red-500/10 px-3 py-2 font-mono text-xs text-red-700 dark:text-red-300"
            >
              <span className="min-w-0 break-words">{shownError}</span>
              <Button
                type="button"
                className="h-auto min-h-10 shrink-0 rounded-md border border-current bg-transparent px-3 py-2 text-xs text-current hover:bg-red-500/10"
                onClick={() => void connect()}
              >
                Повторить
              </Button>
            </div>
          ) : null}

          <div className="relative flex h-[248px] shrink-0 items-center justify-center overflow-hidden border-b border-border/80 bg-background">
            <div className="blueprint-grid pointer-events-none absolute inset-0 opacity-70" />
            <div className="pointer-events-none absolute inset-x-4 top-3 flex items-center justify-between font-mono text-[10px] uppercase tracking-[0.16em] text-muted-foreground">
              <span>ASCII // ORB</span>
              <span className={orb.state === "speaking" ? "text-primary" : undefined}>
                {stateLabel}
              </span>
            </div>
            <div className="pointer-events-none absolute bottom-3 left-4 font-mono text-[10px] uppercase tracking-[0.16em] text-muted-foreground">
              {isConnected ? "SIGNAL LOCK" : "NO SIGNAL"}
            </div>
            <AsciiOrb
              state={orb.state}
              inputVolumeRef={orb.inputVolumeRef}
              outputVolumeRef={orb.outputVolumeRef}
              className="h-full w-full max-w-[280px]"
            />
            <span className="pointer-events-none absolute bottom-3 right-4 font-mono text-[10px] uppercase tracking-[0.16em] text-muted-foreground">
              {String(messages.length).padStart(2, "0")} MSG
            </span>
          </div>

          <div className="flex min-h-0 flex-1 flex-col overflow-hidden bg-background/40">
            {messages.length === 0 ? (
              <div className="flex flex-1 flex-col items-center justify-center gap-2 p-6 text-center">
                <div className="blueprint-dots size-10 rounded-lg border border-border/70" />
                <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-muted-foreground">
                  Транскрипт пуст
                </p>
                <p className="max-w-[16rem] text-xs text-muted-foreground">
                  Нажмите «Подключиться», чтобы начать голосовой диалог.
                </p>
              </div>
            ) : (
              <Conversation
                assistantLabel="Ассистент"
                clientLabel="Вы"
                noTextInput
                textRenderMode="karaoke"
                classNames={{ container: "h-full overscroll-contain" }}
              />
            )}
          </div>

          <footer className="shrink-0 border-t border-border/80 bg-card pb-[max(0.75rem,calc(env(safe-area-inset-bottom)+0.5rem))] pl-[max(1rem,env(safe-area-inset-left))] pr-[max(1rem,env(safe-area-inset-right))] pt-3">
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
