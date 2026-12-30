import type { FormEvent } from "react";
import { SETTINGS_COPY, SETTINGS_LIMITS } from "../../config/settings";
import { useSettingsController } from "../../hooks/useSettingsController";
import {
  Button,
  Field,
  FieldDescription,
  FieldLabel,
  Input,
  Screen,
  ScreenBody,
  SectionLabel,
  Spinner,
} from "../ui";

type SettingsController = ReturnType<typeof useSettingsController>;

interface SpeakerOption {
  value: string;
  label: string;
}

function SettingsLoading() {
  return (
    <div
      role="status"
      className="flex w-full items-center justify-center gap-2 py-10 text-sm text-muted-foreground"
    >
      <Spinner size="md" />
      <span>{SETTINGS_COPY.loading}</span>
    </div>
  );
}

function SettingsSessionNote({ active }: { active: boolean }) {
  return (
    <p className="w-full rounded-card bg-secondary/60 px-3 py-2 text-xs leading-relaxed text-muted-foreground">
      {active ? SETTINGS_COPY.activeSessionNote : SETTINGS_COPY.nextSessionNote}
    </p>
  );
}

function SettingsErrorNote({ message }: { message: string | null }) {
  if (!message) return null;
  return (
    <p
      role="alert"
      className="w-full rounded-card border border-destructive/30 bg-destructive/10 px-3 py-2 text-sm text-destructive"
    >
      {message}
    </p>
  );
}

function SpeakerChoices({
  items,
  value,
  disabled,
  onChange,
}: {
  items: SpeakerOption[];
  value: string;
  disabled: boolean;
  onChange: (value: string) => void;
}) {
  return (
    <div className="flex w-full max-w-full min-w-0 flex-nowrap gap-2 overflow-x-auto overscroll-x-contain py-1">
      {items.map((item) => {
        const selected = item.value === value;
        return (
          <Button
            key={item.value}
            variant={selected ? "primary" : "secondary"}
            size="sm"
            aria-pressed={selected}
            disabled={disabled}
            onClick={() => onChange(item.value)}
            className="shrink-0 whitespace-nowrap px-3 py-2 text-center leading-snug"
          >
            {item.label}
          </Button>
        );
      })}
    </div>
  );
}

function SettingsForm({ controller }: { controller: SettingsController }) {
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
    <form className="flex w-full flex-col gap-5" onSubmit={handleSubmit}>
      <div className="grid w-full gap-4 md:grid-cols-2">
        <Field name="tts_speaker" className="md:col-span-2">
          <FieldLabel>{SETTINGS_COPY.speakerLabel}</FieldLabel>
          <SpeakerChoices
            items={speakerItems}
            value={form.speaker}
            disabled={busy}
            onChange={(value) => updateField("speaker", value)}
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
      </div>

      <SettingsSessionNote active={Boolean(data?.active_voice_session)} />
      <SettingsErrorNote message={error} />

      <div className="grid w-full grid-cols-1 gap-2 border-t border-border/70 pt-4 sm:grid-cols-2">
        <Button
          variant="secondary"
          disabled={busy}
          loading={resetting}
          onClick={() => void reset()}
          className="w-full"
        >
          {resetting ? SETTINGS_COPY.resetting : SETTINGS_COPY.reset}
        </Button>
        <Button
          type="submit"
          variant="primary"
          disabled={busy}
          loading={saving}
          className="w-full"
        >
          {saving ? SETTINGS_COPY.saving : SETTINGS_COPY.save}
        </Button>
      </div>
    </form>
  );
}

/** Страница настроек голоса: единая резиновая форма без карточек и попапов. */
export function SettingsPage() {
  const controller = useSettingsController();

  return (
    <Screen>
      <ScreenBody className="overflow-y-auto overscroll-contain">
        <div className="flex w-full min-w-0 flex-1 flex-col gap-5 px-page py-5">
          <div className="flex w-full flex-col gap-1">
            <SectionLabel>{SETTINGS_COPY.eyebrow}</SectionLabel>
            <h2 className="mt-1 text-lg font-semibold tracking-tight">
              {SETTINGS_COPY.title}
            </h2>
            <p className="text-sm text-muted-foreground">{SETTINGS_COPY.description}</p>
          </div>

          {controller.loading ? (
            <SettingsLoading />
          ) : (
            <SettingsForm controller={controller} />
          )}
        </div>
      </ScreenBody>
    </Screen>
  );
}
