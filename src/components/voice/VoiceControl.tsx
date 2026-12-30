import { useCallback, useEffect, useRef, useState } from "react";
import type { APIRequest, PipecatClient, PipecatClientOptions } from "@pipecat-ai/client-js";
import { RTVIEvent } from "@pipecat-ai/client-js";
import { useRTVIClientEvent } from "@pipecat-ai/client-react";
import {
  Conversation,
  PipecatAppBase,
  SpinLoader,
  UserAudioControl,
  usePipecatConnectionState,
  usePipecatConversation,
} from "@pipecat-ai/voice-ui-kit";
import { Button } from "@ui-sdk/react/button";
import { AnimatePresence, motion } from "motion/react";
import { AsciiOrb } from "./AsciiOrb";
import { ORB_STATE_LABELS, type OrbState } from "./orb-states";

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
      width="20"
      height="20"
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

function CloseIcon() {
  return (
    <svg
      width="20"
      height="20"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M18 6 6 18M6 6l12 12" />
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

  const connect = useCallback(async () => {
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
  }, [client, handleConnect]);

  const disconnect = useCallback(async () => {
    setLocalError(null);
    await handleDisconnect?.();
    setAudioSessionType("auto");
  }, [handleDisconnect]);

  useEffect(() => {
    if (open) return;
    if (isConnected || isConnecting) {
      setAudioSessionType("auto");
      void handleDisconnect?.();
    }
  }, [open, isConnected, isConnecting, handleDisconnect]);

  const handleClose = async () => {
    if (isConnected || isConnecting) {
      await disconnect();
    }
    onOpenChange(false);
  };

  return (
    <AnimatePresence>
      {open ? (
        <motion.div
          key="voice-mode"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.22, ease: "easeOut" }}
          className="absolute inset-0 z-30 flex flex-col overflow-hidden bg-background"
          role="dialog"
          aria-modal="true"
          aria-label="Голосовой диалог"
        >
          <div
            aria-hidden="true"
            className="blueprint-grid pointer-events-none absolute inset-0 opacity-60"
          />
          <div className="relative flex min-h-0 flex-1 flex-col items-center justify-center gap-3 px-4 py-4">
            <motion.div
              initial={{ opacity: 0, scale: 0.55 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.55 }}
              transition={{ type: "spring", visualDuration: 0.45, bounce: 0.12 }}
              className="relative aspect-square w-[min(68vw,360px)] max-w-full shrink-0"
            >
              <div className="blueprint-dots pointer-events-none absolute inset-4 rounded-full opacity-40" />
              <AsciiOrb
                state={orb.state}
                inputVolumeRef={orb.inputVolumeRef}
                outputVolumeRef={orb.outputVolumeRef}
                className="h-full w-full"
              />
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 8 }}
              transition={{ delay: 0.08, duration: 0.24 }}
              className="flex shrink-0 flex-col items-center gap-1 text-center"
            >
              <p className="font-mono text-xs uppercase tracking-[0.2em] text-foreground">
                {stateLabel}
              </p>
              <p className="text-xs text-muted-foreground">
                {shownError
                  ? "Проверьте ошибку ниже"
                  : isConnected
                    ? "Говорите — ассистент слушает"
                    : isConnecting
                      ? "Устанавливаем соединение…"
                      : "Нажмите «Подключиться», чтобы начать диалог"}
              </p>
            </motion.div>

            {messages.length > 0 ? (
              <div className="w-full max-w-md min-h-0 flex-1 overflow-hidden">
                <Conversation
                  assistantLabel="Ассистент"
                  clientLabel="Вы"
                  noTextInput
                  textRenderMode="karaoke"
                  classNames={{ container: "h-full overscroll-contain" }}
                />
              </div>
            ) : null}

            {shownError ? (
              <div
                role="alert"
                className="relative z-10 flex max-w-md items-center justify-between gap-3 rounded-xl border border-red-400/40 bg-red-500/10 px-3 py-2 font-mono text-xs text-red-700 dark:text-red-300"
              >
                <span className="min-w-0 break-words">{shownError}</span>
                <Button
                  type="button"
                  className="h-auto min-h-10 shrink-0 rounded-lg border border-current bg-transparent px-3 py-2 text-xs text-current hover:bg-red-500/10"
                  onClick={() => void connect()}
                >
                  Повторить
                </Button>
              </div>
            ) : null}
          </div>

          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 16 }}
            transition={{ delay: 0.1, duration: 0.26, ease: "easeOut" }}
            className="relative z-10 flex shrink-0 items-center justify-center gap-3 px-4 pb-[max(1rem,calc(env(safe-area-inset-bottom)+0.75rem))] pt-2"
          >
            {isConnected ? <UserAudioControl size="lg" /> : null}
            {!isConnected && !isConnecting ? (
              <Button
                type="button"
                onClick={() => void connect()}
                className="inline-flex h-12 items-center gap-2 rounded-full border-0 bg-primary px-5 text-sm font-medium text-primary-foreground shadow-sm transition hover:opacity-90"
              >
                <MicIcon />
                Подключиться
              </Button>
            ) : null}
            {isConnecting ? (
              <span className="inline-flex h-12 items-center gap-2 rounded-full border border-border/80 bg-card px-5 font-mono text-xs uppercase tracking-[0.12em] text-muted-foreground">
                <SpinLoader size={18} />
                Подключение…
              </span>
            ) : null}
            <button
              type="button"
              onClick={() => void handleClose()}
              aria-label={
                isConnected || isConnecting
                  ? "Завершить голосовой диалог"
                  : "Закрыть голосовой режим"
              }
              title={isConnected || isConnecting ? "Завершить" : "Закрыть"}
              className="inline-flex size-12 shrink-0 items-center justify-center rounded-full border border-border/80 bg-card text-foreground transition hover:bg-secondary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/40"
            >
              <CloseIcon />
            </button>
          </motion.div>
        </motion.div>
      ) : null}
    </AnimatePresence>
  );
}

/** Голосовой режим: полноэкранный ASCII-орб и управление сессией. */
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
          <AnimatePresence>
            {open ? (
              <motion.div
                key="voice-loading"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="absolute inset-0 z-30 flex items-center justify-center gap-3 bg-background"
              >
                <SpinLoader size={24} />
                <span className="font-mono text-xs uppercase tracking-[0.16em] text-muted-foreground">
                  Голос…
                </span>
              </motion.div>
            ) : null}
          </AnimatePresence>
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
