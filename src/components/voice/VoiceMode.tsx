import { Conversation, UserAudioControl } from "@pipecat-ai/voice-ui-kit";
import { motion } from "motion/react";
import { MicrophoneIcon, XMarkIcon } from "@heroicons/react/24/outline";
import {
  CONTROLS_VARIANTS,
  ORB_VARIANTS,
  STATUS_VARIANTS,
} from "../../config/motion";
import { ORB_STATE_LABELS, VOICE_COPY } from "../../config/voice";
import type { useVoiceSession } from "../../hooks/useVoiceSession";
import { getOrbHint } from "../../lib/utils/workspace";
import { Button, IconButton, Screen, Spinner } from "../ui";
import { AsciiOrb } from "./AsciiOrb";

type VoiceSession = ReturnType<typeof useVoiceSession>;

function VoiceBackdrop() {
  return (
    <div
      aria-hidden="true"
      className="blueprint-grid pointer-events-none absolute inset-0 opacity-60"
    />
  );
}

function VoiceOrbVisual({ session }: { session: VoiceSession }) {
  return (
    <motion.div
      variants={ORB_VARIANTS}
      initial="hidden"
      animate="visible"
      className="relative aspect-square w-orb max-w-full shrink-0"
    >
      <div className="blueprint-dots pointer-events-none absolute inset-4 rounded-full opacity-40" />
      <AsciiOrb
        state={session.orb.state}
        inputVolumeRef={session.orb.inputVolumeRef}
        outputVolumeRef={session.orb.outputVolumeRef}
        className="h-full w-full"
      />
    </motion.div>
  );
}

function VoiceStatus({ session }: { session: VoiceSession }) {
  const hint = getOrbHint(session.orb.state, Boolean(session.shownError));
  return (
    <motion.div
      variants={STATUS_VARIANTS}
      initial="hidden"
      animate="visible"
      className="flex shrink-0 flex-col items-center gap-1 text-center"
    >
      <p className="font-mono text-xs uppercase tracking-orb text-foreground">
        {ORB_STATE_LABELS[session.orb.state]}
      </p>
      <p className="text-xs text-muted-foreground">{hint}</p>
    </motion.div>
  );
}

function VoiceTranscript({ session }: { session: VoiceSession }) {
  if (session.messages.length === 0) return null;
  return (
    <div
      aria-label={VOICE_COPY.transcriptAria}
      className="min-h-0 w-full flex-1 overflow-hidden"
    >
      <Conversation
        assistantLabel={VOICE_COPY.assistantLabel}
        clientLabel={VOICE_COPY.clientLabel}
        noTextInput
        textRenderMode="karaoke"
        classNames={{ container: "h-full overscroll-contain" }}
      />
    </div>
  );
}

function VoiceErrorBanner({ session }: { session: VoiceSession }) {
  if (!session.shownError) return null;
  return (
    <div
      role="alert"
      className="relative z-10 flex w-full items-center justify-between gap-3 rounded-card border border-destructive/40 bg-destructive/10 px-3 py-2 font-mono text-xs text-destructive"
    >
      <span className="min-w-0 break-words">{session.shownError}</span>
      <Button
        variant="secondary"
        size="sm"
        className="shrink-0 border-current bg-transparent text-current hover:bg-destructive/10"
        onClick={() => void session.connect()}
      >
        {VOICE_COPY.retry}
      </Button>
    </div>
  );
}

function VoiceConnectingIndicator() {
  return (
    <span className="inline-flex h-control-lg items-center gap-2 rounded-full border border-border/80 bg-card px-5 font-mono text-xs uppercase tracking-label text-muted-foreground">
      <Spinner size="sm" />
      {VOICE_COPY.connecting}
    </span>
  );
}

function VoiceConnectButton({ onConnect }: { onConnect: () => Promise<void> }) {
  return (
    <Button
      variant="primary"
      size="lg"
      onClick={() => void onConnect()}
      className="gap-2 shadow-sm"
    >
      <MicrophoneIcon className="size-icon" aria-hidden="true" />
      {VOICE_COPY.connect}
    </Button>
  );
}

function VoiceControlState({ session }: { session: VoiceSession }) {
  if (session.isConnected) return <UserAudioControl size="lg" />;
  if (session.isConnecting) return <VoiceConnectingIndicator />;
  return <VoiceConnectButton onConnect={session.connect} />;
}

function CloseVoiceButton({
  active,
  onClose,
}: {
  active: boolean;
  onClose: () => void;
}) {
  return (
    <IconButton
      label={active ? VOICE_COPY.closeConnected : VOICE_COPY.closeIdle}
      title={active ? VOICE_COPY.closeTitleConnected : VOICE_COPY.closeTitleIdle}
      icon={<XMarkIcon className="size-icon" aria-hidden="true" />}
      variant="secondary"
      size="iconLg"
      onClick={onClose}
    />
  );
}

function VoiceControls({ session }: { session: VoiceSession }) {
  const active = session.isConnected || session.isConnecting;
  return (
    <motion.div
      variants={CONTROLS_VARIANTS}
      initial="hidden"
      animate="visible"
      className="relative z-10 flex shrink-0 items-center justify-center gap-3 px-page pb-4 pt-2"
    >
      <VoiceControlState session={session} />
      <CloseVoiceButton active={active} onClose={() => void session.handleClose()} />
    </motion.div>
  );
}

function VoiceStage({ session }: { session: VoiceSession }) {
  return (
    <>
      <VoiceBackdrop />
      <div className="relative flex min-h-0 flex-1 flex-col items-center justify-center gap-3 px-page py-4">
        <VoiceOrbVisual session={session} />
        <VoiceStatus session={session} />
        <VoiceTranscript session={session} />
        <VoiceErrorBanner session={session} />
      </div>
      <VoiceControls session={session} />
    </>
  );
}

/** Голосовая страница: ASCII-орб, транскрипт и управление сессией Pipecat. */
export function VoiceMode({ session }: { session: VoiceSession }) {
  return (
    <Screen aria-label={VOICE_COPY.title} className="relative overflow-hidden bg-background">
      <VoiceStage session={session} />
    </Screen>
  );
}

/** Заглушка, пока Pipecat-клиент инициализирует транспорт. */
export function VoiceLoading() {
  return (
    <div
      role="status"
      className="flex flex-1 items-center justify-center gap-3 bg-background"
    >
      <Spinner size="lg" />
      <span className="font-mono text-xs uppercase tracking-orb text-muted-foreground">
        {VOICE_COPY.loading}
      </span>
    </div>
  );
}
