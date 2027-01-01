import type { AvatarPersonaId } from "../../../shared/types.ts";
import { api } from "../api.ts";

export type SimliStatus = "idle" | "connecting" | "connected" | "error";

export interface SimliBridgeCallbacks {
  onStatusChange?: (status: SimliStatus, message?: string) => void;
  onSpeakingChange?: (speaking: boolean) => void;
  onError?: (message: string) => void;
}

const SIMLI_CHUNK_BYTES = 6000; // ~187ms of 16 kHz PCM16 mono

/**
 * Lazy-loaded wrapper around Simli Trinity-2 WebRTC SDK (simli-client v3).
 * Streams hyper-realistic lip-synced human video from ANY German voice audio (PCM16 16kHz).
 * Free tier: 50 minutes/month, no credit card required (app.simli.com).
 */
export class SimliAvatarBridge {
  private client: import("simli-client").SimliClient | null = null;
  private status: SimliStatus = "idle";
  private callbacks: SimliBridgeCallbacks;

  constructor(callbacks: SimliBridgeCallbacks) {
    this.callbacks = callbacks;
  }

  getStatus(): SimliStatus {
    return this.status;
  }

  isConnected(): boolean {
    return this.status === "connected" && this.client !== null;
  }

  private setStatus(status: SimliStatus, message?: string): void {
    this.status = status;
    this.callbacks.onStatusChange?.(status, message);
  }

  async connect(opts: {
    videoElement: HTMLVideoElement;
    audioElement: HTMLAudioElement;
    personaId: AvatarPersonaId;
    faceId?: string;
  }): Promise<void> {
    await this.disconnect();
    this.setStatus("connecting");
    try {
      const [{ session_token }, { SimliClient, LogLevel }] = await Promise.all([
        api.getSimliToken({ personaId: opts.personaId, faceId: opts.faceId }),
        import("simli-client"),
      ]);

      const client = new SimliClient(
        session_token,
        opts.videoElement,
        opts.audioElement,
        null, // default LiveKit transport
        LogLevel.ERROR,
      );
      this.client = client;

      client.on("start", () => {
        this.setStatus("connected");
      });
      client.on("speaking", () => {
        this.callbacks.onSpeakingChange?.(true);
      });
      client.on("silent", () => {
        this.callbacks.onSpeakingChange?.(false);
      });
      client.on("startup_error", (msg) => {
        this.setStatus("error", msg);
        this.callbacks.onError?.(msg);
      });
      client.on("error", (detail) => {
        this.setStatus("error", detail);
        this.callbacks.onError?.(detail);
      });
      client.on("stop", () => {
        if (this.status === "connected") {
          this.setStatus("idle");
        }
      });

      await client.start();
      if (this.status === "connecting") {
        this.setStatus("connected");
      }
    } catch (err) {
      const msg =
        err instanceof Error
          ? err.message
          : "Could not start Simli live video avatar.";
      this.client = null;
      this.setStatus("error", msg);
      this.callbacks.onError?.(msg);
      throw err;
    }
  }

  sendPcm16k(pcmBytes: Uint8Array): void {
    if (!this.client || this.status !== "connected" || pcmBytes.byteLength < 2) return;
    for (let offset = 0; offset < pcmBytes.byteLength; offset += SIMLI_CHUNK_BYTES) {
      const end = Math.min(offset + SIMLI_CHUNK_BYTES, pcmBytes.byteLength);
      const slice = pcmBytes.subarray(offset, end);
      try {
        this.client.sendAudioData(slice);
      } catch {
        // Ignore transient send failures during teardown
        break;
      }
    }
  }

  clearBuffer(): void {
    try {
      this.client?.ClearBuffer();
    } catch {
      // ignore
    }
  }

  async disconnect(): Promise<void> {
    const c = this.client;
    this.client = null;
    this.callbacks.onSpeakingChange?.(false);
    if (c) {
      try {
        await c.stop();
      } catch {
        // ignore
      }
    }
    if (this.status !== "idle") {
      this.setStatus("idle");
    }
  }
}
