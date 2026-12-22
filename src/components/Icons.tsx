import React from "react";

interface IconProps {
  size?: number;
  className?: string;
  label?: string;
}

/** Minimal engraved White Tree of Gondor crest for header brand mark */
export const WhiteTreeCrest: React.FC<IconProps> = ({ size = 34, className }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 40 40"
    fill="none"
    className={className}
    aria-hidden="true"
  >
    <circle cx="20" cy="20" r="18" stroke="var(--accent-gold)" strokeWidth="1.25" opacity="0.85" />
    <circle cx="20" cy="20" r="15" stroke="var(--border-strong)" strokeWidth="0.75" opacity="0.7" />
    {/* Crown stars */}
    <circle cx="13" cy="11" r="1" fill="var(--accent-gold)" />
    <circle cx="20" cy="8.5" r="1.2" fill="var(--accent-gold)" />
    <circle cx="27" cy="11" r="1" fill="var(--accent-gold)" />
    {/* Trunk & branches */}
    <path
      d="M20 31V14M20 26C16.5 24 14 21 12.5 17M20 26C23.5 24 26 21 27.5 17M20 21.5C17.5 19.5 16 17 15.5 14M20 21.5C22.5 19.5 24 17 24.5 14M16 31H24"
      stroke="var(--primary)"
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

/** Subtle antique compass rose watermark */
export const CompassRose: React.FC<IconProps> = ({ size = 96, className }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 100 100"
    fill="none"
    className={`ornament-ambient ${className ?? ""}`}
    aria-hidden="true"
  >
    <circle cx="50" cy="50" r="44" stroke="currentColor" strokeWidth="1" opacity="0.45" />
    <circle cx="50" cy="50" r="36" stroke="currentColor" strokeWidth="0.7" strokeDasharray="3 3" opacity="0.35" />
    <path
      d="M50 8L55 45L92 50L55 55L50 92L45 55L8 50L45 45Z"
      stroke="currentColor"
      strokeWidth="1"
      fill="currentColor"
      fillOpacity="0.1"
    />
    <path
      d="M24 24L47 47M76 24L53 47M76 76L53 53M24 76L47 53"
      stroke="currentColor"
      strokeWidth="0.8"
      opacity="0.45"
    />
    <text x="50" y="6" textAnchor="middle" fontSize="6" fill="currentColor" opacity="0.65">
      N
    </text>
  </svg>
);

/** Wax-seal score medallion for passed or completed telc exams */
export const WaxSealSvg: React.FC<{
  size?: number;
  passed: boolean;
  label: string;
  sublabel?: string;
}> = ({ size = 112, passed, label, sublabel }) => {
  const fillColor = passed ? "var(--primary)" : "var(--danger)";
  const ringColor = passed ? "var(--accent-gold)" : "var(--danger)";
  const textColor = passed ? "var(--ink-on-primary)" : "#FFFDF7";

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 120 120"
      role="img"
      aria-label={`${label}${sublabel ? ` — ${sublabel}` : ""}`}
    >
      {/* Scalloped wax outer edge */}
      <path
        d="M60 6 C68 6 72 13 80 14 C88 15 95 22 98 30 C101 38 109 42 110 50 C111 58 107 65 107 73 C107 81 101 89 94 94 C87 99 81 107 72 109 C63 111 56 108 48 109 C40 110 31 106 25 99 C19 92 14 85 12 76 C10 67 11 59 10 51 C9 43 16 34 22 27 C28 20 35 13 44 11 C53 9 54 6 60 6 Z"
        fill={fillColor}
        stroke={ringColor}
        strokeWidth="2"
      />
      <circle cx="60" cy="60" r="40" fill="none" stroke={ringColor} strokeWidth="1.5" opacity="0.85" />
      <circle cx="60" cy="60" r="35" fill="none" stroke={textColor} strokeWidth="0.7" strokeDasharray="2 3" opacity="0.55" />
      <text
        x="60"
        y={sublabel ? "56" : "64"}
        textAnchor="middle"
        fill={textColor}
        fontFamily="var(--font-mono)"
        fontWeight="700"
        fontSize="18"
      >
        {label}
      </text>
      {sublabel && (
        <text
          x="60"
          y="74"
          textAnchor="middle"
          fill={textColor}
          fontFamily="var(--font-display)"
          fontWeight="600"
          fontSize="9"
          letterSpacing="0.06em"
        >
          {sublabel.toUpperCase()}
        </text>
      )}
    </svg>
  );
};

/** Calm Beacon Flame icon for daily streak */
export const BeaconFlame: React.FC<IconProps & { active?: boolean }> = ({
  size = 16,
  className,
  active = true,
}) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="none"
    className={className}
    aria-hidden="true"
  >
    <path
      d="M12 2.5C13.5 6 18 8.5 18 14a6 6 0 1 1-12 0c0-3 1.7-5.7 3.5-7.5-.1 1.6.4 2.8 1.5 3.5-.3-2.5.1-5.2 1-7.5Z"
      fill={active ? "var(--accent-gold)" : "transparent"}
      stroke={active ? "var(--accent-gold-ink)" : "var(--ink-subtle)"}
      strokeWidth="1.75"
      strokeLinejoin="round"
    />
    {active && (
      <path
        d="M12 12c1.2 1.2 2.2 2.4 2.2 4a2.2 2.2 0 1 1-4.4 0c0-1.6 1-2.8 2.2-4Z"
        fill="#FFFDF7"
        opacity="0.72"
      />
    )}
  </svg>
);
