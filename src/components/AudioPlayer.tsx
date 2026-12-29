import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  AlertCircle,
  ChevronDown,
  Loader2,
  Pause,
  Play,
  RotateCcw,
  Volume2,
} from "lucide-react";
import { TTS_PROVIDER_META } from "../../shared/constants.ts";
import type { AudioClip, EdgeVoiceTier, TtsProvider } from "../../shared/types.ts";
import { api, formatDuration, type SegmentTiming } from "../lib/api.ts";
import { assetUrl } from "../lib/assets.ts";
import { useThemeStyle } from "../lib/themeStyle.tsx";
import { useI18n } from "../lib/i18n.tsx";
import { StudyVisualCard } from "./StudyVisualCard.tsx";
import { getVisualForAudio } from "../data/visualCatalog.ts";

interface AudioPlayerProps {
  clip: AudioClip;
  examMode?: boolean;
  playLimit?: 1 | 2;
  playsUsed?: number;
  onPlayUsed?: (clipId: string, nextCount: number) => void;
  defaultSpeed?: number;
  highlightQuote?: string | null;
  forceTranscriptOpen?: boolean;
  compact?: boolean;
  preload?: "none" | "metadata" | "auto";
  className?: string;
  ttsProvider?: TtsProvider;
  edgeVoiceTier?: EdgeVoiceTier;
}

const SPEEDS = [0.8, 0.9, 1.0, 1.15];
const WAVE_DELAYS = [
  0, 0.14, 0.28, 0.08, 0.36, 0.22, 0.44, 0.12,
  0.32, 0.04, 0.26, 0.4, 0.16, 0.3, 0.06, 0.2,
];

function getQualityBadge(
  provider?: TtsProvider,
  edgeTier?: EdgeVoiceTier,
  requestedProvider?: TtsProvider,
): string {
  const p = provider ?? "edge";
  if (p === "edge") {
    const base =
      edgeTier === "dach_regional"
        ? "Edge HD · D-A-CH"
        : edgeTier === "multilingual_hd"
          ? "Edge HD · Multilingual"
          : "Edge HD · Distinct Voices";
    return requestedProvider && requestedProvider !== "edge"
      ? `${base} (Fallback)`
      : base;
  }
  return TTS_PROVIDER_META[p]?.shortLabel ?? "HD Audio";
}

export const AudioPlayer: React.FC<AudioPlayerProps> = ({
  clip,
  examMode = false,
  playLimit,
  playsUsed = 0,
  onPlayUsed,
  defaultSpeed = 1.0,
  highlightQuote = null,
  forceTranscriptOpen = false,
  compact = false,
  preload,
  className,
  ttsProvider = "gemini",
  edgeVoiceTier = "natural_distinct",
}) => {
  const { isStandard } = useThemeStyle();
  const { tx } = useI18n();
  const effectiveLimit = playLimit ?? clip.playLimitExam;
  const effectivePreload = preload ?? "auto";
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const playStartedForRunRef = useRef(false);
  const metaRequestedForClipRef = useRef<string | null>(null);
  const activeClipIdRef = useRef(clip.id);
  const lastTimeUpdateRef = useRef(0);

  const [isPlaying, setIsPlaying] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [speed, setSpeed] = useState(defaultSpeed);
  const [timings, setTimings] = useState<SegmentTiming[] | null>(null);
  const [localPlays, setLocalPlays] = useState(playsUsed);
  const [resolvedProvider, setResolvedProvider] = useState<TtsProvider>(ttsProvider);

  useEffect(() => {
    setResolvedProvider(ttsProvider);
  }, [ttsProvider]);

  useEffect(() => {
    setLocalPlays(playsUsed);
  }, [playsUsed]);

  const fetchMetaLazily = useCallback(() => {
    if (examMode) return;
    if (metaRequestedForClipRef.current === clip.id) return;
    const requestedClipId = clip.id;
    metaRequestedForClipRef.current = requestedClipId;
    api
      .getAudioMeta(requestedClipId)
      .then((meta) => {
        if (activeClipIdRef.current !== requestedClipId) return;
        if (meta?.provider) {
          setResolvedProvider(meta.provider);
        }
        if (meta?.segmentTimings && meta.segmentTimings.length > 0) {
          setTimings(meta.segmentTimings);
        }
        if (meta?.durationSeconds && meta.durationSeconds > 0) {
          setDuration((prev) => (prev > 0 ? prev : meta.durationSeconds));
        }
      })
      .catch(() => {
        // Allow retry if user opens/plays again after a transient error
        if (metaRequestedForClipRef.current === requestedClipId) {
          metaRequestedForClipRef.current = null;
        }
      });
  }, [clip.id, examMode]);

  // Reset when clip changes (lazy-fetch /meta only on play, transcript open, or forced open)
  useEffect(() => {
    activeClipIdRef.current = clip.id;
    metaRequestedForClipRef.current = null;
    lastTimeUpdateRef.current = 0;
    setIsPlaying(false);
    setCurrentTime(0);
    setDuration(0);
    setErrorMsg(null);
    setTimings(null);
    playStartedForRunRef.current = false;

    if ((forceTranscriptOpen || effectivePreload !== "none") && !examMode) {
      fetchMetaLazily();
    }
  }, [clip.id, examMode, forceTranscriptOpen, effectivePreload, fetchMetaLazily]);

  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.playbackRate = examMode ? 1.0 : speed;
    }
  }, [speed, examMode]);

  const limitReached = examMode && localPlays >= effectiveLimit && !isPlaying;

  const transcriptSegments = useMemo(() => {
    if (clip.segments.length > 0) return clip.segments;
    if (timings && timings.length > 0) {
      return timings.map((t) => ({
        speaker: t.speaker ?? "Speaker",
        voice: (t as unknown as { voice?: AudioClip["segments"][number]["voice"] }).voice ?? "de-DE-FlorianMultilingualNeural",
        text: (t as unknown as { text?: string }).text ?? "",
      }));
    }
    return [];
  }, [clip.segments, timings]);

  const hasTranscript =
    transcriptSegments.length > 0 || (clip.segmentCount ?? 0) > 0;

  // Compute active segment index for synced karaoke transcript highlight
  const activeSegmentIndex = useMemo(() => {
    const segCount = timings?.length || transcriptSegments.length;
    if (!segCount || currentTime <= 0.05) return -1;
    if (timings && timings.length > 0) {
      const matchIdx = timings.findIndex((t) => currentTime >= t.startSec && currentTime < t.endSec);
      if (matchIdx >= 0) return matchIdx;
      if (currentTime >= timings[timings.length - 1].endSec) return timings.length - 1;
      return 0;
    }
    if (duration <= 0) return -1;
    const lengths = transcriptSegments.map((s) => Math.max(12, s.text.length));
    const totalLen = lengths.reduce((a, b) => a + b, 0);
    const ratio = Math.min(0.999, currentTime / duration);
    let acc = 0;
    for (let i = 0; i < lengths.length; i++) {
      acc += lengths[i] / totalLen;
      if (ratio <= acc) return i;
    }
    return transcriptSegments.length - 1;
  }, [transcriptSegments, currentTime, duration, timings]);

  const handleTogglePlay = async () => {
    const el = audioRef.current;
    if (!el) return;
    setErrorMsg(null);

    if (isPlaying) {
      el.pause();
      return;
    }

    if (limitReached) return;

    fetchMetaLazily();
    setIsLoading(true);
    try {
      el.playbackRate = examMode ? 1.0 : speed;
      await el.play();
      if (examMode && !playStartedForRunRef.current) {
        playStartedForRunRef.current = true;
        const nextCount = localPlays + 1;
        setLocalPlays(nextCount);
        onPlayUsed?.(clip.id, nextCount);
      }
    } catch (err) {
      setErrorMsg(
        err instanceof Error
          ? tx(`Ses yüklenemedi: ${err.message}`, `Audio could not be loaded: ${err.message}`)
          : tx("Nöral Almanca ses geçici olarak kullanılamıyor.", "Neural German audio is temporarily unavailable."),
      );
    } finally {
      setIsLoading(false);
    }
  };

  const handleRestart = () => {
    const el = audioRef.current;
    if (!el || examMode) return;
    el.currentTime = 0;
    setCurrentTime(0);
  };

  const handleSeek = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (examMode) return;
    const next = Number(e.target.value);
    const el = audioRef.current;
    if (el && Number.isFinite(next)) {
      el.currentTime = next;
      setCurrentTime(next);
    }
  };

  const audioSrc = api.getAudioUrl(clip.id);
  const qualityBadge = getQualityBadge(resolvedProvider, edgeVoiceTier, ttsProvider);

  return (
    <div
      className={className ? `audio-player ${className}` : "audio-player"}
      role="region"
      aria-label={`Audio: ${clip.title}`}
    >
      <audio
        ref={audioRef}
        src={audioSrc}
        preload={effectivePreload}
        onLoadedMetadata={(e) => {
          const d = e.currentTarget.duration;
          if (Number.isFinite(d) && d > 0) setDuration(d);
        }}
        onTimeUpdate={(e) => {
          const t = e.currentTarget.currentTime;
          const d = e.currentTarget.duration;
          const now = performance.now();
          if (
            t === 0 ||
            (Number.isFinite(d) && t >= d) ||
            now - lastTimeUpdateRef.current >= 250
          ) {
            lastTimeUpdateRef.current = now;
            setCurrentTime(t);
          }
        }}
        onPlay={() => setIsPlaying(true)}
        onPause={() => setIsPlaying(false)}
        onEnded={() => {
          setIsPlaying(false);
          playStartedForRunRef.current = false;
        }}
        onError={() => {
          setIsLoading(false);
          setIsPlaying(false);
          setErrorMsg(
            tx(
              "Bu soru için çevrimdışı ses kaydı eksik. Lütfen 130 kayıtlı güncel pakete geç.",
              "Offline audio clip missing for this item. Please update to the latest APK bundle with all 130 clips.",
            ),
          );
        }}
      />

      {/* Audio Host + Metadata Header */}
      <div className={examMode ? "row-between" : "dd-audio-scene-row"}>
        {!examMode && (
          <StudyVisualCard
            entry={getVisualForAudio(clip.id)}
            variant="compact"
            showCaption={false}
          />
        )}
        <div className="row-between" style={{ flex: 1, minWidth: 0, gap: "0.5rem" }}>
        <div className="row" style={{ gap: "0.7rem", flexWrap: "nowrap", minWidth: 0 }}>
          {isStandard ? (
            <div className="audio-host-standard" aria-hidden="true">
              <Volume2 size={18} />
            </div>
          ) : (
            <div className="audio-host-avatar">
              <div className={`audio-host-circle ${isPlaying ? "anim-float" : ""}`}>
                <img
                  src={assetUrl("art/elf-bard.webp")}
                  alt="Lirael Audio Host"
                  width={48}
                  height={48}
                  loading="lazy"
                  decoding="async"
                />
              </div>
              {isPlaying && (
                <div className="music-notes-layer" aria-hidden="true">
                  <span className="music-note-float" style={{ left: -4, top: 2 }}>♪</span>
                  <span className="music-note-float" style={{ right: -6, top: -2 }}>♫</span>
                  <span className="music-note-float" style={{ left: 16, top: -10 }}>♪</span>
                </div>
              )}
            </div>
          )}

          <div style={{ minWidth: 0 }}>
            <div className="row" style={{ gap: "0.45rem" }}>
              <span style={{ fontWeight: 700, fontSize: "var(--text-sm)" }} lang="de">
                {clip.title}
              </span>
              <span className="badge badge-gold" title={`Regional accent: ${clip.region}`}>
                {clip.region}
              </span>
            </div>
            <div className="row" style={{ gap: "0.35rem", marginTop: "0.2rem" }}>
              <span className="badge badge-sky" style={{ fontSize: "0.6875rem", padding: "0.14rem 0.5rem" }}>
                {qualityBadge}
              </span>
              {!compact && clip.contextLabel && (
                <span className="badge" style={{ fontSize: "0.6875rem", padding: "0.14rem 0.5rem" }} lang="de">
                  {clip.contextLabel}
                </span>
              )}
            </div>
          </div>
        </div>

        {examMode ? (
          <span
            className={`badge ${localPlays >= effectiveLimit ? "badge-danger" : "badge-primary"} mono`}
          >
            {tx("Dinleme:", "Plays:")} {Math.min(localPlays, effectiveLimit)}/{effectiveLimit}
          </span>
        ) : (
          <span className="badge badge-primary">{tx("Çalışma · Sınırsız", "Study · Unlimited")}</span>
        )}
        </div>
      </div>

      {/* Controls + 16-Bar Dancing Waveform Equalizer */}
      <div className="audio-controls-row">
        <button
          type="button"
          className={`btn ${limitReached ? "btn-secondary" : "btn-primary"} btn-icon`}
          onClick={handleTogglePlay}
          disabled={limitReached || isLoading}
          aria-label={
            limitReached
              ? tx("Dinleme sınırına ulaşıldı", "Playback limit reached")
              : isPlaying
                ? tx("Sesi duraklat", "Pause audio")
                : tx("Sesi oynat", "Play audio")
          }
          title={limitReached ? tx(`Sınıra ulaşıldı (sınav modunda ${effectiveLimit}×)`, `Limit reached (${effectiveLimit}× in exam mode)`) : undefined}
        >
          {isLoading ? (
            <Loader2 size={18} className="spin" />
          ) : isPlaying ? (
            <Pause size={18} />
          ) : (
            <Play size={18} style={{ marginLeft: 2 }} />
          )}
        </button>

        {!examMode && (
          <button
            type="button"
            className="btn btn-ghost btn-icon"
            onClick={handleRestart}
            aria-label="Restart from beginning"
            title="Restart"
          >
            <RotateCcw size={16} />
          </button>
        )}

        {/* 16-bar Equalizer */}
        <div className="waveform-eq" aria-hidden="true">
          {WAVE_DELAYS.map((delay, i) => (
            <span
              key={i}
              className="waveform-bar"
              data-playing={isPlaying ? "true" : "false"}
              style={{
                animationDelay: `${delay}s`,
                animationDuration: `${0.56 + (i % 4) * 0.14}s`,
              }}
            />
          ))}
        </div>

        <input
          type="range"
          className="audio-scrubber"
          min={0}
          max={duration > 0 ? duration : 100}
          step={0.1}
          value={Math.min(currentTime, duration > 0 ? duration : 100)}
          onChange={handleSeek}
          disabled={examMode || duration <= 0}
          aria-label="Audio progress"
        />

        <span className="mono" style={{ fontSize: "var(--text-xs)", color: "var(--ink-muted)", minWidth: 82, textAlign: "right", fontWeight: 700 }}>
          {formatDuration(currentTime)} / {duration > 0 ? formatDuration(duration) : "--:--"}
        </span>

        {!examMode && (
          <div className="row" style={{ gap: "0.22rem" }} role="group" aria-label="Playback speed">
            {SPEEDS.map((s) => (
              <button
                key={s}
                type="button"
                className={`btn btn-sm ${speed === s ? "btn-primary" : "btn-ghost"} mono`}
                style={{ minHeight: 28, padding: "0 0.45rem" }}
                onClick={() => setSpeed(s)}
                aria-pressed={speed === s}
              >
                {s.toFixed(s === 1 ? 1 : s === 1.15 ? 2 : 1)}×
              </button>
            ))}
          </div>
        )}
      </div>

      {examMode && limitReached && (
        <p style={{ fontSize: "var(--text-xs)", color: "var(--danger)", display: "flex", alignItems: "center", gap: "0.35rem", fontWeight: 600 }}>
          <Volume2 size={14} aria-hidden="true" />
          <span>
            Official telc replay limit reached ({effectiveLimit}×). Proceed to answer based on your notes.
          </span>
        </p>
      )}

      {errorMsg && (
        <div
          role="alert"
          style={{
            fontSize: "var(--text-xs)",
            color: "var(--danger)",
            background: "var(--danger-soft)",
            padding: "0.5rem 0.75rem",
            borderRadius: "var(--radius-sm)",
            display: "flex",
            alignItems: "center",
            gap: "0.4rem",
          }}
        >
          <AlertCircle size={15} aria-hidden="true" />
          <span>{errorMsg}</span>
        </div>
      )}

      {/* Collapsible Live Synced Karaoke Transcript (Study Mode ONLY) */}
      {!examMode && hasTranscript && (
        <details
          className="scriptorium-details"
          open={forceTranscriptOpen ? true : undefined}
          onToggle={(e) => {
            if (e.currentTarget.open) fetchMetaLazily();
          }}
        >
          <summary>
            <span>Transkript anzeigen (Live karaoke sync)</span>
            <ChevronDown size={16} aria-hidden="true" />
          </summary>
          <div className="details-body stack-sm">
            {transcriptSegments.length === 0 ? (
              <p style={{ fontSize: "var(--text-xs)", color: "var(--ink-subtle)" }}>
                Loading transcript timings…
              </p>
            ) : transcriptSegments.map((seg, idx) => {
              const isActive = idx === activeSegmentIndex;
              const isQuoteMatch =
                highlightQuote &&
                highlightQuote.length > 4 &&
                seg.text.toLowerCase().includes(highlightQuote.toLowerCase().slice(0, 24));
              return (
                <div
                  key={`${clip.id}-seg-${idx}`}
                  className="transcript-segment"
                  data-active={isActive ? "true" : "false"}
                  style={
                    isQuoteMatch
                      ? { background: "var(--mark-bg)", borderColor: "var(--mark-border)" }
                      : undefined
                  }
                >
                  <div className="row" style={{ gap: "0.45rem", marginBottom: "0.15rem" }}>
                    <span
                      style={{
                        fontSize: "var(--text-xs)",
                        fontWeight: 800,
                        color: "var(--accent-gold-ink)",
                        textTransform: "uppercase",
                        letterSpacing: "0.04em",
                      }}
                    >
                      {seg.speaker}
                    </span>
                    <span className="mono" style={{ fontSize: "0.6875rem", color: "var(--ink-subtle)" }}>
                      {seg.voice.split("-")[1]}
                    </span>
                    {timings?.[idx] && (
                      <button
                        type="button"
                        className="btn btn-ghost btn-sm mono"
                        style={{ minHeight: 24, padding: "0 0.4rem", fontSize: "0.6875rem" }}
                        onClick={() => {
                          if (audioRef.current) {
                            audioRef.current.currentTime = timings[idx].startSec;
                            setCurrentTime(timings[idx].startSec);
                          }
                        }}
                      >
                        {formatDuration(timings[idx].startSec)}
                      </button>
                    )}
                  </div>
                  <p lang="de" style={{ fontFamily: "var(--font-reading)", lineHeight: 1.6 }}>
                    {seg.text}
                  </p>
                </div>
              );
            })}
          </div>
        </details>
      )}
    </div>
  );
};
