import {
  SETTINGS_LIMITS,
  SETTINGS_VALIDATION,
} from "../../config/settings";
import type { SettingsData, SettingsPatch } from "../api";

export interface SettingsFormState {
  speaker: string;
  vadStop: string;
  idleTimeout: string;
}

export function formFromSettings(data: SettingsData): SettingsFormState {
  return {
    speaker: data.tts_speaker,
    vadStop: String(data.voice_vad_stop_secs),
    idleTimeout: String(data.voice_idle_timeout_secs),
  };
}

export type SettingsValidationResult =
  | { ok: true; patch: Required<SettingsPatch> }
  | { ok: false; error: string };

/** Валидация числовых настроек голоса перед PATCH. */
export function validateSettingsForm(form: SettingsFormState): SettingsValidationResult {
  const vad = Number(form.vadStop.replace(",", "."));
  if (
    !Number.isFinite(vad) ||
    vad < SETTINGS_LIMITS.vadStop.min ||
    vad > SETTINGS_LIMITS.vadStop.max
  ) {
    return { ok: false, error: SETTINGS_VALIDATION.vadStop };
  }

  const idle = Number(form.idleTimeout);
  if (
    !Number.isInteger(idle) ||
    idle < SETTINGS_LIMITS.idleTimeout.min ||
    idle > SETTINGS_LIMITS.idleTimeout.max
  ) {
    return { ok: false, error: SETTINGS_VALIDATION.idleTimeout };
  }

  return {
    ok: true,
    patch: {
      tts_speaker: form.speaker,
      voice_vad_stop_secs: vad,
      voice_idle_timeout_secs: idle,
    },
  };
}
