import type { FormEvent } from "react";
import { SETTINGS_COPY, SETTINGS_LIMITS } from "../config/settings";
import { useSettingsController } from "../hooks/useSettingsController";
import {
  Button,
  Field,
  FieldDescription,
  FieldLabel,
  Input,
  Modal,
  ModalContent,
  ModalHeader,
  Select,
  Spinner,
} from "./ui";

interface SettingsDialogProps {
  onClose: () => void;
}

type SettingsController = ReturnType<typeof useSettingsController>;

function SettingsLoading() {
  return (
    <div
      role="status"
      className="flex items-center justify-center gap-2 py-10 text-sm text-muted-foreground"
    >
      <Spinner size="md" />
      <span>{SETTINGS_COPY.loading}</span>
    </div>
  );
}

function SettingsSessionNote({ active }: { active: boolean }) {
  return (
    <p className="rounded-xl bg-secondary/60 px-3 py-2 text-xs leading-relaxed text-muted-foreground">
      {active ? SETTINGS_COPY.activeSessionNote : SETTINGS_COPY.nextSessionNote}
    </p>
  );
}

function SettingsErrorNote({ message }: { message: string | null }) {
  if (!message) return null;
  return (
    <p
      role="alert"
      className="rounded-xl border border-destructive/30 bg-destructive/10 px-3 py-2 text-sm text-destructive"
    >
      {message}
    </p>
  );
}

function SettingsForm({
  controller,
  onClose,
}: {
  controller: SettingsController;
  onClose: () => void;
}) {
  const {
    data,
    form,
    busy,
    saving,
    resetting,
    error,
    updateField,
    save,
    reset,
    speakerItems,
  } = controller;

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    void save();
  };

  return (
    <form className="flex flex-col gap-4" onSubmit={handleSubmit}>
      <Field name="tts_speaker">
        <FieldLabel>{SETTINGS_COPY.speakerLabel}</FieldLabel>
        <Select
          items={speakerItems}
          value={form.speaker}
          onValueChange={(value) => updateField("speaker", value)}
          disabled={busy}
        />
      </Field>

      <Field name="voice_vad_stop_secs">
        <FieldLabel>{SETTINGS_COPY.vadLabel}</FieldLabel>
        <Input
          type="number"
          min={SETTINGS_LIMITS.vadStop.min}
          max={SETTINGS_LIMITS.vadStop.max}
          step={SETTINGS_LIMITS.vadStop.step}
          value={form.vadStop}
          disabled={busy}
          onChange={(event) => updateField("vadStop", event.target.value)}
        />
        <FieldDescription>{SETTINGS_COPY.vadDescription}</FieldDescription>
      </Field>

      <Field name="voice_idle_timeout_secs">
        <FieldLabel>{SETTINGS_COPY.idleLabel}</FieldLabel>
        <Input
          type="number"
          min={SETTINGS_LIMITS.idleTimeout.min}
          max={SETTINGS_LIMITS.idleTimeout.max}
          step={SETTINGS_LIMITS.idleTimeout.step}
          value={form.idleTimeout}
          disabled={busy}
          onChange={(event) => updateField("idleTimeout", event.target.value)}
        />
        <FieldDescription>{SETTINGS_COPY.idleDescription}</FieldDescription>
      </Field>

      <SettingsSessionNote active={Boolean(data?.active_voice_session)} />
      <SettingsErrorNote message={error} />

      <div className="flex flex-wrap items-center gap-2 border-t border-border/70 pt-4">
        <Button
          variant="secondary"
          disabled={busy}
          loading={resetting}
          onClick={() => void reset()}
          className="w-full sm:mr-auto sm:w-auto"
        >
          {resetting ? SETTINGS_COPY.resetting : SETTINGS_COPY.reset}
        </Button>
        <div className="ml-auto flex items-center gap-2">
          <Button variant="secondary" disabled={busy} onClick={onClose}>
            {SETTINGS_COPY.close}
          </Button>
          <Button type="submit" variant="primary" disabled={busy} loading={saving}>
            {saving ? SETTINGS_COPY.saving : SETTINGS_COPY.save}
          </Button>
        </div>
      </div>
    </form>
  );
}

/** Модальное окно runtime-настроек голоса (голос Silero, VAD, idle timeout). */
export function SettingsDialog({ onClose }: SettingsDialogProps) {
  const controller = useSettingsController();

  return (
    <Modal
      open
      onOpenChange={(next: boolean) => {
        if (!next) onClose();
      }}
    >
      <ModalContent size="md" className="gap-4">
        <ModalHeader
          eyebrow={SETTINGS_COPY.eyebrow}
          title={SETTINGS_COPY.title}
          description={SETTINGS_COPY.description}
          closeLabel={SETTINGS_COPY.closeAria}
        />
        {controller.loading ? (
          <SettingsLoading />
        ) : (
          <SettingsForm controller={controller} onClose={onClose} />
        )}
      </ModalContent>
    </Modal>
  );
}
