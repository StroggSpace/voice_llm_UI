import type { PipecatClient } from "@pipecat-ai/client-js";
import { PipecatAppBase } from "@pipecat-ai/voice-ui-kit";
import { VOICE_CLIENT_OPTIONS, VOICE_START_BOT } from "../../config/voice";
import { useVoiceSession } from "../../hooks/useVoiceSession";
import { VoiceLoading, VoiceMode } from "../voice/VoiceMode";

interface VoiceClientProps {
  client: PipecatClient | null;
  handleConnect?: () => void | Promise<void>;
  handleDisconnect?: () => void | Promise<void>;
  error: string | null;
  onLeave: () => void;
}

function VoiceSessionHost({
  client,
  handleConnect,
  handleDisconnect,
  error,
  onLeave,
}: VoiceClientProps & { client: PipecatClient }) {
  const session = useVoiceSession({
    client,
    handleConnect,
    handleDisconnect,
    error,
    onLeave,
  });
  return <VoiceMode session={session} />;
}

function VoiceAppContent(props: VoiceClientProps) {
  if (!props.client) return <VoiceLoading />;
  return <VoiceSessionHost {...props} client={props.client} />;
}

/** Страница голосового режима на официальных рельсах Pipecat Voice UI Kit. */
export function VoicePage({ onLeave }: { onLeave: () => void }) {
  return (
    <PipecatAppBase
      transportType="websocket"
      startBotParams={VOICE_START_BOT}
      clientOptions={VOICE_CLIENT_OPTIONS}
      noThemeProvider
    >
      {({ client, handleConnect, handleDisconnect, error }) => (
        <VoiceAppContent
          client={client}
          handleConnect={handleConnect}
          handleDisconnect={handleDisconnect}
          error={error ?? null}
          onLeave={onLeave}
        />
      )}
    </PipecatAppBase>
  );
}
