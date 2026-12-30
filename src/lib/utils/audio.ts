type AudioSessionNavigator = Navigator & {
  audioSession?: { type: string };
};

export type AudioSessionType = "auto" | "play-and-record";

/** Audio Session API доступен не во всех браузерах — молча пропускаем. */
export function setAudioSessionType(type: AudioSessionType): void {
  try {
    const session = (navigator as AudioSessionNavigator).audioSession;
    if (session) session.type = type;
  } catch {
    // Audio Session API недоступен
  }
}
