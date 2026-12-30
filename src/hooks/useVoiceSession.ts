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
  onLeave: () => void;
}

/** Жизненный цикл голосовой страницы: подключение, устройства, wake lock, ORB и выход. */
export function useVoiceSession({
  client,
  handleConnect,
  handleDisconnect,
  error,
  onLeave,
}: UseVoiceSessionOptions) {
  const { isConnected, isConnecting } = usePipecatConnectionState();
  const { messages } = usePipecatConversation();
  const [localError, setLocalError] = useState<string | null>(null);

  const shownError = error ?? localError;
  const orb = useOrbSignal(Boolean(shownError));
  useWakeLock(isConnected);

  useEffect(() => () => setAudioSessionType("auto"), []);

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

  const handleClose = useCallback(async () => {
    if (isConnected || isConnecting) {
      await disconnect();
    }
    onLeave();
  }, [isConnected, isConnecting, disconnect, onLeave]);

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
