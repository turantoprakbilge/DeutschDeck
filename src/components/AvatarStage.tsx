import React, {
  forwardRef,
  useCallback,
  useEffect,
  useImperativeHandle,
  useRef,
  useState,
} from "react";
import { Box, Loader2, Radio, Settings2, Sparkles, UserCheck, Volume2 } from "lucide-react";
import { AVATAR_PERSONAS, AVATAR_PERSONA_LIST } from "../../shared/constants.ts";
import type { AvatarEngine, AvatarPersonaId } from "../../shared/types.ts";
import { assetUrl } from "../lib/assets.ts";
import { useI18n } from "../lib/i18n.tsx";
import {
  StreamingPcm24kPlayer,
  decodeAudioBlobToPcm16k,
  decodeAudioBlobToPcm24k,
} from "../lib/avatar/pcmUtils.ts";
import { AnamAvatarBridge, type AnamStatus } from "../lib/avatar/anamBridge.ts";
import { GsplatAvatarBridge, type GsplatStatus } from "../lib/avatar/gsplatBridge.ts";
import { LiveAvatarBridge, type LiveAvatarStatus } from "../lib/avatar/liveAvatarBridge.ts";
import { SimliAvatarBridge, type SimliStatus } from "../lib/avatar/simliBridge.ts";
import { TalkingHeadBridge, type TalkingHeadStatus } from "../lib/avatar/talkingHeadBridge.ts";
import "../styles/avatar.css";

export interface AvatarStageHandle {
  /** Plays a synthesized TTS audio blob (MP3/WAV) synced to the active avatar engine. */
  speakBlob: (blob: Blob, text: string) => Promise<void>;
  /** Feeds live 24 kHz PCM16 voice chunks from Gemini Live 1 directly into audio playback / 3D mouth. */
  feedLiveAudio24k: (pcm24kBytes: Uint8Array) => void;
  /** Feeds live 16 kHz PCM16 voice chunks into Simli Trinity-2 WebRTC video when connected. */
  feedLiveAudio16k: (pcm16kBytes: Uint8Array) => void;
  /** Immediately stops current utterance & flushes audio buffers (barge-in). */
  interrupt: () => void;
  /** Stops all playback and active WebRTC/WebGL speech. */
  stopAll: () => void;
}

export interface AvatarStageProps {
  engine: AvatarEngine;
  onEngineChange: (engine: AvatarEngine) => void;
  personaId: AvatarPersonaId;
  onPersonaChange: (id: AvatarPersonaId) => void;
  autoPairByPart?: boolean;
  onAutoPairChange?: (enabled: boolean) => void;
  currentPart: 1 | 2 | 3;
  hasSimliKey?: boolean;
  simliFaceId?: string;
  hasAnamKey?: boolean;
  anamAvatarId?: string;
  hasLiveavatarKey?: boolean;
  liveavatarAvatarId?: string;
  liveavatarSandbox?: boolean;
  isLiveConnected?: boolean;
  isListening?: boolean;
  isThinking?: boolean;
  micLevel?: number;
  captionText?: string;
  captionLabel?: string;
  onSpeakingChange?: (speaking: boolean) => void;
  onOpenSettings?: () => void;
  compact?: boolean;
}

const EQ_WEIGHTS = [0.45, 0.78, 1.0, 0.9, 1.0, 0.72, 0.42];

export const AvatarStage = forwardRef<AvatarStageHandle, AvatarStageProps>(
  (
    {
      engine,
      onEngineChange,
      personaId,
      onPersonaChange,
      autoPairByPart = true,
      onAutoPairChange,
      currentPart,
      hasSimliKey = false,
      simliFaceId,
      hasAnamKey = false,
      anamAvatarId,
      hasLiveavatarKey = false,
      liveavatarAvatarId,
      liveavatarSandbox = false,
      isLiveConnected = false,
      isListening = false,
      isThinking = false,
      micLevel = 0,
      captionText,
      captionLabel,
      onSpeakingChange,
      onOpenSettings,
      compact = false,
    },
    ref,
  ) => {
    const { lang, tx } = useI18n();
    const persona = AVATAR_PERSONAS[personaId] ?? AVATAR_PERSONAS.anna;

    const [speaking, setSpeaking] = useState(false);
    const [audioLevel, setAudioLevel] = useState(0);
    const [gsplatStatus, setGsplatStatus] = useState<GsplatStatus>("idle");
    const [gsplatMessage, setGsplatMessage] = useState<string | null>(null);
    const [gsplatError, setGsplatError] = useState<string | null>(null);
    const [simliStatus, setSimliStatus] = useState<SimliStatus>("idle");
    const [simliError, setSimliError] = useState<string | null>(null);
    const [anamStatus, setAnamStatus] = useState<AnamStatus>("idle");
    const [anamError, setAnamError] = useState<string | null>(null);
    const [liveAvStatus, setLiveAvStatus] = useState<LiveAvatarStatus>("idle");
    const [liveAvError, setLiveAvError] = useState<string | null>(null);
    const [thStatus, setThStatus] = useState<TalkingHeadStatus>("idle");
    const [thMessage, setThMessage] = useState<string | null>(null);
    const [thError, setThError] = useState<string | null>(null);

    const videoRef = useRef<HTMLVideoElement | null>(null);
    const simliAudioRef = useRef<HTMLAudioElement | null>(null);
    const gsplatContainerRef = useRef<HTMLDivElement | null>(null);
    const threeContainerRef = useRef<HTMLDivElement | null>(null);

    const gsplatRef = useRef<GsplatAvatarBridge | null>(null);
    const simliRef = useRef<SimliAvatarBridge | null>(null);
    const anamRef = useRef<AnamAvatarBridge | null>(null);
    const liveAvRef = useRef<LiveAvatarBridge | null>(null);
    const thRef = useRef<TalkingHeadBridge | null>(null);
    const pcmPlayerRef = useRef<StreamingPcm24kPlayer | null>(null);

    const htmlAudioRef = useRef<HTMLAudioElement | null>(null);
    const htmlAudioUrlRef = useRef<string | null>(null);
    const htmlAudioCtxRef = useRef<AudioContext | null>(null);
    const htmlMeterRafRef = useRef<number | null>(null);

    const emitSpeaking = useCallback(
      (next: boolean) => {
        setSpeaking(next);
        onSpeakingChange?.(next);
      },
      [onSpeakingChange],
    );

    const stopHtmlAudio = useCallback(() => {
      if (htmlMeterRafRef.current !== null) {
        window.cancelAnimationFrame(htmlMeterRafRef.current);
        htmlMeterRafRef.current = null;
      }
      if (htmlAudioRef.current) {
        htmlAudioRef.current.pause();
        htmlAudioRef.current.src = "";
        htmlAudioRef.current = null;
      }
      if (htmlAudioUrlRef.current) {
        URL.revokeObjectURL(htmlAudioUrlRef.current);
        htmlAudioUrlRef.current = null;
      }
      if (htmlAudioCtxRef.current && htmlAudioCtxRef.current.state !== "closed") {
        htmlAudioCtxRef.current.close().catch(() => {});
      }
      htmlAudioCtxRef.current = null;
      setAudioLevel(0);
    }, []);

    // Persistent 24 kHz streaming player for Gemini Live audio
    useEffect(() => {
      const player = new StreamingPcm24kPlayer({
        onLevel: (lvl) => {
          setAudioLevel(lvl);
          thRef.current?.setLiveAudioLevel(lvl);
        },
        onSpectrum: (freqBins, sampleRate, lvl) => {
          gsplatRef.current?.updateLiveSpectrum(freqBins, sampleRate, lvl);
        },
        onPcmChunk: (samples24k, playStartOffsetMs) => {
          gsplatRef.current?.enqueueLivePcm24k(samples24k, playStartOffsetMs);
        },
        onSpeakingChange: (sp) => {
          if (!sp) gsplatRef.current?.clearLiveSpeech();
          emitSpeaking(sp);
        },
      });
      pcmPlayerRef.current = player;
      return () => {
        player.dispose();
        pcmPlayerRef.current = null;
      };
    }, [emitSpeaking]);

    // Manage Photorealistic 3D Gaussian Splatting lifecycle (DEFAULT engine)
    useEffect(() => {
      let cancelled = false;
      if (engine !== "gsplat") {
        if (gsplatRef.current) {
          gsplatRef.current.dispose();
          gsplatRef.current = null;
        }
        setGsplatStatus("idle");
        setGsplatError(null);
        setGsplatMessage(null);
        return;
      }

      const loadGsplat = async () => {
        const container = gsplatContainerRef.current;
        if (!container) return;
        setGsplatError(null);
        const callbacks = {
          onStatus: (st: GsplatStatus, msg?: string) => {
            if (cancelled) return;
            setGsplatStatus(st);
            setGsplatMessage(msg ?? null);
            if (st === "error" && msg) setGsplatError(msg);
          },
          onSpeakingChange: (sp: boolean) => {
            if (!cancelled) emitSpeaking(sp);
          },
          onLevel: (lvl: number) => {
            if (!cancelled) setAudioLevel(lvl);
          },
        };
        if (!gsplatRef.current) {
          gsplatRef.current = new GsplatAvatarBridge(callbacks);
        } else {
          // Always rebind callbacks so a prior persona switch never leaves a stale `cancelled` closure!
          gsplatRef.current.setCallbacks(callbacks);
        }
        try {
          await gsplatRef.current.load(container, personaId);
        } catch (err) {
          if (!cancelled) {
            setGsplatError(
              err instanceof Error
                ? err.message
                : "Photorealistic 3D avatar unavailable — using Photo fallback.",
            );
          }
        }
      };

      void loadGsplat();
      return () => {
        cancelled = true;
      };
    }, [engine, personaId, emitSpeaking]);

    // Update Gaussian Splat mood from conversation state
    useEffect(() => {
      if (engine === "gsplat") {
        gsplatRef.current?.setMood(
          speaking
            ? "speaking"
            : isListening
              ? "listening"
              : isThinking
                ? "thinking"
                : isLiveConnected
                  ? "happy"
                  : "neutral",
        );
      }
    }, [engine, speaking, isListening, isThinking, isLiveConnected]);

    // Manage Simli WebRTC lifecycle
    useEffect(() => {
      let cancelled = false;
      if (engine !== "simli") {
        if (simliRef.current) {
          void simliRef.current.disconnect();
          simliRef.current = null;
        }
        setSimliStatus("idle");
        setSimliError(null);
        return;
      }

      if (!hasSimliKey) {
        setSimliStatus("idle");
        setSimliError(null);
        return;
      }

      const start = async () => {
        if (!videoRef.current || !simliAudioRef.current) return;
        setSimliError(null);
        const bridge = new SimliAvatarBridge({
          onStatusChange: (st, msg) => {
            if (cancelled) return;
            setSimliStatus(st);
            if (st === "error" && msg) setSimliError(msg);
          },
          onSpeakingChange: (sp) => {
            if (!cancelled) emitSpeaking(sp);
          },
          onError: (msg) => {
            if (!cancelled) setSimliError(msg);
          },
        });
        simliRef.current = bridge;
        try {
          await bridge.connect({
            videoElement: videoRef.current,
            audioElement: simliAudioRef.current,
            personaId,
            faceId: simliFaceId || persona.simliFaceId,
          });
        } catch (err) {
          if (!cancelled) {
            setSimliError(
              err instanceof Error ? err.message : "Simli connection failed.",
            );
          }
        }
      };

      void start();
      return () => {
        cancelled = true;
        if (simliRef.current) {
          void simliRef.current.disconnect();
          simliRef.current = null;
        }
      };
    }, [engine, hasSimliKey, personaId, simliFaceId, persona.simliFaceId, emitSpeaking]);

    // Manage 3D TalkingHead lifecycle
    useEffect(() => {
      let cancelled = false;
      if (engine !== "talkinghead3d") {
        if (thRef.current) {
          thRef.current.dispose();
          thRef.current = null;
        }
        setThStatus("idle");
        setThError(null);
        setThMessage(null);
        return;
      }

      const load3d = async () => {
        const container = threeContainerRef.current;
        if (!container) return;
        setThError(null);
        if (!thRef.current) {
          thRef.current = new TalkingHeadBridge({
            onStatus: (st, msg) => {
              if (cancelled) return;
              setThStatus(st);
              setThMessage(msg ?? null);
              if (st === "error" && msg) setThError(msg);
            },
            onSpeakingChange: (sp) => {
              if (!cancelled) emitSpeaking(sp);
            },
          });
        }
        try {
          await thRef.current.load(container, personaId);
        } catch (err) {
          if (!cancelled) {
            setThError(
              err instanceof Error
                ? err.message
                : "3D avatar unavailable — using Studio Portrait HD.",
            );
          }
        }
      };

      void load3d();
      return () => {
        cancelled = true;
      };
    }, [engine, personaId, emitSpeaking]);

    // Update 3D mood from conversation state
    useEffect(() => {
      if (engine === "talkinghead3d" && thStatus === "ready") {
        thRef.current?.setMood(isThinking ? "thinking" : isLiveConnected ? "happy" : "neutral");
      }
    }, [engine, thStatus, isThinking, isLiveConnected]);

    // Clean up everything on unmount
    useEffect(() => {
      return () => {
        stopHtmlAudio();
        pcmPlayerRef.current?.dispose();
        gsplatRef.current?.dispose();
        void simliRef.current?.disconnect();
        void anamRef.current?.disconnect();
        void liveAvRef.current?.disconnect();
        thRef.current?.dispose();
      };
    }, [stopHtmlAudio]);

    // Manage Anam Cara-4.1 Express WebRTC Audio Passthrough lifecycle
    useEffect(() => {
      let cancelled = false;
      if (engine !== "anam") {
        if (anamRef.current) {
          void anamRef.current.disconnect();
          anamRef.current = null;
        }
        setAnamStatus("idle");
        setAnamError(null);
        return;
      }
      if (!hasAnamKey) {
        setAnamStatus("idle");
        setAnamError(null);
        return;
      }

      const startAnam = async () => {
        if (!videoRef.current) return;
        setAnamError(null);
        const bridge = new AnamAvatarBridge({
          onStatusChange: (st, msg) => {
            if (cancelled) return;
            setAnamStatus(st);
            if (st === "error" && msg) setAnamError(msg);
          },
          onSpeakingChange: (sp) => {
            if (!cancelled) emitSpeaking(sp);
          },
          onError: (msg) => {
            if (!cancelled) setAnamError(msg);
          },
        });
        anamRef.current = bridge;
        try {
          await bridge.connect({
            videoElement: videoRef.current,
            personaId,
            avatarId: anamAvatarId || persona.anamAvatarId || undefined,
          });
        } catch (err) {
          if (!cancelled) {
            setAnamError(err instanceof Error ? err.message : "Anam connection failed.");
          }
        }
      };

      void startAnam();
      return () => {
        cancelled = true;
        if (anamRef.current) {
          void anamRef.current.disconnect();
          anamRef.current = null;
        }
      };
    }, [engine, hasAnamKey, personaId, anamAvatarId, persona.anamAvatarId, emitSpeaking]);

    // Manage HeyGen LiveAvatar 1080p LITE WebRTC lifecycle
    useEffect(() => {
      let cancelled = false;
      if (engine !== "liveavatar") {
        if (liveAvRef.current) {
          void liveAvRef.current.disconnect();
          liveAvRef.current = null;
        }
        setLiveAvStatus("idle");
        setLiveAvError(null);
        return;
      }
      if (!hasLiveavatarKey) {
        setLiveAvStatus("idle");
        setLiveAvError(null);
        return;
      }

      const startLiveAv = async () => {
        if (!videoRef.current) return;
        setLiveAvError(null);
        const bridge = new LiveAvatarBridge({
          onStatusChange: (st, msg) => {
            if (cancelled) return;
            setLiveAvStatus(st);
            if (st === "error" && msg) setLiveAvError(msg);
          },
          onSpeakingChange: (sp) => {
            if (!cancelled) emitSpeaking(sp);
          },
          onError: (msg) => {
            if (!cancelled) setLiveAvError(msg);
          },
        });
        liveAvRef.current = bridge;
        try {
          await bridge.connect({
            videoElement: videoRef.current,
            personaId,
            avatarId: liveavatarAvatarId || undefined,
            sandbox: liveavatarSandbox,
          });
        } catch (err) {
          if (!cancelled) {
            setLiveAvError(err instanceof Error ? err.message : "LiveAvatar connection failed.");
          }
        }
      };

      void startLiveAv();
      return () => {
        cancelled = true;
        if (liveAvRef.current) {
          void liveAvRef.current.disconnect();
          liveAvRef.current = null;
        }
      };
    }, [engine, hasLiveavatarKey, personaId, liveavatarAvatarId, liveavatarSandbox, emitSpeaking]);

    // Play audio blob via HTMLAudioElement + Web Audio analyser (for Studio Portrait HD)
    const playBlobWithMeter = useCallback(
      async (blob: Blob) => {
        stopHtmlAudio();
        const url = URL.createObjectURL(blob);
        const audio = new Audio(url);
        audio.crossOrigin = "anonymous";
        htmlAudioRef.current = audio;
        htmlAudioUrlRef.current = url;
        emitSpeaking(true);

        try {
          const AudioCtx =
            window.AudioContext ||
            (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
          const ctx = new AudioCtx();
          htmlAudioCtxRef.current = ctx;
          const source = ctx.createMediaElementSource(audio);
          const analyser = ctx.createAnalyser();
          analyser.fftSize = 256;
          analyser.smoothingTimeConstant = 0.65;
          source.connect(analyser);
          analyser.connect(ctx.destination);
          const bins = new Uint8Array(128);
          const meter = () => {
            if (!htmlAudioRef.current || htmlAudioRef.current.paused) {
              setAudioLevel(0);
              return;
            }
            analyser.getByteTimeDomainData(bins);
            let sum = 0;
            for (let i = 0; i < bins.length; i += 1) {
              const n = (bins[i] - 128) / 128;
              sum += n * n;
            }
            setAudioLevel(Math.min(1, Math.sqrt(sum / bins.length) * 4.5));
            htmlMeterRafRef.current = window.requestAnimationFrame(meter);
          };
          audio.onplay = () => {
            if (ctx.state === "suspended") ctx.resume().catch(() => {});
            htmlMeterRafRef.current = window.requestAnimationFrame(meter);
          };
        } catch {
          // Audio metering fallback still plays audio cleanly
        }

        audio.onended = () => {
          stopHtmlAudio();
          emitSpeaking(false);
        };
        audio.onerror = () => {
          stopHtmlAudio();
          emitSpeaking(false);
        };

        await audio.play();
      },
      [emitSpeaking, stopHtmlAudio],
    );

    useImperativeHandle(
      ref,
      () => ({
        speakBlob: async (blob: Blob, text: string) => {
          // 1) Anam Cara-4.1 Express Live WebRTC Video (Audio Passthrough)
          if (engine === "anam" && anamRef.current?.isConnected()) {
            try {
              const pcm16k = await decodeAudioBlobToPcm16k(blob);
              anamRef.current.sendPcm16k(pcm16k, true);
              return;
            } catch {
              // Fall back to portrait audio meter
            }
          }

          // 2) HeyGen LiveAvatar 1080p LITE WebRTC Video
          if (engine === "liveavatar" && liveAvRef.current?.isConnected()) {
            try {
              const pcm24k = await decodeAudioBlobToPcm24k(blob);
              liveAvRef.current.sendFullPcm24k(pcm24k);
              return;
            } catch {
              // Fall back to portrait audio meter
            }
          }

          // 3) Simli Trinity-2 Live WebRTC Video
          if (engine === "simli" && simliRef.current?.isConnected()) {
            try {
              const pcm16k = await decodeAudioBlobToPcm16k(blob);
              simliRef.current.sendPcm16k(pcm16k);
              return;
            } catch {
              // Fall back to portrait audio meter
            }
          }

          // 4) Photorealistic 3D Gaussian Splatting (default free unlimited, neural wav2arkit lip-sync!)
          if (engine === "gsplat" && gsplatRef.current?.getStatus() === "ready") {
            try {
              stopHtmlAudio();
              await gsplatRef.current.speakBlob(blob, text);
              return;
            } catch {
              // Fall back to portrait audio meter
            }
          }

          // 5) Legacy TalkingHead 3D Mesh German Lip-Sync
          if (engine === "talkinghead3d" && thRef.current?.getStatus() === "ready") {
            try {
              stopHtmlAudio();
              await thRef.current.speakBlob(blob, text);
              return;
            } catch {
              // Fall back to portrait audio meter
            }
          }

          // 6) Static photo fallback (low power)
          await playBlobWithMeter(blob);
        },

        feedLiveAudio24k: (pcm24kBytes: Uint8Array) => {
          const simliActive = engine === "simli" && Boolean(simliRef.current?.isConnected());
          const anamActive = engine === "anam" && Boolean(anamRef.current?.isConnected());
          const liveAvActive = engine === "liveavatar" && Boolean(liveAvRef.current?.isConnected());
          // When any WebRTC video avatar is active it outputs synced German audio itself, so mute local PCM player
          const remoteVideoActive = simliActive || anamActive || liveAvActive;
          pcmPlayerRef.current?.setMuted(remoteVideoActive);
          if (liveAvActive) {
            liveAvRef.current?.enqueueLivePcm24k(pcm24kBytes);
          } else if (!remoteVideoActive) {
            pcmPlayerRef.current?.enqueue(pcm24kBytes);
          }
        },

        feedLiveAudio16k: (pcm16kBytes: Uint8Array) => {
          if (engine === "simli" && simliRef.current?.isConnected()) {
            simliRef.current.sendPcm16k(pcm16kBytes);
          } else if (engine === "anam" && anamRef.current?.isConnected()) {
            anamRef.current.sendPcm16k(pcm16kBytes, false);
          }
        },

        interrupt: () => {
          stopHtmlAudio();
          pcmPlayerRef.current?.flush();
          gsplatRef.current?.stopSpeaking();
          gsplatRef.current?.clearLiveSpeech();
          simliRef.current?.clearBuffer();
          anamRef.current?.interrupt();
          liveAvRef.current?.interrupt();
          thRef.current?.stopSpeaking();
          emitSpeaking(false);
        },

        stopAll: () => {
          stopHtmlAudio();
          pcmPlayerRef.current?.flush();
          gsplatRef.current?.stopSpeaking();
          gsplatRef.current?.clearLiveSpeech();
          simliRef.current?.clearBuffer();
          anamRef.current?.interrupt();
          liveAvRef.current?.interrupt();
          thRef.current?.stopSpeaking();
          emitSpeaking(false);
        },
      }),
      [engine, emitSpeaking, playBlobWithMeter, stopHtmlAudio],
    );

    const statusKey: "speaking" | "listening" | "thinking" | "connecting" | "live" | "ready" =
      (engine === "gsplat" && gsplatStatus === "loading") ||
      (engine === "simli" && simliStatus === "connecting") ||
      (engine === "anam" && anamStatus === "connecting") ||
      (engine === "liveavatar" && liveAvStatus === "connecting") ||
      (engine === "talkinghead3d" && thStatus === "loading")
        ? "connecting"
        : speaking
          ? "speaking"
          : isListening
            ? "listening"
            : isThinking
              ? "thinking"
              : isLiveConnected
                ? "live"
                : "ready";

    const statusLabel =
      statusKey === "speaking"
        ? tx("Konuşuyor…", "Speaking…")
        : statusKey === "listening"
          ? tx("Dinliyor…", "Listening…")
          : statusKey === "thinking"
            ? tx("Düşünüyor…", "Thinking…")
            : statusKey === "connecting"
              ? tx("Bağlanıyor…", "Connecting…")
              : statusKey === "live"
                ? tx("Canlı Bağlı", "Live Ready")
                : tx("Hazır", "Ready");

    const roleLabel =
      lang === "tr" ? persona.roleTr : lang === "en" ? persona.roleEn : persona.roleDe;

    const showGsplat = engine === "gsplat" && gsplatStatus !== "error";
    const gsplatReady = showGsplat && gsplatStatus === "ready";
    const showCloudVideo =
      (engine === "simli" && simliStatus === "connected") ||
      (engine === "anam" && anamStatus === "connected") ||
      (engine === "liveavatar" && liveAvStatus === "connected");
    const show3dCanvas = engine === "talkinghead3d" && thStatus !== "error";
    const activeLevel = speaking ? audioLevel : isListening ? micLevel : 0;

    return (
      <div className="avatar-stage-shell">
        <div
          className="avatar-stage-viewport"
          data-engine={engine}
          data-speaking={speaking ? "true" : "false"}
          data-listening={isListening && !speaking ? "true" : "false"}
          style={
            {
              "--audio-lvl": audioLevel.toFixed(3),
              "--mic-lvl": micLevel.toFixed(3),
              ...(compact ? { minHeight: 280, maxHeight: 410 } : {}),
            } as React.CSSProperties
          }
        >
          {/* Soft studio room bokeh layer behind transparent real 3D Gaussian head */}
          <div className="avatar-studio-bg" aria-hidden="true" />

          {/* Matching poster portrait underneath for instant zero-flicker load / fallback */}
          <img
            src={assetUrl(persona.portraitFile)}
            alt={`${persona.name} — ${roleLabel}`}
            className="avatar-stage-portrait"
            data-idle={!speaking && !gsplatReady && !showCloudVideo && !show3dCanvas ? "true" : "false"}
            style={{
              opacity: gsplatReady || showCloudVideo || (show3dCanvas && thStatus === "ready") ? 0 : 1,
            }}
          />

          {/* Engine 1 (DEFAULT): Photorealistic 3D Gaussian Splatting Human Head */}
          <div
            ref={gsplatContainerRef}
            className="avatar-stage-3d avatar-stage-gsplat"
            style={{
              opacity: gsplatReady ? 1 : 0,
              pointerEvents: "none",
              transition: "opacity 420ms ease",
            }}
          />

          {/* Cloud Live WebRTC Video (Simli Trinity-2 / Anam Cara-4.1 / HeyGen LiveAvatar 1080p) */}
          <video
            ref={videoRef}
            id="dd-avatar-webrtc-video"
            autoPlay
            playsInline
            muted={engine === "simli"}
            className="avatar-stage-video"
            style={{
              opacity: showCloudVideo ? 1 : 0,
              zIndex: 1,
              pointerEvents: "none",
            }}
          />
          <audio ref={simliAudioRef} autoPlay style={{ display: "none" }} />

          {/* Legacy Engine: TalkingHead 3D Mesh WebGL */}
          <div
            ref={threeContainerRef}
            className="avatar-stage-3d"
            style={{
              opacity: show3dCanvas && thStatus === "ready" ? 1 : 0,
              pointerEvents: show3dCanvas && thStatus === "ready" ? "auto" : "none",
            }}
          />

          <div className="avatar-stage-scrim" aria-hidden="true" />

          {/* Top HUD */}
          <div className="avatar-stage-hud-top">
            <div className="avatar-identity-pill">
              <span className="avatar-status-dot" data-state={statusKey} aria-hidden="true" />
              <span>{persona.name}</span>
              <span style={{ opacity: 0.65 }}>·</span>
              <span style={{ opacity: 0.85 }}>{roleLabel}</span>
              <span style={{ opacity: 0.65 }}>·</span>
              <span style={{ color: statusKey === "speaking" ? "#6ee7b7" : statusKey === "listening" ? "#fcd34d" : "#cbd5e1" }}>
                {statusLabel}
              </span>
            </div>

            <div className="avatar-engine-switcher" role="group" aria-label={tx("Avatar motoru seç", "Select avatar engine")}>
              <button
                type="button"
                className="avatar-engine-btn"
                data-active={engine === "gsplat" ? "true" : "false"}
                onClick={() => onEngineChange("gsplat")}
                title={tx("Gerçekçi 3D Gaussian İnsan — Ücretsiz sınırsız", "Real 3D Gaussian Human — Free unlimited")}
              >
                <Box size={11} />
                <span className="lbl-full">3D</span>
              </button>
              <button
                type="button"
                className="avatar-engine-btn"
                data-active={engine === "simli" ? "true" : "false"}
                onClick={() => onEngineChange("simli")}
                title={tx("Simli Trinity-2 (50 dk/ay ücretsiz)", "Simli Trinity-2 (50 free min/mo)")}
              >
                <Radio size={11} />
                <span className="lbl-full">Simli{hasSimliKey ? " ●" : ""}</span>
              </button>
              <button
                type="button"
                className="avatar-engine-btn"
                data-active={engine === "anam" ? "true" : "false"}
                onClick={() => onEngineChange("anam")}
                title={tx("Anam Cara-4.1 (30 dk/ay ücretsiz)", "Anam Cara-4.1 (30 free min/mo)")}
              >
                <Radio size={11} />
                <span className="lbl-full">Anam{hasAnamKey ? " ●" : ""}</span>
              </button>
              <button
                type="button"
                className="avatar-engine-btn"
                data-active={engine === "liveavatar" ? "true" : "false"}
                onClick={() => onEngineChange("liveavatar")}
                title={tx("HeyGen LiveAvatar 1080p (Ücretsiz Sandbox)", "HeyGen LiveAvatar 1080p (Free Sandbox)")}
              >
                <Radio size={11} />
                <span className="lbl-full">HeyGen{hasLiveavatarKey ? " ●" : ""}</span>
              </button>
              <button
                type="button"
                className="avatar-engine-btn"
                data-active={engine === "portrait" ? "true" : "false"}
                onClick={() => onEngineChange("portrait")}
                title={tx("Sabit Fotoğraf (Düşük güç)", "Static Photo (Low power)")}
              >
                <Sparkles size={11} />
                <span className="lbl-full">{tx("Foto", "Photo")}</span>
              </button>
            </div>
          </div>

          {/* Center loading overlay for Real 3D / WebRTC */}
          {((engine === "gsplat" && gsplatStatus === "loading") ||
            (engine === "simli" && simliStatus === "connecting") ||
            (engine === "anam" && anamStatus === "connecting") ||
            (engine === "liveavatar" && liveAvStatus === "connecting") ||
            (engine === "talkinghead3d" && thStatus === "loading")) && (
            <div className="avatar-stage-overlay-pill" aria-live="polite">
              <Loader2 size={14} className="spin" />
              <span>
                {engine === "gsplat"
                  ? gsplatMessage || tx("Gerçekçi 3D avatar hazırlanıyor…", "Preparing photorealistic 3D avatar…")
                  : engine === "simli"
                    ? tx("Simli Trinity-2 bağlanıyor…", "Connecting Simli Trinity-2…")
                    : engine === "anam"
                      ? tx("Anam Cara-4.1 bağlanıyor…", "Connecting Anam Cara-4.1…")
                      : engine === "liveavatar"
                        ? tx("HeyGen LiveAvatar bağlanıyor…", "Connecting HeyGen LiveAvatar…")
                        : thMessage || tx("3D avatar yükleniyor…", "Loading 3D avatar…")}
              </span>
            </div>
          )}

          {/* Bottom live caption & equalizer */}
          <div className="avatar-stage-hud-bottom">
            <div className="avatar-caption-row">
              {captionText ? (
                <div className="avatar-caption-box" lang="de" aria-live="polite">
                  <span className="avatar-caption-clamp">
                    {captionLabel && (
                      <span
                        style={{
                          fontFamily: "var(--font-ui)",
                          fontSize: "0.64rem",
                          fontWeight: 700,
                          letterSpacing: "0.05em",
                          textTransform: "uppercase",
                          color: "#93c5fd",
                          marginRight: "0.4rem",
                        }}
                      >
                        {captionLabel} ·
                      </span>
                    )}
                    {captionText.length > 210 ? `…${captionText.slice(-208)}` : captionText}
                  </span>
                </div>
              ) : (
                <div />
              )}

              <div
                className="avatar-eq"
                data-mode={isListening && !speaking ? "listening" : "speaking"}
                aria-hidden="true"
              >
                {EQ_WEIGHTS.map((w, i) => {
                  const h = speaking || isListening
                    ? Math.max(4, Math.round(4 + activeLevel * w * 18))
                    : 4;
                  return <span key={i} style={{ height: `${h}px` }} />;
                })}
              </div>
            </div>
          </div>
        </div>

        {/* Helpful contextual setup banner if Simli selected without key or fallback error */}
        {engine === "gsplat" && gsplatError && (
          <div className="avatar-banner-note" data-tone="warn">
            <span>{gsplatError}</span>
            <button
              type="button"
              className="btn btn-sm btn-secondary"
              onClick={() => onEngineChange("portrait")}
            >
              {tx("Fotoğraf Modu", "Use Photo")}
            </button>
          </div>
        )}

        {engine === "simli" && !hasSimliKey && (
          <div className="avatar-banner-note" data-tone="warn">
            <span>
              <strong>{tx("Simli Trinity-2 (Aylık 50 dk Ücretsiz)", "Simli Trinity-2 (50 Free Min/Mo)")}:</strong>{" "}
              {tx(
                "Kredi kartı gerekmeden app.simli.com üzerinden ücretsiz anahtar alıp Ayarlar → AI Avatar'a ekle (Masaüstü + Android).",
                "Get a free key (no card) at app.simli.com and add it in Settings → AI Avatar (Desktop + Android).",
              )}
            </span>
            {onOpenSettings && (
              <button type="button" className="btn btn-sm btn-secondary" onClick={onOpenSettings}>
                <Settings2 size={13} />
                {tx("Ayarları Aç", "Open Settings")}
              </button>
            )}
          </div>
        )}

        {engine === "anam" && !hasAnamKey && (
          <div className="avatar-banner-note" data-tone="warn">
            <span>
              <strong>{tx("Anam Cara-4.1 (Aylık 30 dk Ücretsiz)", "Anam Cara-4.1 (30 Free Min/Mo)")}:</strong>{" "}
              {tx(
                "Kredi kartı gerekmeden lab.anam.ai üzerinden ücretsiz anahtar alıp Ayarlar → AI Avatar'a ekle (Masaüstü + Android).",
                "Get a free key (no card) at lab.anam.ai and add it in Settings → AI Avatar (Desktop + Android).",
              )}
            </span>
            {onOpenSettings && (
              <button type="button" className="btn btn-sm btn-secondary" onClick={onOpenSettings}>
                <Settings2 size={13} />
                {tx("Ayarları Aç", "Open Settings")}
              </button>
            )}
          </div>
        )}

        {engine === "liveavatar" && !hasLiveavatarKey && (
          <div className="avatar-banner-note" data-tone="warn">
            <span>
              <strong>{tx("HeyGen LiveAvatar 1080p (Ücretsiz Sandbox)", "HeyGen LiveAvatar 1080p (Free Sandbox)")}:</strong>{" "}
              {tx(
                "app.liveavatar.com üzerinden ücretsiz anahtar alıp Ayarlar → AI Avatar'a ekle (Masaüstü + Android).",
                "Get a free key at app.liveavatar.com and add it in Settings → AI Avatar (Desktop + Android).",
              )}
            </span>
            {onOpenSettings && (
              <button type="button" className="btn btn-sm btn-secondary" onClick={onOpenSettings}>
                <Settings2 size={13} />
                {tx("Ayarları Aç", "Open Settings")}
              </button>
            )}
          </div>
        )}

        {engine === "anam" && anamError && hasAnamKey && (
          <div className="avatar-banner-note" data-tone="warn">
            <span>Anam fallback: {anamError}</span>
            <button type="button" className="btn btn-sm btn-secondary" onClick={() => onEngineChange("gsplat")}>
              {tx("Real 3D'ye Geç", "Use Real 3D")}
            </button>
          </div>
        )}

        {engine === "liveavatar" && liveAvError && hasLiveavatarKey && (
          <div className="avatar-banner-note" data-tone="warn">
            <span>HeyGen fallback: {liveAvError}</span>
            <button type="button" className="btn btn-sm btn-secondary" onClick={() => onEngineChange("gsplat")}>
              {tx("Real 3D'ye Geç", "Use Real 3D")}
            </button>
          </div>
        )}

        {engine === "simli" && simliError && hasSimliKey && (
          <div className="avatar-banner-note" data-tone="warn">
            <span>
              Simli fallback: {simliError}
            </span>
            <button
              type="button"
              className="btn btn-sm btn-secondary"
              onClick={() => onEngineChange("gsplat")}
            >
              {tx("Gerçekçi 3D'ye Geç", "Use Real 3D")}
            </button>
          </div>
        )}

        {engine === "talkinghead3d" && thError && (
          <div className="avatar-banner-note" data-tone="warn">
            <span>{thError}</span>
            <button
              type="button"
              className="btn btn-sm btn-secondary"
              onClick={() => onEngineChange("gsplat")}
            >
              {tx("Gerçekçi 3D'ye Geç", "Use Real 3D")}
            </button>
          </div>
        )}

        {/* Persona Switcher & Auto-Pair Controls */}
        <div className="avatar-stage-controls">
          <div className="avatar-persona-strip" role="group" aria-label={tx("Konuşma partneri seç", "Choose speaking persona")}>
            {AVATAR_PERSONA_LIST.map((p) => (
              <button
                key={p.id}
                type="button"
                className="avatar-persona-chip"
                data-active={personaId === p.id ? "true" : "false"}
                onClick={() => onPersonaChange(p.id)}
                title={lang === "tr" ? p.descriptionTr : p.descriptionEn}
              >
                <img src={assetUrl(p.portraitFile)} alt="" aria-hidden="true" />
                <span>{p.name}</span>
              </button>
            ))}
          </div>

          <div className="row" style={{ gap: "0.55rem", fontSize: "0.74rem", color: "var(--ink-subtle)" }}>
            {onAutoPairChange && (
              <label className="row" style={{ gap: "0.3rem", cursor: "pointer" }}>
                <input
                  type="checkbox"
                  checked={autoPairByPart}
                  onChange={(e) => onAutoPairChange(e.target.checked)}
                />
                <UserCheck size={13} aria-hidden="true" />
                <span>
                  {tx(
                    `Otomatik Rol (T1 Anna · T2/3 Lukas)`,
                    `Auto-pair (T1 Anna · T2/3 Lukas)`,
                  )}
                </span>
              </label>
            )}
            <span className="row" style={{ gap: "0.25rem" }}>
              <Volume2 size={13} aria-hidden="true" />
              <span>{persona.geminiVoice} · Teil {currentPart}</span>
            </span>
          </div>
        </div>
      </div>
    );
  },
);

AvatarStage.displayName = "AvatarStage";
