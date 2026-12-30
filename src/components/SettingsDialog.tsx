import { useEffect, useRef, useState, type FormEvent, type MouseEvent } from "react";
import { SpinLoader } from "@pipecat-ai/voice-ui-kit";
import {
  ApiError,
  fetchSettings,
  resetSettings,
  updateSettings,
  type SettingsData,
} from "../lib/api";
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
  const [saved, setSaved] = useState<string | null>(null);
  const onCloseRef = useRef(onClose);

  useEffect(() => {
    onCloseRef.current = onClose;
  }, [onClose]);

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
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") onCloseRef.current();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      cancelled = true;
      window.removeEventListener("keydown", onKeyDown);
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
    setSaved(null);
    try {
      const updated = await updateSettings({
        tts_speaker: form.speaker,
        voice_vad_stop_secs: vad,
        voice_idle_timeout_secs: idle,
      });
      setData(updated);
      setForm(formFromData(updated));
      setSaved("Сохранено. Применится к новой голосовой сессии.");
    } catch (err) {
      setError(describeError(err));
    } finally {
      setSaving(false);
    }
  };

  const handleReset = async () => {
    if (busy) return;
    setResetting(true);
    setError(null);
    setSaved(null);
    try {
      const updated = await resetSettings();
      setData(updated);
      setForm(formFromData(updated));
      setSaved("Сброшено к значениям по умолчанию.");
    } catch (err) {
      setError(describeError(err));
    } finally {
      setResetting(false);
    }
  };

  const handleBackdrop = (event: MouseEvent<HTMLDivElement>) => {
    if (event.target === event.currentTarget) onClose();
  };

  const speakers = data?.options.tts_speakers ?? [
    "aidar",
    "baya",
    "kseniya",
    "xenia",
    "eugene",
  ];

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
      onMouseDown={handleBackdrop}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="settings-dialog-title"
        className="max-h-[90dvh] w-full max-w-md overflow-y-auto rounded-2xl border border-border bg-card p-4 text-card-foreground shadow-xl"
      >
        <div className="mb-3 flex items-start justify-between gap-3">
          <div>
            <h2 id="settings-dialog-title" className="text-base font-semibold">
              Настройки голоса
            </h2>
            <p className="mt-0.5 text-xs text-muted-foreground">
              Голос, VAD и таймаут пустой сессии
            </p>
          </div>
          <button
            type="button"
            aria-label="Закрыть настройки"
            className="rounded-lg px-2 py-0.5 text-xl leading-none text-muted-foreground hover:bg-secondary hover:text-foreground"
            onClick={onClose}
          >
            ×
          </button>
        </div>

        {loading ? (
          <div className="flex items-center justify-center gap-2 py-10 text-sm text-muted-foreground">
            <SpinLoader size={22} />
            <span>Загрузка настроек…</span>
          </div>
        ) : (
          <form className="flex flex-col gap-4" onSubmit={(event) => void handleSave(event)}>
            <div className="flex flex-col gap-1.5">
              <label htmlFor="settings-speaker" className="text-sm font-medium">
                Голос Silero
              </label>
              <select
                id="settings-speaker"
                className={INPUT_CLASS}
                value={form.speaker}
                disabled={busy}
                onChange={(event) => {
                  setSaved(null);
                  setForm((prev) => ({ ...prev, speaker: event.target.value }));
                }}
              >
                {speakers.map((speaker) => (
                  <option key={speaker} value={speaker}>
                    {SPEAKER_LABELS[speaker] ?? speaker}
                  </option>
                ))}
              </select>
            </div>

            <div className="flex flex-col gap-1.5">
              <label htmlFor="settings-vad" className="text-sm font-medium">
                VAD stop, сек
              </label>
              <input
                id="settings-vad"
                type="number"
                min={0.05}
                max={2.0}
                step={0.05}
                className={INPUT_CLASS}
                value={form.vadStop}
                disabled={busy}
                onChange={(event) => {
                  setSaved(null);
                  setForm((prev) => ({ ...prev, vadStop: event.target.value }));
                }}
              />
              <p className="text-xs text-muted-foreground">
                Тишина после речи, после которой реплика считается законченной (0.05–2.0 с).
              </p>
            </div>

            <div className="flex flex-col gap-1.5">
              <label htmlFor="settings-idle" className="text-sm font-medium">
                Idle timeout, сек
              </label>
              <input
                id="settings-idle"
                type="number"
                min={10}
                max={3600}
                step={10}
                className={INPUT_CLASS}
                value={form.idleTimeout}
                disabled={busy}
                onChange={(event) => {
                  setSaved(null);
                  setForm((prev) => ({ ...prev, idleTimeout: event.target.value }));
                }}
              />
              <p className="text-xs text-muted-foreground">
                Пустая голосовая сессия закрывается через это время (10–3600 с).
              </p>
            </div>

            <p className="rounded-lg bg-secondary/60 px-3 py-2 text-xs text-muted-foreground">
              {data?.active_voice_session
                ? "Сейчас идёт голосовая сессия — изменения применятся после переподключения."
                : "Изменения применятся к следующей голосовой сессии."}
            </p>

            {error ? (
              <p
                role="alert"
                className="rounded-lg border border-red-300 bg-red-50 px-3 py-2 text-sm text-red-800 dark:border-red-900 dark:bg-red-950/40 dark:text-red-200"
              >
                {error}
              </p>
            ) : null}
            {saved ? (
              <p
                role="status"
                className="rounded-lg border border-emerald-300 bg-emerald-50 px-3 py-2 text-sm text-emerald-800 dark:border-emerald-900 dark:bg-emerald-950/40 dark:text-emerald-200"
              >
                {saved}
              </p>
            ) : null}

            <div className="flex flex-wrap items-center justify-end gap-2">
              <button
                type="button"
                className={BTN_SECONDARY}
                disabled={busy}
                onClick={() => void handleReset()}
              >
                {resetting ? "Сброс…" : "По умолчанию"}
              </button>
              <button
                type="button"
                className={BTN_SECONDARY}
                disabled={busy}
                onClick={onClose}
              >
                Закрыть
              </button>
              <button type="submit" className={BTN_PRIMARY} disabled={busy}>
                {saving ? "Сохранение…" : "Сохранить"}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
