import type { PipecatClient } from "@pipecat-ai/client-js";
import { PipecatAppBase } from "@pipecat-ai/voice-ui-kit";
import { AnimatePresence } from "motion/react";
import { VOICE_CLIENT_OPTIONS, VOICE_START_BOT } from "../../config/voice";
import { useVoiceSession } from "../../hooks/useVoiceSession";
import { VoiceLoading, VoiceMode } from "./VoiceMode";

interface VoiceControlProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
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
  const session = useVoiceSession({
    client,
    handleConnect,
    handleDisconnect,
    error,
    open,
    onOpenChange,
  });

  return (
    <AnimatePresence>
      {open ? <VoiceMode session={session} /> : null}
    </AnimatePresence>
  );
}

/** Голосовой режим: полноэкранный ASCII-орб и управление сессией Pipecat. */
export function VoiceControl({ open, onOpenChange }: VoiceControlProps) {
  return (
    <PipecatAppBase
      transportType="websocket"
      startBotParams={VOICE_START_BOT}
      clientOptions={VOICE_CLIENT_OPTIONS}
      noThemeProvider
    >
      {({ client, handleConnect, handleDisconnect, error }) =>
        !client ? (
          <VoiceLoading open={open} />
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
