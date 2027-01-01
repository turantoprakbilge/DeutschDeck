import type { AvatarPersonaId } from "../../../shared/types.ts";
import { api } from "../api.ts";

export type AnamStatus = "idle" | "connecting" | "connected" | "error";

export interface AnamBridgeCallbacks {
  onStatusChange?: (status: AnamStatus, message?: string) => void;
  onSpeakingChange?: (speaking: boolean) => void;
  onError?: (message: string) => void;
}

const ANAM_CHUNK_BYTES = 6400; // ~200 ms of 16 kHz PCM16 mono

/**
 * Lazy-loaded wrapper around Anam Cara-4.1 Express WebRTC SDK (`@anam-ai/js-sdk` v4).
 * Uses Audio Passthrough mode (`disableInputAudio: true`) so it runs cleanly on BOTH
 * Desktop WebView2 and Android Capacitor WebView with ZERO microphone permission prompts.
 * Free tier: 30 minutes/month, no credit card required (lab.anam.ai).
 */
export class AnamAvatarBridge {
  private client: import("@anam-ai/js-sdk").AnamClient | null = null;
  private audioInput: import("@anam-ai/js-sdk").AgentAudioInputStream | null = null;
  private status: AnamStatus = "idle";
  private callbacks: AnamBridgeCallbacks;
  private endTimer: number | null = null;

  constructor(callbacks: AnamBridgeCallbacks) {
    this.callbacks = callbacks;
  }

  setCallbacks(callbacks: AnamBridgeCallbacks): void {
    this.callbacks = callbacks;
  }

  getStatus(): AnamStatus {
    return this.status;
  }

  isConnected(): boolean {
    return this.status === "connected" && this.client !== null && this.audioInput !== null;
  }

  private setStatus(status: AnamStatus, message?: string): void {
    this.status = status;
    this.callbacks.onStatusChange?.(status, message);
  }

  async connect(opts: {
    videoElement: HTMLVideoElement;
    personaId: AvatarPersonaId;
    avatarId?: string;
  }): Promise<void> {
    await this.disconnect();
    this.setStatus("connecting");
    try {
      const [{ sessionToken }, { createClient, AnamEvent }] = await Promise.all([
        api.getAnamToken({ personaId: opts.personaId, avatarId: opts.avatarId }),
        import("@anam-ai/js-sdk"),
      ]);

      // disableInputAudio: true ensures no mic popup / crash on Android WebView!
      const client = createClient(sessionToken, {
        disableInputAudio: true,
        metrics: { disableClientMetrics: true },
      });
      this.client = client;

      client.addListener(AnamEvent.CONNECTION_CLOSED, () => {
        if (this.client === client && this.status === "connected") {
          this.setStatus("idle");
        }
      });
      client.addListener(AnamEvent.MESSAGE_DELIVERY_FAILED, (msg) => {
        this.callbacks.onError?.(typeof msg === "string" ? msg : "Anam delivery failed.");
      });
      client.addListener(AnamEvent.VIDEO_PLAY_STARTED, () => {
        if (this.client === client) {
          this.setStatus("connected");
        }
      });

      // Ensure video element has a stable DOM id for streamToVideoElement
      if (!opts.videoElement.id) {
        opts.videoElement.id = `dd-anam-video-${Date.now()}`;
      }
      opts.videoElement.muted = false;
      await client.streamToVideoElement(opts.videoElement.id);

      const audioInput = client.createAgentAudioInputStream({
        encoding: "pcm_s16le",
        sampleRate: 16000,
        channels: 1,
      });
      this.audioInput = audioInput;
      this.setStatus("connected");
    } catch (err) {
      const msg =
        err instanceof Error ? err.message : "Could not connect to Anam live video avatar.";
      this.client = null;
      this.audioInput = null;
      this.setStatus("error", msg);
      this.callbacks.onError?.(msg);
      throw err;
    }
  }

  /**
   * Streams raw 16 kHz PCM16 mono bytes into Anam's Cara-4.1 audio passthrough channel.
   */
  sendPcm16k(pcmBytes: Uint8Array, endTurn = false): void {
    if (!this.audioInput || this.status !== "connected" || pcmBytes.byteLength < 2) return;
    this.callbacks.onSpeakingChange?.(true);
    for (let offset = 0; offset < pcmBytes.byteLength; offset += ANAM_CHUNK_BYTES) {
      const end = Math.min(offset + ANAM_CHUNK_BYTES, pcmBytes.byteLength);
      const slice = pcmBytes.slice(offset, end);
      try {
        this.audioInput.sendAudioChunk(slice);
      } catch {
        break;
      }
    }
    if (this.endTimer !== null) window.clearTimeout(this.endTimer);
    if (endTurn) {
      try {
        this.audioInput.endSequence();
      } catch {
        // ignore
      }
      const durationMs = Math.max(300, Math.round((pcmBytes.byteLength / 32000) * 1000) + 250);
      this.endTimer = window.setTimeout(() => {
        this.callbacks.onSpeakingChange?.(false);
        this.endTimer = null;
      }, durationMs);
    } else {
      // Auto-close live utterance slightly after chunks stop arriving
      this.endTimer = window.setTimeout(() => {
        try {
          this.audioInput?.endSequence();
        } catch {
          // ignore
        }
        this.callbacks.onSpeakingChange?.(false);
        this.endTimer = null;
      }, 650);
    }
  }

  interrupt(): void {
    if (this.endTimer !== null) {
      window.clearTimeout(this.endTimer);
      this.endTimer = null;
    }
    try {
      this.client?.interruptPersona();
    } catch {
      // ignore
    }
    this.callbacks.onSpeakingChange?.(false);
  }

  async disconnect(): Promise<void> {
    if (this.endTimer !== null) {
      window.clearTimeout(this.endTimer);
      this.endTimer = null;
    }
    const c = this.client;
    this.client = null;
    this.audioInput = null;
    this.callbacks.onSpeakingChange?.(false);
    if (c) {
      try {
        await c.stopStreaming();
      } catch {
        // ignore
      }
    }
    if (this.status !== "idle") {
      this.setStatus("idle");
    }
  }
}
