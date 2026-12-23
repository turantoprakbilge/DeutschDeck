import React from "react";
import type { ThemeId } from "../../shared/types.ts";
import { useThemeStyle } from "../lib/themeStyle.tsx";

interface ThemeAtmosphereProps {
  theme: ThemeId;
}

interface ParticleSpec {
  left: string;
  size: number;
  duration: string;
  delay: string;
  driftX: string;
  opacity: number;
  kind: "petal" | "star";
}

const RIVENDELL_PARTICLES: readonly ParticleSpec[] = [
  { left: "4%", size: 8, duration: "13s", delay: "-1s", driftX: "28px", opacity: 0.68, kind: "petal" },
  { left: "11%", size: 5, duration: "11s", delay: "-6s", driftX: "-20px", opacity: 0.56, kind: "star" },
  { left: "19%", size: 9, duration: "15s", delay: "-3s", driftX: "34px", opacity: 0.62, kind: "petal" },
  { left: "27%", size: 4, duration: "10s", delay: "-8s", driftX: "18px", opacity: 0.52, kind: "star" },
  { left: "36%", size: 8, duration: "14s", delay: "-2s", driftX: "-26px", opacity: 0.64, kind: "petal" },
  { left: "46%", size: 5, duration: "12s", delay: "-7s", driftX: "22px", opacity: 0.5, kind: "star" },
  { left: "55%", size: 9, duration: "16s", delay: "-4s", driftX: "-30px", opacity: 0.66, kind: "petal" },
  { left: "64%", size: 4, duration: "11s", delay: "-9s", driftX: "24px", opacity: 0.58, kind: "star" },
  { left: "73%", size: 8, duration: "13.5s", delay: "-5s", driftX: "-22px", opacity: 0.64, kind: "petal" },
  { left: "82%", size: 5, duration: "12.5s", delay: "-1.5s", driftX: "20px", opacity: 0.55, kind: "star" },
  { left: "90%", size: 9, duration: "15.5s", delay: "-10s", driftX: "-28px", opacity: 0.62, kind: "petal" },
  { left: "96%", size: 4, duration: "10.5s", delay: "-3.5s", driftX: "-16px", opacity: 0.54, kind: "star" },
];

interface EmberSpec {
  left: string;
  size: number;
  duration: string;
  delay: string;
  driftX: string;
  color: "orange" | "gold" | "crimson";
}

const MORDOR_EMBERS: readonly EmberSpec[] = [
  { left: "3%", size: 4, duration: "8.5s", delay: "-1s", driftX: "22px", color: "orange" },
  { left: "9%", size: 3, duration: "7.2s", delay: "-4s", driftX: "-18px", color: "gold" },
  { left: "16%", size: 5, duration: "9.8s", delay: "-2s", driftX: "26px", color: "orange" },
  { left: "22%", size: 3, duration: "6.8s", delay: "-5.5s", driftX: "-14px", color: "crimson" },
  { left: "29%", size: 4, duration: "8.9s", delay: "-3s", driftX: "20px", color: "gold" },
  { left: "36%", size: 3, duration: "7.6s", delay: "-6.2s", driftX: "-22px", color: "orange" },
  { left: "43%", size: 5, duration: "10.2s", delay: "-1.8s", driftX: "16px", color: "orange" },
  { left: "49%", size: 3, duration: "7.1s", delay: "-4.7s", driftX: "-16px", color: "gold" },
  { left: "56%", size: 4, duration: "9.1s", delay: "-2.5s", driftX: "24px", color: "crimson" },
  { left: "63%", size: 3, duration: "6.9s", delay: "-5.1s", driftX: "-20px", color: "gold" },
  { left: "69%", size: 5, duration: "9.6s", delay: "-0.7s", driftX: "28px", color: "orange" },
  { left: "75%", size: 3, duration: "7.8s", delay: "-3.9s", driftX: "-18px", color: "gold" },
  { left: "81%", size: 4, duration: "8.4s", delay: "-6.6s", driftX: "22px", color: "orange" },
  { left: "87%", size: 5, duration: "9.4s", delay: "-2.1s", driftX: "-24px", color: "crimson" },
  { left: "92%", size: 4, duration: "7.4s", delay: "-4.3s", driftX: "18px", color: "gold" },
  { left: "97%", size: 3, duration: "8.1s", delay: "-1.2s", driftX: "-14px", color: "orange" },
];

export const ThemeAtmosphere: React.FC<ThemeAtmosphereProps> = ({ theme }) => {
  const { isStandard } = useThemeStyle();
  if (isStandard) return null;

  const isMordor = theme === "moria";

  return (
    <div
      className={`theme-atmosphere ${isMordor ? "atmosphere-mordor" : "atmosphere-rivendell"}`}
      aria-hidden="true"
    >
      {isMordor
        ? MORDOR_EMBERS.map((e, i) => (
            <span
              key={`ember-${i}`}
              className="atmosphere-ember"
              data-color={e.color}
              style={
                {
                  left: e.left,
                  width: `${e.size}px`,
                  height: `${e.size}px`,
                  animationDuration: e.duration,
                  animationDelay: e.delay,
                  "--drift-x": e.driftX,
                } as React.CSSProperties
              }
            />
          ))
        : RIVENDELL_PARTICLES.map((p, i) => (
            <span
              key={`leaf-${i}`}
              className="atmosphere-leaf"
              data-kind={p.kind}
              style={
                {
                  left: p.left,
                  width: `${p.size}px`,
                  height: p.kind === "petal" ? `${Math.round(p.size * 1.45)}px` : `${p.size}px`,
                  animationDuration: p.duration,
                  animationDelay: p.delay,
                  opacity: p.opacity,
                  "--drift-x": p.driftX,
                } as React.CSSProperties
              }
            />
          ))}
    </div>
  );
};
