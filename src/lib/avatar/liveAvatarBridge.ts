import type { AvatarPersonaId } from "../../../shared/types.ts";
import { api } from "../api.ts";
import { bytesToBase64 } from "./pcmUtils.ts";

export type LiveAvatarStatus = "idle" | "connecting" | "connected" | "error";

export interface LiveAvatarBridgeCallbacks {
  onStatusChange?: (status: LiveAvatarStatus, message?: string) => void;
  onSpeakingChange?: (speaking: boolean) => void;
  onError?: (message: string) => void;
}

// Frame 24 kHz mono PCM16 into ~1.2 s blocks (57,600 bytes) so LiveAvatar LITE mode
// lip-syncs smoothly without firing rapid start/stop flicker on tiny 20 ms chunks.
const LIVEAVATAR_FRAME_BYTES = 57_600;

/**
 * Lazy-loaded wrapper around HeyGen LiveAvatar WebRTC SDK (`@heygen/liveavatar-web-sdk`).
 * Uses LITE mode (`voiceChat: { autoStart: false }`) so it works on BOTH Desktop WebView2
 * and Android Capacitor WebView with ZERO microphone permission prompts!
 * Supports free sandbox testing (`is_sandbox: true`) and standard developer credits (app.liveavatar.com).
 */
export class LiveAvatarBridge {
  private session: import("@heygen/liveavatar-web-sdk").LiveAvatarSession | null = null;
  private status: LiveAvatarStatus = "idle";
  private callbacks: LiveAvatarBridgeCallbacks;
  private liveBuffer: Uint8Array[] = [];
  private liveBufferedBytes = 0;
  private flushTimer: number | null = null;

  constructor(callbacks: LiveAvatarBridgeCallbacks) {
    this.callbacks = callbacks;
  }

  setCallbacks(callbacks: LiveAvatarBridgeCallbacks): void {
    this.callbacks = callbacks;
  }

  getStatus(): LiveAvatarStatus {
    return this.status;
  }

  isConnected(): boolean {
    return this.status === "connected" && this.session !== null;
  }

  private setStatus(status: LiveAvatarStatus, message?: string): void {
    this.status = status;
    this.callbacks.onStatusChange?.(status, message);
  }

  async connect(opts: {
    videoElement: HTMLVideoElement;
    personaId: AvatarPersonaId;
    avatarId?: string;
    sandbox?: boolean;
  }): Promise<void> {
    await this.disconnect();
    this.setStatus("connecting");
    try {
      const [{ session_token }, sdk] = await Promise.all([
        api.getLiveAvatarToken({
          personaId: opts.personaId,
          avatarId: opts.avatarId,
          sandbox: opts.sandbox,
        }),
        import("@heygen/liveavatar-web-sdk"),
      ]);

      const { LiveAvatarSession, SessionEvent, AgentEventsEnum } = sdk;
      const session = new LiveAvatarSession(session_token, {
        autoKeepAlive: true,
        // Critical for Android Capacitor WebView: never open microphone automatically!
        voiceChat: { autoStart: false, defaultMuted: true },
      });
      this.session = session;

      session.on(SessionEvent.SESSION_STREAM_READY, () => {
        if (this.session !== session) return;
        try {
          opts.videoElement.muted = false;
          session.attach(opts.videoElement);
        } catch {
          // ignore attach race
        }
        this.setStatus("connected");
      });
      session.on(SessionEvent.SESSION_DISCONNECTED, () => {
        if (this.session === session && this.status === "connected") {
          this.setStatus("idle");
        }
      });
      session.on(AgentEventsEnum.AVATAR_SPEAK_STARTED, () => {
        if (this.session === session) this.callbacks.onSpeakingChange?.(true);
      });
      session.on(AgentEventsEnum.AVATAR_SPEAK_ENDED, () => {
        if (this.session === session) this.callbacks.onSpeakingChange?.(false);
      });

      await session.start();
      if (this.status === "connecting") {
        try {
          opts.videoElement.muted = false;
          session.attach(opts.videoElement);
        } catch {
          // ignore
        }
        this.setStatus("connected");
      }
    } catch (err) {
      const msg =
        err instanceof Error
          ? err.message
          : "Could not start HeyGen LiveAvatar session.";
      this.session = null;
      this.setStatus("error", msg);
      this.callbacks.onError?.(msg);
      throw err;
    }
  }

  /**
   * Sends a full decoded 24 kHz mono PCM16 utterance directly to LiveAvatar LITE mode.
   */
  sendFullPcm24k(pcm24kBytes: Uint8Array): void {
    if (!this.session || this.status !== "connected" || pcm24kBytes.byteLength < 2) return;
    const usable = pcm24kBytes.byteLength - (pcm24kBytes.byteLength % 2);
    const aligned = pcm24kBytes.subarray(0, usable);
    try {
      this.callbacks.onSpeakingChange?.(true);
      this.session.repeatAudio(bytesToBase64(aligned));
    } catch (err) {
      this.callbacks.onError?.(
        err instanceof Error ? err.message : "LiveAvatar audio send failed.",
      );
    }
  }

  /**
   * Coalesces streaming Gemini Live 1 24 kHz PCM chunks into smooth ~1.2 s blocks
   * to prevent chunk-chopping in LiveAvatar LITE mode.
   */
  enqueueLivePcm24k(pcm24kBytes: Uint8Array): void {
    if (!this.session || this.status !== "connected" || pcm24kBytes.byteLength < 2) return;
    this.liveBuffer.push(pcm24kBytes.slice());
    this.liveBufferedBytes += pcm24kBytes.byteLength;
    if (this.liveBufferedBytes >= LIVEAVATAR_FRAME_BYTES) {
      this.flushLiveBuffer();
      return;
    }
    if (this.flushTimer !== null) window.clearTimeout(this.flushTimer);
    this.flushTimer = window.setTimeout(() => {
      this.flushLiveBuffer();
    }, 550);
  }

  private flushLiveBuffer(): void {
    if (this.flushTimer !== null) {
      window.clearTimeout(this.flushTimer);
      this.flushTimer = null;
    }
    if (!this.session || this.liveBufferedBytes < 2) {
      this.liveBuffer = [];
      this.liveBufferedBytes = 0;
      return;
    }
    const merged = new Uint8Array(this.liveBufferedBytes);
    let offset = 0;
    for (const chunk of this.liveBuffer) {
      merged.set(chunk, offset);
      offset += chunk.byteLength;
    }
    this.liveBuffer = [];
    this.liveBufferedBytes = 0;
    this.sendFullPcm24k(merged);
  }

  interrupt(): void {
    if (this.flushTimer !== null) {
      window.clearTimeout(this.flushTimer);
      this.flushTimer = null;
    }
    this.liveBuffer = [];
    this.liveBufferedBytes = 0;
    try {
      this.session?.interrupt();
    } catch {
      // ignore
    }
    this.callbacks.onSpeakingChange?.(false);
  }

  async disconnect(): Promise<void> {
    if (this.flushTimer !== null) {
      window.clearTimeout(this.flushTimer);
      this.flushTimer = null;
    }
    this.liveBuffer = [];
    this.liveBufferedBytes = 0;
    const s = this.session;
    this.session = null;
    this.callbacks.onSpeakingChange?.(false);
    if (s) {
      try {
        await s.stop();
      } catch {
        // ignore
      }
    }
    if (this.status !== "idle") {
      this.setStatus("idle");
    }
  }
}
