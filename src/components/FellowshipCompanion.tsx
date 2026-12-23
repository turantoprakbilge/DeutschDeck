import React from "react";
import {
  AlertTriangle,
  BookOpen,
  Compass,
  Headphones,
  MessageSquare,
  PenTool,
  ScrollText,
  Sparkles,
  Target,
} from "lucide-react";
import { assetUrl } from "../lib/assets.ts";
import { useThemeStyle } from "../lib/themeStyle.tsx";

export type CompanionCharacter =
  | "hobbit"
  | "wizard"
  | "elf"
  | "dwarf"
  | "ranger"
  | "eagle"
  | "campfire"
  | "crest"
  | "elven-queen"
  | "elven-archer"
  | "tree-guardian"
  | "gollum"
  | "mordor-tower"
  | "ring-wraith";

export type CompanionMood =
  | "idle"
  | "happy"
  | "thinking"
  | "encourage"
  | "celebrate"
  | "wing"
  | "forge";

export const CHARACTER_META: Record<
  CompanionCharacter,
  { src: string; name: string; role: string; scale: number }
> = {
  hobbit: {
    src: assetUrl("art/hobbit-traveler.webp"),
    name: "Pip",
    role: "Fellowship Traveler",
    scale: 1.22,
  },
  wizard: {
    src: assetUrl("art/wizard-mentor.webp"),
    name: "Meister Gandor",
    role: "Local AI Mentor",
    scale: 1.22,
  },
  elf: {
    src: assetUrl("art/elf-bard.webp"),
    name: "Lirael",
    role: "HD Audio Host",
    scale: 1.22,
  },
  dwarf: {
    src: assetUrl("art/dwarf-smith.webp"),
    name: "Borin",
    role: "Fehlerbuch Smith",
    scale: 1.22,
  },
  ranger: {
    src: assetUrl("art/ranger-captain.webp"),
    name: "Aran",
    role: "Prüfungs-Hauptmann",
    scale: 1.22,
  },
  eagle: {
    src: assetUrl("art/eagle-scribe.webp"),
    name: "Gwahir",
    role: "Schreiben Scribe",
    scale: 1.22,
  },
  campfire: {
    src: assetUrl("art/campfire-duo.webp"),
    name: "Teerunde",
    role: "Sprechen Studio",
    scale: 1.2,
  },
  crest: {
    src: assetUrl("logo.svg"),
    name: "DeutschDeck",
    role: "DeutschDeck Crest",
    scale: 1.0,
  },
  "elven-queen": {
    src: assetUrl("art/elven-queen.webp"),
    name: "Galadriel",
    role: "Elven Lady of Rivendell",
    scale: 1.22,
  },
  "elven-archer": {
    src: assetUrl("art/elven-archer.webp"),
    name: "Legolas",
    role: "Elven Archer · Lesen",
    scale: 1.22,
  },
  "tree-guardian": {
    src: assetUrl("art/tree-guardian.webp"),
    name: "Baumbart",
    role: "Tree-Guardian · SB",
    scale: 1.22,
  },
  gollum: {
    src: assetUrl("art/gollum-riddler.webp"),
    name: "Rätselwächter",
    role: "Cave Riddler · Traps",
    scale: 1.22,
  },
  "mordor-tower": {
    src: assetUrl("art/mordor-tower.webp"),
    name: "Barad-dûr",
    role: "Mordor Fire Tower",
    scale: 1.22,
  },
  "ring-wraith": {
    src: assetUrl("art/ring-wraith-scout.webp"),
    name: "Schattenreiter",
    role: "Timed Exam Boss",
    scale: 1.22,
  },
};

const SPARKLE_VECTORS: ReadonlyArray<{ x: string; y: string }> = [
  { x: "-46px", y: "-34px" },
  { x: "48px", y: "-36px" },
  { x: "-58px", y: "6px" },
  { x: "56px", y: "8px" },
  { x: "-26px", y: "-52px" },
  { x: "26px", y: "-50px" },
  { x: "-38px", y: "34px" },
  { x: "40px", y: "34px" },
];

export const SparkleBurst: React.FC<{ burstKey?: string | number }> = ({ burstKey }) => (
  <span key={burstKey} className="sparkle-burst" aria-hidden="true">
    {SPARKLE_VECTORS.map((vec, i) => (
      <span
        key={i}
        className="sparkle-dot"
        style={
          {
            "--sx": vec.x,
            "--sy": vec.y,
            animationDelay: `${i * 0.03}s`,
          } as React.CSSProperties
        }
      />
    ))}
  </span>
);

interface FellowshipCompanionProps {
  character: CompanionCharacter;
  mood?: CompanionMood;
  size?: "xs" | "sm" | "md" | "lg";
  speech?: string;
  speechSub?: string;
  badge?: string;
  nameTag?: string;
  reverse?: boolean;
  sparkle?: boolean;
  sparkleKey?: string | number;
  speakingRing?: boolean;
  action?: React.ReactNode;
  className?: string;
}

function getMoodClass(mood: CompanionMood): string {
  switch (mood) {
    case "happy":
    case "celebrate":
      return "anim-cheer";
    case "encourage":
      return "anim-nudge";
    case "wing":
      return "anim-wing";
    case "forge":
      return "anim-forge";
    case "thinking":
      return "anim-float";
    case "idle":
    default:
      return "anim-float";
  }
}

function getStandardIcon(character: CompanionCharacter): React.ReactNode {
  switch (character) {
    case "elven-archer":
      return <BookOpen size={20} aria-hidden="true" />;
    case "tree-guardian":
      return <Target size={20} aria-hidden="true" />;
    case "elf":
      return <Headphones size={20} aria-hidden="true" />;
    case "eagle":
      return <PenTool size={20} aria-hidden="true" />;
    case "campfire":
      return <MessageSquare size={20} aria-hidden="true" />;
    case "dwarf":
      return <AlertTriangle size={20} aria-hidden="true" />;
    case "ranger":
    case "ring-wraith":
      return <ScrollText size={20} aria-hidden="true" />;
    case "hobbit":
    case "gollum":
      return <Compass size={20} aria-hidden="true" />;
    default:
      return <Sparkles size={20} aria-hidden="true" />;
  }
}

export const FellowshipCompanion: React.FC<FellowshipCompanionProps> = ({
  character,
  mood = "idle",
  size = "md",
  speech,
  speechSub,
  badge,
  nameTag,
  reverse = false,
  sparkle = false,
  sparkleKey,
  speakingRing = false,
  action,
  className,
}) => {
  const { isStandard } = useThemeStyle();

  if (isStandard) {
    if (!speech && !badge && !action) {
      return null;
    }
    return (
      <div className={`neutral-banner ${className ?? ""}`}>
        <div className="neutral-banner-icon" aria-hidden="true">
          {getStandardIcon(character)}
        </div>
        <div className="neutral-banner-body">
          {badge && (
            <span className="badge badge-primary" style={{ alignSelf: "flex-start" }}>
              {badge}
            </span>
          )}
          {speech && (
            <p
              lang="de"
              style={{
                fontWeight: 600,
                fontSize: size === "sm" || size === "xs" ? "var(--text-sm)" : "var(--text-base)",
                color: "var(--ink)",
                lineHeight: 1.45,
              }}
            >
              {speech}
            </p>
          )}
          {speechSub && (
            <p lang="en" style={{ fontSize: "var(--text-xs)", color: "var(--ink-muted)" }}>
              {speechSub}
            </p>
          )}
          {action && <div className="row" style={{ marginTop: "0.25rem" }}>{action}</div>}
        </div>
      </div>
    );
  }

  const meta = CHARACTER_META[character];
  const moodClass = getMoodClass(mood);
  const showSparkles = sparkle || mood === "celebrate";

  const avatarEl = (
    <div className="companion-avatar-box">
      <div className="voice-ring-host" data-speaking={speakingRing ? "true" : "false"}>
        <div
          className={`companion-medallion ${moodClass}`}
          data-size={size}
          style={{
            borderColor:
              mood === "forge"
                ? "var(--danger)"
                : mood === "happy" || mood === "celebrate"
                  ? "var(--success)"
                  : character === "mordor-tower" || character === "ring-wraith"
                    ? "var(--primary)"
                    : "var(--accent-gold)",
          }}
        >
          <img
            src={meta.src}
            alt={meta.name}
            width={size === "xs" ? 42 : size === "sm" ? 58 : size === "md" ? 82 : 108}
            height={size === "xs" ? 42 : size === "sm" ? 58 : size === "md" ? 82 : 108}
            loading={size === "lg" ? undefined : "lazy"}
            decoding="async"
            style={{ transform: `scale(${meta.scale})` }}
          />
        </div>
        {showSparkles && <SparkleBurst burstKey={sparkleKey ?? mood} />}
      </div>
      {nameTag && <span className="companion-name-tag">{nameTag}</span>}
    </div>
  );

  if (!speech && !badge && !action) {
    return <div className={className}>{avatarEl}</div>;
  }

  return (
    <div
      className={`companion-wrap ${className ?? ""}`}
      data-reverse={reverse ? "true" : "false"}
    >
      {avatarEl}
      <div className="speech-bubble stack-sm" style={{ gap: "0.35rem" }}>
        {badge && <span className="badge badge-gold">{badge}</span>}
        {speech && (
          <p
            lang="de"
            style={{
              fontFamily: "var(--font-ui)",
              fontWeight: 600,
              fontSize: size === "sm" || size === "xs" ? "var(--text-sm)" : "var(--text-base)",
              color: "var(--ink)",
              lineHeight: 1.45,
            }}
          >
            {speech}
          </p>
        )}
        {speechSub && (
          <p lang="en" style={{ fontSize: "var(--text-xs)", color: "var(--ink-muted)" }}>
            {speechSub}
          </p>
        )}
        {action && <div className="row" style={{ marginTop: "0.2rem" }}>{action}</div>}
      </div>
    </div>
  );
};
