import { useEffect, useState, type FormEvent } from "react";
import { SpinLoader } from "@pipecat-ai/voice-ui-kit";
import { Button } from "@ui-sdk/react/button";
import {
  Dialog,
  DialogBackdrop,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from "@ui-sdk/react/dialog";
import {
  Field,
  FieldDescription,
  FieldLabel,
} from "@ui-sdk/react/field";
import { Input } from "@ui-sdk/react/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectItemIndicator,
  SelectTrigger,
  SelectValue,
} from "@ui-sdk/react/select";
import {
  ApiError,
  fetchSettings,
  resetSettings,
  updateSettings,
  type SettingsData,
} from "../lib/api";
import { dismissNotification, notify } from "../lib/notifications";
import { BTN_PRIMARY, BTN_SECONDARY, INPUT_CLASS } from "./chat/styles";

interface SettingsDialogProps {
  onClose: () => void;
}

interface FormState {
  speaker: string;
  vadStop: string;
  idleTimeout: string;
}

const SPEAKER_LABELS: Record<string, string> = {
  aidar: "Aidar — мужской",
  baya: "Baya — женский",
  kseniya: "Kseniya — женский",
  xenia: "Xenia — женский",
  eugene: "Eugene — мужской",
};

function describeError(error: unknown): string {
  if (error instanceof ApiError) return error.message;
  if (error instanceof TypeError) {
    return "Нет связи с сервером. Проверьте подключение к сети.";
  }
  if (error instanceof Error && error.message) return error.message;
  return "Неизвестная ошибка";
}

function formFromData(data: SettingsData): FormState {
  return {
    speaker: data.tts_speaker,
    vadStop: String(data.voice_vad_stop_secs),
    idleTimeout: String(data.voice_idle_timeout_secs),
  };
}

/** Модальное окно runtime-настроек голоса (голос Silero, VAD, idle timeout). */
export function SettingsDialog({ onClose }: SettingsDialogProps) {
  const [data, setData] = useState<SettingsData | null>(null);
  const [form, setForm] = useState<FormState>({
    speaker: "kseniya",
    vadStop: "0.5",
    idleTimeout: "120",
  });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [resetting, setResetting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    fetchSettings().then(
      (result) => {
        if (cancelled) return;
        setData(result);
        setForm(formFromData(result));
        setLoading(false);
      },
      (err: unknown) => {
        if (cancelled) return;
        setError(describeError(err));
        setLoading(false);
      },
    );
    return () => {
      cancelled = true;
    };
  }, []);

  const busy = loading || saving || resetting;

  const handleSave = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (busy) return;
    const vad = Number(form.vadStop.replace(",", "."));
    const idle = Number(form.idleTimeout);
    if (!Number.isFinite(vad) || vad < 0.05 || vad > 2.0) {
      setError("VAD stop должен быть числом от 0.05 до 2.0 с.");
      return;
    }
    if (!Number.isInteger(idle) || idle < 10 || idle > 3600) {
      setError("Idle timeout должен быть целым числом от 10 до 3600 с.");
      return;
    }
    setSaving(true);
    setError(null);
    try {
      const updated = await updateSettings({
        tts_speaker: form.speaker,
        voice_vad_stop_secs: vad,
        voice_idle_timeout_secs: idle,
      });
      setData(updated);
      setForm(formFromData(updated));
      dismissNotification("settings-error");
      notify({
        key: "settings-saved",
        kind: "settings",
        severity: "success",
        title: "Настройки сохранены",
        description: "Применятся к новой голосовой сессии.",
        duration: 4000,
      });
    } catch (err) {
      setError(describeError(err));
      notify({
        key: "settings-error",
        kind: "settings",
        severity: "error",
        title: "Не удалось сохранить настройки",
        description: describeError(err),
      });
    } finally {
      setSaving(false);
    }
  };

  const handleReset = async () => {
    if (busy) return;
    setResetting(true);
    setError(null);
    try {
      const updated = await resetSettings();
      setData(updated);
      setForm(formFromData(updated));
      dismissNotification("settings-error");
      notify({
        key: "settings-saved",
        kind: "settings",
        severity: "success",
        title: "Настройки сброшены",
        description: "Вернулись значения из конфигурации по умолчанию.",
        duration: 4000,
      });
    } catch (err) {
      setError(describeError(err));
      notify({
        key: "settings-error",
        kind: "settings",
        severity: "error",
        title: "Не удалось сбросить настройки",
        description: describeError(err),
      });
    } finally {
      setResetting(false);
    }
  };

  const speakers = data?.options.tts_speakers ?? [
    "aidar",
    "baya",
    "kseniya",
    "xenia",
    "eugene",
  ];
  const speakerItems = speakers.map((speaker) => ({
    value: speaker,
    label: SPEAKER_LABELS[speaker] ?? speaker,
  }));

  return (
    <Dialog open onOpenChange={(next: boolean) => { if (!next) onClose(); }}>
      <DialogBackdrop className="bg-slate-900/45 backdrop-blur-[2px]" />
      <DialogContent className="max-h-[calc(var(--app-height,100dvh)-2rem)] w-[min(28rem,calc(100%-2rem))] gap-4 overflow-y-auto overscroll-contain">
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-muted-foreground">
              Config / Voice
            </p>
            <DialogTitle className="mt-1">Настройки голоса</DialogTitle>
            <DialogDescription className="mt-1">
              Голос, VAD и таймаут пустой сессии
            </DialogDescription>
          </div>
          <DialogClose
            aria-label="Закрыть настройки"
            className="inline-flex size-11 shrink-0 items-center justify-center rounded-lg border-0 bg-transparent p-0 text-xl leading-none text-muted-foreground hover:bg-secondary hover:text-foreground"
          >
            ×
          </DialogClose>
        </div>

        {loading ? (
          <div className="flex items-center justify-center gap-2 py-10 text-sm text-muted-foreground">
            <SpinLoader size={22} />
            <span>Загрузка настроек…</span>
          </div>
        ) : (
          <form className="flex flex-col gap-4" onSubmit={(event) => void handleSave(event)}>
            <Field name="tts_speaker">
              <FieldLabel>Голос Silero</FieldLabel>
              <Select
                items={speakerItems}
                value={form.speaker}
                onValueChange={(value: string | null) => {
                  if (!value) return;
                  setForm((prev) => ({ ...prev, speaker: value }));
                }}
                disabled={busy}
              >
                <SelectTrigger className={INPUT_CLASS}>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent className="max-h-64 overflow-y-auto rounded-xl border border-border bg-popover p-1 text-popover-foreground shadow-lg">
                  {speakerItems.map((item) => (
                    <SelectItem
                      key={item.value}
                      value={item.value}
                      className="flex cursor-pointer items-center justify-between rounded-lg px-2.5 py-2 text-sm data-highlighted:bg-secondary"
                    >
                      {item.label}
                      <SelectItemIndicator />
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </Field>

            <Field name="voice_vad_stop_secs">
              <FieldLabel>VAD stop, сек</FieldLabel>
              <Input
                type="number"
                min={0.05}
                max={2.0}
                step={0.05}
                className={INPUT_CLASS}
                value={form.vadStop}
                disabled={busy}
                onChange={(event) => {
                  setForm((prev) => ({ ...prev, vadStop: event.target.value }));
                }}
              />
              <FieldDescription>
                Тишина после речи, после которой реплика считается законченной (0.05–2.0 с).
              </FieldDescription>
            </Field>

            <Field name="voice_idle_timeout_secs">
              <FieldLabel>Idle timeout, сек</FieldLabel>
              <Input
                type="number"
                min={10}
                max={3600}
                step={10}
                className={INPUT_CLASS}
                value={form.idleTimeout}
                disabled={busy}
                onChange={(event) => {
                  setForm((prev) => ({ ...prev, idleTimeout: event.target.value }));
                }}
              />
              <FieldDescription>
                Пустая голосовая сессия закрывается через это время (10–3600 с).
              </FieldDescription>
            </Field>

            <p className="rounded-xl bg-secondary/60 px-3 py-2 text-xs text-muted-foreground">
              {data?.active_voice_session
                ? "Сейчас идёт голосовая сессия — изменения применятся после переподключения."
                : "Изменения применятся к следующей голосовой сессии."}
            </p>

            {error ? (
              <p
                role="alert"
                className="rounded-xl border border-red-300 bg-red-50 px-3 py-2 text-sm text-red-800 dark:border-red-900 dark:bg-red-950/40 dark:text-red-200"
              >
                {error}
              </p>
            ) : null}

            <div className="flex flex-wrap items-center justify-end gap-2">
              <Button
                type="button"
                className={BTN_SECONDARY}
                disabled={busy}
                onClick={() => void handleReset()}
              >
                {resetting ? "Сброс…" : "По умолчанию"}
              </Button>
              <DialogClose className={BTN_SECONDARY}>Закрыть</DialogClose>
              <Button type="submit" className={BTN_PRIMARY} disabled={busy}>
                {saving ? "Сохранение…" : "Сохранить"}
              </Button>
            </div>
          </form>
        )}
      </DialogContent>
    </Dialog>
  );
}
