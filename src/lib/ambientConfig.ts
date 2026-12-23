export interface AmbientConfig {
  idleEnabled: boolean;
  idleMinutes: number;
  oledProtection: boolean;
  preventSleep: boolean;
  dimAfterMinutes: number;
  sleepCurtainMinutes: number;
  skipDuringExam: boolean;
}

export const AMBIENT_STORAGE_KEY = "deutschdeck-ambient-v1";
export const AMBIENT_CHANGE_EVENT = "deutschdeck:ambient-config";

export const DEFAULT_AMBIENT_CONFIG: AmbientConfig = {
  idleEnabled: true,
  idleMinutes: 2,
  oledProtection: true,
  preventSleep: true,
  dimAfterMinutes: 10,
  sleepCurtainMinutes: 30,
  skipDuringExam: true,
};

export function loadAmbientConfig(): AmbientConfig {
  if (typeof window === "undefined") return { ...DEFAULT_AMBIENT_CONFIG };
  try {
    const raw = window.localStorage.getItem(AMBIENT_STORAGE_KEY);
    if (!raw) return { ...DEFAULT_AMBIENT_CONFIG };
    const parsed = JSON.parse(raw) as Partial<AmbientConfig>;
    return {
      idleEnabled: typeof parsed.idleEnabled === "boolean" ? parsed.idleEnabled : DEFAULT_AMBIENT_CONFIG.idleEnabled,
      idleMinutes: Number.isFinite(parsed.idleMinutes) ? Math.max(1, Math.min(30, Number(parsed.idleMinutes))) : DEFAULT_AMBIENT_CONFIG.idleMinutes,
      oledProtection: typeof parsed.oledProtection === "boolean" ? parsed.oledProtection : DEFAULT_AMBIENT_CONFIG.oledProtection,
      preventSleep: typeof parsed.preventSleep === "boolean" ? parsed.preventSleep : DEFAULT_AMBIENT_CONFIG.preventSleep,
      dimAfterMinutes: Number.isFinite(parsed.dimAfterMinutes) ? Math.max(0, Math.min(60, Number(parsed.dimAfterMinutes))) : DEFAULT_AMBIENT_CONFIG.dimAfterMinutes,
      sleepCurtainMinutes: Number.isFinite(parsed.sleepCurtainMinutes) ? Math.max(0, Math.min(180, Number(parsed.sleepCurtainMinutes))) : DEFAULT_AMBIENT_CONFIG.sleepCurtainMinutes,
      skipDuringExam: typeof parsed.skipDuringExam === "boolean" ? parsed.skipDuringExam : DEFAULT_AMBIENT_CONFIG.skipDuringExam,
    };
  } catch {
    return { ...DEFAULT_AMBIENT_CONFIG };
  }
}

export function saveAmbientConfig(next: AmbientConfig): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(AMBIENT_STORAGE_KEY, JSON.stringify(next));
    window.dispatchEvent(new CustomEvent<AmbientConfig>(AMBIENT_CHANGE_EVENT, { detail: next }));
  } catch {
    // ignore storage errors
  }
}
