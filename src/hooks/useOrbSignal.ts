import { useCallback, useEffect, useRef, useState } from "react";
import { RTVIEvent } from "@pipecat-ai/client-js";
import { useRTVIClientEvent } from "@pipecat-ai/client-react";
import { usePipecatConnectionState } from "@pipecat-ai/voice-ui-kit";
import { VOICE_CONFIG, type OrbState } from "../config/voice";

/** Состояние ASCII ORB и ref-уровни громкости из событий Pipecat. */
export function useOrbSignal(hasError: boolean) {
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
    }, VOICE_CONFIG.thinkingTimeoutMs);
  }, [clearThinkingTimer]);

  useEffect(
    () => () => {
      clearThinkingTimer();
    },
    [clearThinkingTimer],
  );

  const setInput = useCallback((level: number) => {
    inputVolumeRef.current = Math.max(
      0,
      Math.min(1, Number.isFinite(level) ? level : 0),
    );
  }, []);

  const setOutput = useCallback((level: number) => {
    outputVolumeRef.current = Math.max(
      0,
      Math.min(1, Number.isFinite(level) ? level : 0),
    );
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
