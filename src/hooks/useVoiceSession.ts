import { useCallback, useEffect, useState } from "react";
import type { PipecatClient } from "@pipecat-ai/client-js";
import {
  usePipecatConnectionState,
  usePipecatConversation,
} from "@pipecat-ai/voice-ui-kit";
import { VOICE_COPY } from "../config/voice";
import { setAudioSessionType } from "../lib/utils/audio";
import { useOrbSignal } from "./useOrbSignal";
import { useWakeLock } from "./useWakeLock";

interface UseVoiceSessionOptions {
  client: PipecatClient;
  handleConnect?: () => void | Promise<void>;
  handleDisconnect?: () => void | Promise<void>;
  error: string | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

/** Жизненный цикл голосовой сессии: подключение, устройства, wake lock, ORB и закрытие. */
export function useVoiceSession({
  client,
  handleConnect,
  handleDisconnect,
  error,
  open,
  onOpenChange,
}: UseVoiceSessionOptions) {
  const { isConnected, isConnecting } = usePipecatConnectionState();
  const { messages } = usePipecatConversation();
  const [localError, setLocalError] = useState<string | null>(null);

  const shownError = error ?? localError;
  const orb = useOrbSignal(Boolean(shownError));
  useWakeLock(isConnected);

  const connect = useCallback(async () => {
    setLocalError(null);
    setAudioSessionType("play-and-record");
    try {
      if (client.needsInit()) {
        await client.initDevices();
      }
    } catch {
      setAudioSessionType("auto");
      setLocalError(VOICE_COPY.micError);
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

  const handleClose = useCallback(async () => {
    if (isConnected || isConnecting) {
      await disconnect();
    }
    onOpenChange(false);
  }, [isConnected, isConnecting, disconnect, onOpenChange]);

  return {
    isConnected,
    isConnecting,
    messages,
    shownError,
    orb,
    connect,
    handleClose,
  };
}
