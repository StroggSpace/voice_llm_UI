import { Conversation, UserAudioControl } from "@pipecat-ai/voice-ui-kit";
import { AnimatePresence, motion } from "motion/react";
import { MicrophoneIcon, XMarkIcon } from "@heroicons/react/24/outline";
import { ORB_STATE_LABELS, VOICE_COPY } from "../../config/voice";
import type { useVoiceSession } from "../../hooks/useVoiceSession";
import { getOrbHint } from "../../lib/utils/workspace";
import { Button, IconButton, Spinner } from "../ui";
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
      initial={{ opacity: 0, scale: 0.55 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.55 }}
      transition={{ type: "spring", visualDuration: 0.45, bounce: 0.12 }}
      className="relative aspect-square w-[min(68vw,360px)] max-w-full shrink-0"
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
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: 8 }}
      transition={{ delay: 0.08, duration: 0.24 }}
      className="flex shrink-0 flex-col items-center gap-1 text-center"
    >
      <p className="font-mono text-xs uppercase tracking-[0.2em] text-foreground">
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
      className="min-h-0 w-full max-w-md flex-1 overflow-hidden"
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
      className="relative z-10 flex max-w-md items-center justify-between gap-3 rounded-xl border border-destructive/40 bg-destructive/10 px-3 py-2 font-mono text-xs text-destructive"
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
    <span className="inline-flex h-12 items-center gap-2 rounded-full border border-border/80 bg-card px-5 font-mono text-xs uppercase tracking-[0.12em] text-muted-foreground">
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
      <MicrophoneIcon className="size-5" aria-hidden="true" />
      {VOICE_COPY.connect}
    </Button>
  );
}

function VoiceControls({ session }: { session: VoiceSession }) {
  const active = session.isConnected || session.isConnecting;
  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: 16 }}
      transition={{ delay: 0.1, duration: 0.26, ease: "easeOut" }}
      className="relative z-10 flex shrink-0 items-center justify-center gap-3 px-4 pb-[max(1rem,calc(env(safe-area-inset-bottom)+0.75rem))] pt-2"
    >
      {session.isConnected ? <UserAudioControl size="lg" /> : null}
      {!session.isConnected && !session.isConnecting ? (
        <VoiceConnectButton onConnect={session.connect} />
      ) : null}
      {session.isConnecting ? <VoiceConnectingIndicator /> : null}
      <IconButton
        label={active ? VOICE_COPY.closeConnected : VOICE_COPY.closeIdle}
        title={active ? VOICE_COPY.closeTitleConnected : VOICE_COPY.closeTitleIdle}
        icon={<XMarkIcon className="size-5" aria-hidden="true" />}
        variant="secondary"
        size="iconLg"
        onClick={() => void session.handleClose()}
      />
    </motion.div>
  );
}

function VoiceStage({ session }: { session: VoiceSession }) {
  return (
    <>
      <VoiceBackdrop />
      <div className="relative flex min-h-0 flex-1 flex-col items-center justify-center gap-3 px-4 py-4">
        <VoiceOrbVisual session={session} />
        <VoiceStatus session={session} />
        <VoiceTranscript session={session} />
        <VoiceErrorBanner session={session} />
      </div>
      <VoiceControls session={session} />
    </>
  );
}

export function VoiceMode({ session }: { session: VoiceSession }) {
  return (
    <motion.div
      key="voice-mode"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.22, ease: "easeOut" }}
      className="absolute inset-0 z-30 flex flex-col overflow-hidden bg-background"
      role="dialog"
      aria-modal="true"
      aria-label={VOICE_COPY.title}
    >
      <VoiceStage session={session} />
    </motion.div>
  );
}

export function VoiceLoading({ open }: { open: boolean }) {
  return (
    <AnimatePresence>
      {open ? (
        <motion.div
          key="voice-loading"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="absolute inset-0 z-30 flex items-center justify-center gap-3 bg-background"
        >
          <Spinner size="lg" />
          <span className="font-mono text-xs uppercase tracking-[0.16em] text-muted-foreground">
            {VOICE_COPY.loading}
          </span>
        </motion.div>
      ) : null}
    </AnimatePresence>
  );
}
