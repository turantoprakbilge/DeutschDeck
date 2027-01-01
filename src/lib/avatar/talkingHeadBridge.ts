import { AVATAR_PERSONAS } from "../../../shared/constants.ts";
import type { AvatarPersonaId } from "../../../shared/types.ts";
import { assetUrl } from "../assets.ts";
import { buildApproxWordTimings } from "./pcmUtils.ts";

export type TalkingHeadStatus = "idle" | "loading" | "ready" | "error";

function supportsWebGL2(): boolean {
  try {
    const canvas = document.createElement("canvas");
    return Boolean(window.WebGL2RenderingContext && canvas.getContext("webgl2"));
  } catch {
    return false;
  }
}

interface TalkingHeadInstance {
  showAvatar: (
    avatar: {
      url: string;
      body?: "M" | "F";
      avatarMood?: string;
      lipsyncLang?: string;
    },
    onProgress?: (ev: { loaded?: number; total?: number }) => void,
  ) => Promise<void>;
  speakAudio: (
    audioObj: {
      audio: AudioBuffer;
      words?: string[];
      wtimes?: number[];
      wdurations?: number[];
    },
    opt?: { lipsyncLang?: string },
  ) => void;
  stopSpeaking: () => void;
  setMood: (mood: string) => void;
  setFixedValue?: (mt: string, val: number | null) => void;
  start?: () => void;
  stop?: () => void;
  dispose?: () => void;
  opt?: { onSpeaking?: (isSpeaking: boolean) => void };
}

/**
 * Lazy-loaded MIT TalkingHead (WebGL Three.js) wrapper with native German visemes (`lipsync-de`),
 * realistic blinking, eye gaze, breathing, and mood states — 100% free & unlimited!
 */
export class TalkingHeadBridge {
  private head: TalkingHeadInstance | null = null;
  private status: TalkingHeadStatus = "idle";
  private loadedPersona: AvatarPersonaId | null = null;
  private loadSeq = 0;
  private onStatus?: (status: TalkingHeadStatus, message?: string) => void;
  private onSpeakingChange?: (speaking: boolean) => void;
  private livePulseTimer: number | null = null;

  constructor(opts?: {
    onStatus?: (status: TalkingHeadStatus, message?: string) => void;
    onSpeakingChange?: (speaking: boolean) => void;
  }) {
    this.onStatus = opts?.onStatus;
    this.onSpeakingChange = opts?.onSpeakingChange;
  }

  getStatus(): TalkingHeadStatus {
    return this.status;
  }

  private setStatus(status: TalkingHeadStatus, message?: string): void {
    this.status = status;
    this.onStatus?.(status, message);
  }

  async load(container: HTMLElement, personaId: AvatarPersonaId): Promise<void> {
    if (!supportsWebGL2()) {
      const msg = "WebGL2 is unavailable on this device — using Studio Portrait HD.";
      this.setStatus("error", msg);
      throw new Error(msg);
    }

    if (this.head && this.loadedPersona === personaId && this.status === "ready") {
      return;
    }

    const seq = ++this.loadSeq;
    this.setStatus("loading", `Loading ${AVATAR_PERSONAS[personaId]?.name ?? "3D"} avatar…`);
    try {
      const persona = AVATAR_PERSONAS[personaId] ?? AVATAR_PERSONAS.anna;
      const modelUrl = /^https?:\/\//i.test(persona.glbUrl)
        ? persona.glbUrl
        : assetUrl(persona.glbUrl);

      if (!this.head) {
        const mod = await import("@met4citizen/talkinghead");
        if (seq !== this.loadSeq) return;
        const TalkingHeadCtor = mod.TalkingHead as unknown as new (
          node: HTMLElement,
          opts: Record<string, unknown>,
        ) => TalkingHeadInstance;

        this.head = new TalkingHeadCtor(container, {
          cameraView: "head",
          cameraDistance: 0.56,
          cameraY: 0.02,
          lipsyncModules: ["de", "en"],
          lipsyncLang: "de",
          lightAmbientIntensity: 0.9,
          lightDirectIntensity: 1.25,
          lightSpotIntensity: 0.55,
          avatarMood: "neutral",
          modelFPS: 30,
          modelPixelRatio: Math.min(window.devicePixelRatio || 1, 2),
        });
      }

      await this.head.showAvatar(
        {
          url: modelUrl,
          body: persona.glbBody,
          avatarMood: "neutral",
          lipsyncLang: "de",
        },
        (ev) => {
          if (seq !== this.loadSeq) return;
          if (ev?.total && ev.loaded) {
            const pct = Math.min(100, Math.round((ev.loaded / ev.total) * 100));
            this.setStatus("loading", `Loading ${persona.name} 3D (${pct}%)…`);
          }
        },
      );

      if (seq !== this.loadSeq) return;
      this.loadedPersona = personaId;
      this.setStatus("ready");
    } catch (err) {
      if (seq !== this.loadSeq) return;
      const msg =
        err instanceof Error ? err.message : "Could not load 3D TalkingHead avatar.";
      this.setStatus("error", msg);
      throw err;
    }
  }

  /**
   * Plays an audio blob with native German `lipsync-de` viseme synchronization on the 3D head.
   */
  async speakBlob(blob: Blob, text: string): Promise<void> {
    if (!this.head || this.status !== "ready") return;
    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    const ctx = new AudioCtx();
    try {
      const ab = await blob.arrayBuffer();
      const buffer = await ctx.decodeAudioData(ab.slice(0));
      const { words, wtimes, wdurations } = buildApproxWordTimings(
        text,
        buffer.duration * 1000,
      );
      this.onSpeakingChange?.(true);
      this.head.speakAudio(
        { audio: buffer, words, wtimes, wdurations },
        { lipsyncLang: "de" },
      );
      window.setTimeout(() => {
        this.onSpeakingChange?.(false);
      }, Math.max(250, Math.round(buffer.duration * 1000) + 120));
    } finally {
      ctx.close().catch(() => {});
    }
  }

  /**
   * Animates mouth/jaw morph targets smoothly in real time during Gemini Live PCM streaming.
   */
  setLiveAudioLevel(level: number): void {
    if (!this.head || this.status !== "ready" || !this.head.setFixedValue) return;
    const clamped = Math.max(0, Math.min(1, level));
    if (clamped < 0.04) {
      this.head.setFixedValue("jawOpen", 0);
      this.head.setFixedValue("mouthFunnel", 0);
      return;
    }
    const now = performance.now() / 110;
    this.head.setFixedValue("jawOpen", Math.min(0.68, clamped * 0.78));
    this.head.setFixedValue("mouthFunnel", Math.max(0, Math.sin(now) * clamped * 0.25));
    this.head.setFixedValue("mouthSmileLeft", 0.14);
    this.head.setFixedValue("mouthSmileRight", 0.14);

    if (this.livePulseTimer !== null) window.clearTimeout(this.livePulseTimer);
    this.livePulseTimer = window.setTimeout(() => {
      this.head?.setFixedValue?.("jawOpen", null);
      this.head?.setFixedValue?.("mouthFunnel", null);
      this.livePulseTimer = null;
    }, 260);
  }

  setMood(mood: "neutral" | "happy" | "thinking"): void {
    try {
      this.head?.setMood(mood === "thinking" ? "neutral" : mood);
    } catch {
      // ignore
    }
  }

  stopSpeaking(): void {
    try {
      this.head?.stopSpeaking();
      this.head?.setFixedValue?.("jawOpen", null);
      this.head?.setFixedValue?.("mouthFunnel", null);
    } catch {
      // ignore
    }
    this.onSpeakingChange?.(false);
  }

  dispose(): void {
    if (this.livePulseTimer !== null) {
      window.clearTimeout(this.livePulseTimer);
      this.livePulseTimer = null;
    }
    try {
      this.head?.stopSpeaking();
      this.head?.stop?.();
      this.head?.dispose?.();
    } catch {
      // ignore
    }
    this.head = null;
    this.loadedPersona = null;
    this.status = "idle";
  }
}
