import {
  base64ToBytes,
  bytesToBase64,
  computeRmsLevel,
  downsampleInt16,
  float32ToInt16,
  int16ToBytes,
  isLeadingZeroPcmChunk,
  resampleFloat32,
} from "./pcmUtils.ts";

export type LiveConnectionState = "idle" | "connecting" | "live" | "error" | "closed";

export interface LiveSessionStartConfig {
  surface: "interactions" | "bidi";
  interactionId?: string;
  authToken: string;
  systemInstruction?: string;
  voice?: string;
  part: 1 | 2 | 3;
}

export interface LiveClientCallbacks {
  onStateChange?: (state: LiveConnectionState, message?: string) => void;
  onAudio24k?: (pcm24kBytes: Uint8Array) => void;
  onAudio16k?: (pcm16kBytes: Uint8Array) => void;
  onInterrupted?: () => void;
  onTranscript?: (evt: {
    source: "user" | "model";
    text: string;
    isFinal: boolean;
  }) => void;
  onMicLevel?: (level: number) => void;
  onError?: (message: string) => void;
}

/**
 * Browser WebSocket client for Gemini Live 1 (gemini-live-1, v1beta).
 * Supports both Live Interactions API (ephemeral auth_token) and BidiGenerateContent
 * constrained ephemeral tokens — never touches GEMINI_API_KEY in the browser.
 */
export class GeminiLiveClient {
  private ws: WebSocket | null = null;
  private mediaStream: MediaStream | null = null;
  private micCtx: AudioContext | null = null;
  private processor: ScriptProcessorNode | null = null;
  private micSource: MediaStreamAudioSourceNode | null = null;
  private callbacks: LiveClientCallbacks;
  private config: LiveSessionStartConfig | null = null;
  private state: LiveConnectionState = "idle";
  private micMuted = false;
  private userTranscriptBuf = "";
  private modelTranscriptBuf = "";
  private transcriptSources = new Map<string, "user" | "model">();
  private lastTranscriptSource: "user" | "model" = "model";
  private closedManually = false;
  private gotFirstAudio = false;

  constructor(callbacks: LiveClientCallbacks) {
    this.callbacks = callbacks;
  }

  private setState(state: LiveConnectionState, message?: string): void {
    this.state = state;
    this.callbacks.onStateChange?.(state, message);
  }

  getState(): LiveConnectionState {
    return this.state;
  }

  setMuted(muted: boolean): void {
    this.micMuted = muted;
    if (this.mediaStream) {
      for (const track of this.mediaStream.getAudioTracks()) {
        track.enabled = !muted;
      }
    }
    if (muted) this.callbacks.onMicLevel?.(0);
  }

  async start(config: LiveSessionStartConfig): Promise<void> {
    this.stop();
    this.closedManually = false;
    this.gotFirstAudio = false;
    this.config = config;
    this.userTranscriptBuf = "";
    this.modelTranscriptBuf = "";
    this.transcriptSources.clear();
    this.lastTranscriptSource = "model";
    this.setState("connecting");

    try {
      this.mediaStream = await navigator.mediaDevices.getUserMedia({
        audio: {
          echoCancellation: true,
          noiseSuppression: true,
          autoGainControl: true,
          channelCount: 1,
        },
        video: false,
      });
    } catch (err) {
      const msg =
        err instanceof Error
          ? `Microphone permission denied or unavailable: ${err.message}`
          : "Microphone access is required for Live Voice Exam mode.";
      this.setState("error", msg);
      this.callbacks.onError?.(msg);
      throw new Error(msg);
    }

    const encodedToken = encodeURIComponent(config.authToken);
    const wsUrl =
      config.surface === "interactions"
        ? `wss://generativelanguage.googleapis.com/v1beta/interactions/live?auth_token=${encodedToken}`
        : `wss://generativelanguage.googleapis.com/ws/google.ai.generativelanguage.v1beta.GenerativeService.BidiGenerateContentConstrained?access_token=${encodedToken}`;

    await new Promise<void>((resolve, reject) => {
      let settled = false;
      const ws = new WebSocket(wsUrl);
      this.ws = ws;

      const timer = window.setTimeout(() => {
        if (!settled) {
          settled = true;
          const msg = "Gemini Live connection timed out.";
          this.setState("error", msg);
          this.stop();
          reject(new Error(msg));
        }
      }, 15_000);

      ws.onopen = () => {
        if (config.surface === "interactions" && config.interactionId) {
          ws.send(
            JSON.stringify({
              event_type: "interaction.connect",
              id: config.interactionId,
            }),
          );
          // Kick off opening German greeting from examiner immediately
          ws.send(
            JSON.stringify({
              event_type: "input",
              content: [
                {
                  type: "text",
                  text: `Bitte begrüße mich jetzt freundlich als telc B1 ${config.part === 1 ? "Prüfer/in" : "Gesprächspartner/in"} und starte sofort Teil ${config.part}.`,
                },
              ],
            }),
          );
        } else {
          // BidiGenerateContentConstrained uses server-locked setup from ephemeral token
          ws.send(
            JSON.stringify({
              setup: {},
            }),
          );
        }
        this.startMicCapture();
        this.setState("live");
        if (!settled) {
          settled = true;
          window.clearTimeout(timer);
          resolve();
        }
      };

      ws.onmessage = async (event) => {
        try {
          const text =
            typeof event.data === "string"
              ? event.data
              : event.data instanceof Blob
                ? await event.data.text()
                : new TextDecoder().decode(event.data as ArrayBuffer);
          const msg = JSON.parse(text) as Record<string, unknown>;
          this.handleServerMessage(msg);
        } catch {
          // Ignore malformed frame
        }
      };

      ws.onerror = () => {
        const errMsg = "Gemini Live WebSocket error. Check network or free-tier quota (20/day).";
        if (!settled) {
          settled = true;
          window.clearTimeout(timer);
          this.setState("error", errMsg);
          this.callbacks.onError?.(errMsg);
          reject(new Error(errMsg));
        } else if (!this.closedManually) {
          this.setState("error", errMsg);
          this.callbacks.onError?.(errMsg);
        }
      };

      ws.onclose = (ev) => {
        window.clearTimeout(timer);
        if (!settled) {
          settled = true;
          const reason = ev.reason || `Connection closed (${ev.code})`;
          this.setState("error", reason);
          reject(new Error(reason));
          return;
        }
        if (!this.closedManually) {
          this.setState("closed", ev.reason || undefined);
        }
      };
    });
  }

  private handleServerMessage(msg: Record<string, unknown>): void {
    const surface = this.config?.surface ?? "interactions";

    if (surface === "interactions") {
      const eventType = String(msg.event_type || "");
      if (eventType === "output.audio.append" && typeof msg.data === "string") {
        this.emitAudio24kBase64(msg.data);
      } else if (eventType === "output.interrupted") {
        this.flushModelTranscript();
        this.callbacks.onInterrupted?.();
      } else if (eventType === "output.transcript.start") {
        const src: "user" | "model" = msg.source === "user" ? "user" : "model";
        this.lastTranscriptSource = src;
        if (typeof msg.transcript_id === "string") {
          this.transcriptSources.set(msg.transcript_id, src);
        }
        if (src === "user") this.userTranscriptBuf = "";
        else this.modelTranscriptBuf = "";
      } else if (eventType === "output.transcript.delta" && typeof msg.text === "string") {
        const txId = typeof msg.transcript_id === "string" ? msg.transcript_id : "";
        const source: "user" | "model" =
          msg.source === "user" || msg.source === "model"
            ? msg.source
            : (txId ? this.transcriptSources.get(txId) : undefined) ?? this.lastTranscriptSource;
        if (source === "user") {
          this.userTranscriptBuf = msg.text.length > this.userTranscriptBuf.length && msg.text.startsWith(this.userTranscriptBuf)
            ? msg.text
            : this.userTranscriptBuf + msg.text;
          this.callbacks.onTranscript?.({ source: "user", text: this.userTranscriptBuf, isFinal: false });
        } else {
          this.modelTranscriptBuf += msg.text;
          this.callbacks.onTranscript?.({ source: "model", text: this.modelTranscriptBuf, isFinal: false });
        }
      } else if (eventType === "output.transcript.stop") {
        const txId = typeof msg.transcript_id === "string" ? msg.transcript_id : "";
        const source: "user" | "model" =
          msg.source === "user" || msg.source === "model"
            ? msg.source
            : (txId ? this.transcriptSources.get(txId) : undefined) ?? this.lastTranscriptSource;
        const finalText = (typeof msg.text === "string" && msg.text.trim()) || (source === "user" ? this.userTranscriptBuf : this.modelTranscriptBuf);
        if (finalText.trim()) {
          this.callbacks.onTranscript?.({ source, text: finalText.trim(), isFinal: true });
        }
        if (txId) this.transcriptSources.delete(txId);
        if (source === "user") this.userTranscriptBuf = "";
        else this.modelTranscriptBuf = "";
      } else if (eventType === "error") {
        const errObj = msg.error as { message?: string; code?: string } | undefined;
        const message = errObj?.message || errObj?.code || "Gemini Live error";
        this.callbacks.onError?.(message);
        this.setState("error", message);
      }
      return;
    }

    // BidiGenerateContent surface
    if (msg.setupComplete && this.config) {
      this.sendTextTurn(
        `Bitte begrüße mich jetzt freundlich auf Deutsch als telc B1 ${this.config.part === 1 ? "Prüfer/in" : "Gesprächspartner/in"} und starte sofort Teil ${this.config.part}.`,
        "immediate",
      );
      return;
    }

    const sc = msg.serverContent as Record<string, unknown> | undefined;
    if (!sc) return;

    if (sc.interrupted) {
      this.flushModelTranscript();
      this.callbacks.onInterrupted?.();
    }

    const modelTurn = sc.modelTurn as { parts?: Array<{ inlineData?: { data?: string; mimeType?: string } }> } | undefined;
    if (modelTurn?.parts) {
      for (const part of modelTurn.parts) {
        if (part.inlineData?.data) {
          this.emitAudio24kBase64(part.inlineData.data);
        }
      }
    }

    const inTx = sc.inputTranscription as { text?: string } | undefined;
    if (inTx?.text) {
      this.userTranscriptBuf += inTx.text;
      this.callbacks.onTranscript?.({ source: "user", text: this.userTranscriptBuf.trim(), isFinal: false });
    }

    const outTx = sc.outputTranscription as { text?: string } | undefined;
    if (outTx?.text) {
      if (this.userTranscriptBuf.trim()) {
        this.callbacks.onTranscript?.({ source: "user", text: this.userTranscriptBuf.trim(), isFinal: true });
        this.userTranscriptBuf = "";
      }
      this.modelTranscriptBuf += outTx.text;
      this.callbacks.onTranscript?.({ source: "model", text: this.modelTranscriptBuf.trim(), isFinal: false });
    }

    if (sc.turnComplete) {
      if (this.userTranscriptBuf.trim()) {
        this.callbacks.onTranscript?.({ source: "user", text: this.userTranscriptBuf.trim(), isFinal: true });
        this.userTranscriptBuf = "";
      }
      this.flushModelTranscript();
    }
  }

  private flushModelTranscript(): void {
    if (this.modelTranscriptBuf.trim()) {
      this.callbacks.onTranscript?.({
        source: "model",
        text: this.modelTranscriptBuf.trim(),
        isFinal: true,
      });
      this.modelTranscriptBuf = "";
    }
  }

  private emitAudio24kBase64(b64: string): void {
    const bytes = base64ToBytes(b64);
    if (!this.gotFirstAudio && isLeadingZeroPcmChunk(bytes)) return;
    this.gotFirstAudio = true;
    this.callbacks.onAudio24k?.(bytes);
    if (this.callbacks.onAudio16k && bytes.byteLength >= 2) {
      const usable = bytes.byteLength - (bytes.byteLength % 2);
      const samples = new Int16Array(bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + usable));
      const down = downsampleInt16(samples, 24000, 16000);
      this.callbacks.onAudio16k(int16ToBytes(down));
    }
  }

  sendTextTurn(text: string, mode: "queue" | "immediate" = "immediate"): void {
    if (!this.ws || this.ws.readyState !== WebSocket.OPEN || !text.trim()) return;
    if (this.config?.surface === "interactions") {
      this.ws.send(
        JSON.stringify({
          event_type: "input",
          content: [{ type: "text", text: text.trim() }],
          mode,
        }),
      );
    } else {
      this.ws.send(
        JSON.stringify({
          realtimeInput: { text: text.trim() },
        }),
      );
    }
  }

  private startMicCapture(): void {
    if (!this.mediaStream) return;
    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    const ctx = new AudioCtx();
    this.micCtx = ctx;
    const src = ctx.createMediaStreamSource(this.mediaStream);
    this.micSource = src;

    // 4096-sample buffer -> ~85ms latency at 48kHz, universally supported across WebView2 & Android
    const processor = ctx.createScriptProcessor(4096, 1, 1);
    this.processor = processor;

    processor.onaudioprocess = (ev) => {
      if (this.micMuted || !this.ws || this.ws.readyState !== WebSocket.OPEN) return;
      const input = ev.inputBuffer.getChannelData(0);
      const rms = computeRmsLevel(input);
      this.callbacks.onMicLevel?.(rms);

      const resampled = resampleFloat32(input, ctx.sampleRate, 16000);
      const pcm16 = float32ToInt16(resampled);
      const b64 = bytesToBase64(int16ToBytes(pcm16));

      if (this.config?.surface === "interactions") {
        this.ws.send(
          JSON.stringify({
            event_type: "input.audio.append",
            data: b64,
          }),
        );
      } else {
        this.ws.send(
          JSON.stringify({
            realtimeInput: {
              audio: {
                data: b64,
                mimeType: "audio/pcm;rate=16000",
              },
            },
          }),
        );
      }
    };

    src.connect(processor);
    // Connect through silent gain so onaudioprocess fires without feeding mic back to speakers
    const silent = ctx.createGain();
    silent.gain.value = 0;
    processor.connect(silent);
    silent.connect(ctx.destination);
  }

  stop(): void {
    this.closedManually = true;
    this.flushModelTranscript();
    if (this.userTranscriptBuf.trim()) {
      this.callbacks.onTranscript?.({
        source: "user",
        text: this.userTranscriptBuf.trim(),
        isFinal: true,
      });
      this.userTranscriptBuf = "";
    }
    if (this.processor) {
      try {
        this.processor.disconnect();
      } catch {}
      this.processor.onaudioprocess = null;
      this.processor = null;
    }
    if (this.micSource) {
      try {
        this.micSource.disconnect();
      } catch {}
      this.micSource = null;
    }
    if (this.micCtx && this.micCtx.state !== "closed") {
      this.micCtx.close().catch(() => {});
    }
    this.micCtx = null;

    if (this.mediaStream) {
      for (const track of this.mediaStream.getTracks()) {
        try {
          track.stop();
        } catch {}
      }
      this.mediaStream = null;
    }

    if (this.ws) {
      try {
        if (this.ws.readyState === WebSocket.OPEN && this.config?.surface === "interactions") {
          this.ws.send(JSON.stringify({ event_type: "interaction.complete" }));
        }
        this.ws.close();
      } catch {}
      this.ws = null;
    }

    this.callbacks.onMicLevel?.(0);
    if (this.state !== "idle") {
      this.setState("closed");
    }
  }
}
