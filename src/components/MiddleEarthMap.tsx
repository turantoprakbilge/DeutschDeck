import React from "react";
import { REALMS, SUBTEST_META } from "../../shared/constants.ts";
import type { RealmId, RealmInfo, SubtestMasteryStat, ThemeId } from "../../shared/types.ts";
import { assetUrl } from "../lib/assets.ts";

interface MiddleEarthMapProps {
  currentRealmId: RealmId;
  unlockedRealmIds: RealmId[];
  selectedRealmId: RealmId | null;
  masteryBySubtest?: Record<string, SubtestMasteryStat>;
  theme?: ThemeId;
  onSelectRealm: (realm: RealmInfo) => void;
}

const MIN_SRC_X = 80;
const MAX_SRC_X = 925;
const TARGET_MIN_X = 96;
const TARGET_MAX_X = 1104;

function projectRealm(realm: RealmInfo): { cx: number; cy: number; isHigh: boolean } {
  const tx = (realm.mapX - MIN_SRC_X) / (MAX_SRC_X - MIN_SRC_X);
  const cx = Math.round(TARGET_MIN_X + tx * (TARGET_MAX_X - TARGET_MIN_X));
  const isHigh = realm.mapY < 160;
  // Spread smoothly inside 340px tall panoramic canvas with clearance for pills & cartouche
  const cy = isHigh
    ? Math.round(122 + ((realm.mapY - 95) / 25) * 14)
    : Math.round(218 + ((realm.mapY - 210) / 20) * 14);
  return { cx, cy, isHigh };
}

function getRealmMastery(
  realm: RealmInfo,
  masteryBySubtest?: Record<string, SubtestMasteryStat>,
): number {
  if (!masteryBySubtest || !realm.subtests.length) return 0;
  let weightedSum = 0;
  let weightTotal = 0;
  for (const id of realm.subtests) {
    const stat = masteryBySubtest[id];
    const weight = stat?.maxPoints ?? SUBTEST_META[id].maxPoints;
    const pct = stat?.verifiedMasteryPct ?? stat?.percentage ?? 0;
    weightedSum += pct * weight;
    weightTotal += weight;
  }
  return weightTotal > 0 ? Math.round(weightedSum / weightTotal) : 0;
}

/** Precomputed projections and smooth winding path across all 8 realms inside 1200×340 viewBox */
const PROJECTED_REALMS = REALMS.map((r) => projectRealm(r));
const PROJECTED_BY_ID = new Map(REALMS.map((r, i) => [r.id, PROJECTED_REALMS[i]]));

function buildRoadPath(): string {
  if (PROJECTED_REALMS.length === 0) return "";
  let d = `M ${PROJECTED_REALMS[0].cx} ${PROJECTED_REALMS[0].cy}`;
  for (let i = 1; i < PROJECTED_REALMS.length; i++) {
    const prev = PROJECTED_REALMS[i - 1];
    const curr = PROJECTED_REALMS[i];
    const midX = Math.round((prev.cx + curr.cx) / 2);
    d += ` C ${midX} ${prev.cy}, ${midX} ${curr.cy}, ${curr.cx} ${curr.cy}`;
  }
  return d;
}

const ROAD_PATH = buildRoadPath();

export const MiddleEarthMap: React.FC<MiddleEarthMapProps> = ({
  currentRealmId,
  unlockedRealmIds,
  selectedRealmId,
  masteryBySubtest,
  theme = "parchment",
  onSelectRealm,
}) => {
  const isMordor = theme === "moria";
  const roadPath = ROAD_PATH;
  const activeRealm =
    REALMS.find((r) => r.id === (selectedRealmId ?? currentRealmId)) ?? REALMS[0];
  const activePos = PROJECTED_BY_ID.get(activeRealm.id) ?? projectRealm(activeRealm);
  const realm8Pos = PROJECTED_REALMS[PROJECTED_REALMS.length - 1];

  return (
    <div
      className="map-shell"
      role="region"
      aria-label={
        isMordor
          ? "Panoramic Mordor Journey Map to B1 Mastery"
          : "Panoramic Rivendell Journey Map across Middle-earth"
      }
    >
      <svg
        viewBox="0 0 1200 340"
        className="map-svg"
        role="group"
        aria-label="Interactive Middle-earth B1 Journey Map"
      >
        <defs>
          <linearGradient id="storySkyGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="var(--map-sky-top)" />
            <stop offset="100%" stopColor="var(--map-sky-bottom)" />
          </linearGradient>

          <radialGradient id="eyeBeaconGlow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#FFCA64" stopOpacity="0.9" />
            <stop offset="40%" stopColor="#F26419" stopOpacity="0.52" />
            <stop offset="100%" stopColor="#F26419" stopOpacity="0" />
          </radialGradient>

          <radialGradient id="rivendellSunGlow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.72" />
            <stop offset="45%" stopColor="#B8EFEF" stopOpacity="0.32" />
            <stop offset="100%" stopColor="#DFF1F0" stopOpacity="0" />
          </radialGradient>

          <clipPath id="pipAvatarClip">
            <circle cx="0" cy="0" r="17.5" />
          </clipPath>

          <clipPath id="mordorTowerClip">
            <circle cx="0" cy="0" r="20" />
          </clipPath>
        </defs>

        {/* Panoramic Sky Backdrop */}
        <rect x="0" y="0" width="1200" height="340" rx="16" fill="url(#storySkyGrad)" />

        {/* Ambient Celestial Glow */}
        {isMordor ? (
          <circle
            cx={realm8Pos.cx + 12}
            cy={realm8Pos.cy - 10}
            r="145"
            fill="url(#eyeBeaconGlow)"
            className="lava-pulse"
            aria-hidden="true"
          />
        ) : (
          <circle
            cx="540"
            cy="72"
            r="160"
            fill="url(#rivendellSunGlow)"
            aria-hidden="true"
          />
        )}

        {/* Distant Misty / Obsidian Mountain Ranges */}
        <g aria-hidden="true">
          {/* Far left western peaks */}
          <path d="M 140 218 L 210 92 L 285 218 Z" fill="var(--map-mountain)" opacity={isMordor ? 0.65 : 0.36} />
          <path
            d="M 190 128 L 210 92 L 231 128 L 218 122 L 210 130 L 201 122 Z"
            fill="var(--map-mountain-snow)"
            opacity={isMordor ? 0.36 : 0.72}
          />

          {/* Central Misty Mountains */}
          <path d="M 555 232 L 622 68 L 690 232 Z" fill="var(--map-mountain)" opacity={isMordor ? 0.88 : 0.68} />
          <path
            d="M 602 118 L 622 68 L 642 118 L 629 110 L 622 120 L 614 110 Z"
            fill="var(--map-mountain-snow)"
            opacity={isMordor ? 0.55 : 0.92}
          />
          <path d="M 632 238 L 686 98 L 742 238 Z" fill="var(--map-mountain)" opacity={isMordor ? 0.9 : 0.78} />
          <path
            d="M 669 142 L 686 98 L 703 142 L 692 135 L 686 144 L 679 135 Z"
            fill="var(--map-mountain-snow)"
            opacity={isMordor ? 0.48 : 0.88}
          />

          {/* Eastern Mountains (White Mountains in Rivendell / Mount Doom crags in Mordor) */}
          <path d="M 945 240 L 1018 76 L 1094 240 Z" fill="var(--map-mountain)" opacity={isMordor ? 0.92 : 0.6} />
          <path
            d="M 996 126 L 1018 76 L 1040 126 L 1026 119 L 1018 128 L 1009 119 Z"
            fill="var(--map-mountain-snow)"
            opacity={isMordor ? 0.82 : 0.88}
          />
          {isMordor && (
            <path d="M 1018 76 Q 1008 44, 1028 24 Q 1038 44, 1022 76 Z" fill="#F26419" opacity="0.45" className="lava-pulse" />
          )}
        </g>

        {/* Layered Rolling Terraces / Charred Basalt Crags */}
        <path
          d="M 0 198 Q 170 132, 350 192 T 730 184 T 1060 176 L 1200 188 L 1200 340 L 0 340 Z"
          fill="var(--map-hill-back)"
        />
        <path
          d="M 0 236 Q 210 172, 420 228 T 830 218 T 1200 220 L 1200 340 L 0 340 Z"
          fill="var(--map-hill-mid)"
        />
        <path
          d="M 0 282 Q 260 242, 520 278 T 1000 264 L 1200 272 L 1200 340 L 0 340 Z"
          fill="var(--map-hill-front)"
        />

        {/* Waterfalls & Winding River (Rivendell Silver-Turquoise / Mordor Molten Lava) */}
        <g fill="none" strokeLinecap="round" aria-hidden="true">
          {/* Western Brandywine / Lava fissure */}
          <path
            d="M 176 154 C 146 206, 194 258, 152 338"
            stroke="var(--map-river)"
            strokeWidth={isMordor ? "11" : "13"}
            opacity={isMordor ? "0.78" : "0.56"}
          />
          <path
            d="M 176 154 C 146 206, 194 258, 152 338"
            stroke="var(--map-river-highlight)"
            strokeWidth={isMordor ? "3.2" : "2.4"}
            strokeDasharray={isMordor ? "12 10" : "7 13"}
            className={isMordor ? "lava-pulse" : undefined}
            opacity="0.72"
          />

          {/* Rivendell Cascade Waterfall */}
          {!isMordor && (
            <>
              <path
                d="M 526 112 L 520 214"
                stroke="#47A7B5"
                strokeWidth="7"
                opacity="0.58"
              />
              <path
                d="M 526 112 L 520 214"
                stroke="#FFFFFF"
                strokeWidth="2"
                strokeDasharray="6 8"
                opacity="0.75"
              />
            </>
          )}

          {/* Great Anduin / Mount Doom Lava River */}
          <path
            d="M 756 152 C 790 210, 738 264, 796 338"
            stroke="var(--map-river)"
            strokeWidth={isMordor ? "15" : "17"}
            opacity={isMordor ? "0.86" : "0.54"}
          />
          <path
            d="M 756 152 C 790 210, 738 264, 796 338"
            stroke="var(--map-river-highlight)"
            strokeWidth={isMordor ? "4" : "2.5"}
            strokeDasharray={isMordor ? "14 10" : "8 15"}
            className={isMordor ? "lava-pulse" : undefined}
            opacity="0.78"
          />
        </g>

        {/* Mallorn Trees & Emerald Canopies / Scorched Spires */}
        <g aria-hidden="true">
          {/* Left grove */}
          <circle cx="52" cy="222" r="15" fill="var(--map-tree)" opacity="0.88" />
          <circle cx="70" cy="212" r="12" fill="var(--map-tree)" opacity="0.96" />
          <circle cx="38" cy="236" r="10" fill="var(--map-tree)" opacity="0.82" />
          <circle cx="212" cy="232" r="12" fill="var(--map-tree)" opacity="0.85" />
          {/* Golden Lothlórien Mallorn grove */}
          <circle cx="808" cy="176" r="16" fill="var(--map-tree-gold)" opacity={isMordor ? 0.65 : 0.92} />
          <circle cx="828" cy="166" r="13" fill="var(--map-tree-gold)" opacity={isMordor ? 0.72 : 0.96} />
          <circle cx="854" cy="180" r="14" fill="var(--map-tree-gold)" opacity={isMordor ? 0.58 : 0.88} />
          <circle cx="824" cy="192" r="11" fill="var(--map-tree-gold)" opacity={isMordor ? 0.5 : 0.82} />
          {/* Mid grove */}
          <circle cx="322" cy="194" r="11" fill="var(--map-tree)" opacity="0.82" />
          <circle cx="338" cy="188" r="9" fill="var(--map-tree)" opacity="0.9" />
          {/* Eastern pines */}
          <circle cx="968" cy="232" r="12" fill="var(--map-tree-gold)" opacity={isMordor ? 0.52 : 0.78} />
          <circle cx="984" cy="226" r="10" fill="var(--map-tree)" opacity="0.84" />
        </g>

        {/* Panoramic Title Cartouche */}
        <g transform="translate(22, 16)">
          <rect
            x="0"
            y="0"
            width={isMordor ? "322" : "304"}
            height="28"
            rx="14"
            fill="var(--bg-elevated)"
            fillOpacity="0.92"
            stroke={isMordor ? "var(--primary)" : "var(--border-strong)"}
            strokeWidth="1.5"
          />
          <text
            x="14"
            y="18"
            fill="var(--ink)"
            fontFamily="var(--font-display)"
            fontWeight="700"
            fontSize="11.5"
            letterSpacing="0.03em"
          >
            {isMordor
              ? "Der Weg nach Mordor · Schatten & Feuer B1"
              : "Von Bruchtal nach Minas Tirith · Elfen B1"}
          </text>
        </g>

        {/* Shimmering Winding Progress Road */}
        <path
          d={roadPath}
          fill="none"
          stroke="var(--map-road-edge)"
          strokeWidth="11"
          strokeLinecap="round"
          opacity={isMordor ? "0.48" : "0.28"}
        />
        <path
          d={roadPath}
          className="road-shimmer"
          fill="none"
          stroke="var(--map-road)"
          strokeWidth="5.5"
          strokeDasharray="10 10"
          strokeLinecap="round"
        />

        {/* Miniature Mordor Tower Crest Badge at Realm 8 in Dark Mode */}
        {isMordor && (
          <g
            transform={`translate(${realm8Pos.cx + 50}, ${realm8Pos.cy - 2})`}
            pointerEvents="none"
            aria-hidden="true"
          >
            <circle cx="0" cy="0" r="27" fill="url(#eyeBeaconGlow)" className="anim-beacon-halo" />
            <circle cx="0" cy="0" r="21" fill="#181113" stroke="#F5A623" strokeWidth="2.5" />
            <image
              href={assetUrl("art/mordor-tower.webp")}
              x="-24"
              y="-24"
              width="48"
              height="48"
              preserveAspectRatio="xMidYMid slice"
              clipPath="url(#mordorTowerClip)"
            />
          </g>
        )}

        {/* Interactive Realm Medallions */}
        {REALMS.map((realm, realmIdx) => {
          const { cx, cy, isHigh } = PROJECTED_REALMS[realmIdx];
          const isCurrent = realm.id === currentRealmId;
          const isSelected = realm.id === selectedRealmId;
          const isUnlocked = unlockedRealmIds.includes(realm.id) || realm.id === 1;
          const mastery = getRealmMastery(realm, masteryBySubtest);
          const radius = isSelected || isCurrent ? 22 : 18.5;
          const ringRadius = radius + 6;
          const circ = 2 * Math.PI * ringRadius;
          const dashOffset = circ * (1 - Math.min(100, Math.max(0, mastery)) / 100);

          const labelBelow = !isHigh;
          const pillY = labelBelow ? cy + 34 : cy - 68;
          const textY = pillY + 15;
          const subY = pillY + 26;
          const subtestsShort =
            realm.id === 8
              ? "Vollprüfung 300 P."
              : realm.subtests
                  .slice(0, 2)
                  .map((s) => SUBTEST_META[s].shortLabelDe)
                  .join(" · ");

          const pillW = Math.max(106, realm.nameDe.length * 7 + 22);

          return (
            <g
              key={realm.id}
              className="map-node-btn"
              role="button"
              tabIndex={0}
              aria-label={`${realm.nameDe} (${realm.nameEn}) — ${mastery}% mastery${isCurrent ? ", current realm" : ""}`}
              aria-pressed={isSelected}
              onClick={() => onSelectRealm(realm)}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") {
                  e.preventDefault();
                  onSelectRealm(realm);
                }
              }}
            >
              {/* Pulsing Active Beacon Halo */}
              {(isSelected || isCurrent) && (
                <circle
                  cx={cx}
                  cy={cy}
                  r={ringRadius + 9}
                  fill="var(--accent-gold-soft)"
                  stroke={isMordor ? "var(--primary)" : "var(--accent-gold)"}
                  strokeWidth="2.2"
                  className="anim-beacon-halo"
                />
              )}

              {/* Focus Ring Target */}
              <circle
                cx={cx}
                cy={cy}
                r={ringRadius + 3}
                fill="none"
                stroke="transparent"
                className="map-node-focus"
              />

              {/* Ground Drop Lip */}
              <circle cx={cx} cy={cy + 3} r={radius} fill="var(--map-node-shadow)" />

              {/* Mastery Track */}
              <circle
                cx={cx}
                cy={cy}
                r={ringRadius}
                fill="none"
                stroke="var(--bg-elevated)"
                strokeWidth="5"
                opacity="0.72"
              />
              <circle
                cx={cx}
                cy={cy}
                r={ringRadius}
                fill="none"
                stroke="var(--border-strong)"
                strokeWidth="3.5"
              />
              {mastery > 0 && (
                <circle
                  cx={cx}
                  cy={cy}
                  r={ringRadius}
                  fill="none"
                  stroke={mastery >= 60 ? "var(--success)" : "var(--accent-gold)"}
                  strokeWidth="4.2"
                  strokeLinecap="round"
                  strokeDasharray={circ}
                  strokeDashoffset={dashOffset}
                  transform={`rotate(-90 ${cx} ${cy})`}
                />
              )}

              {/* Realm Medallion */}
              <circle
                cx={cx}
                cy={cy}
                r={radius}
                fill={
                  isCurrent
                    ? "var(--primary)"
                    : isUnlocked
                      ? "var(--bg-elevated)"
                      : "var(--bg-recessed)"
                }
                stroke={
                  isCurrent
                    ? "var(--accent-gold)"
                    : isUnlocked
                      ? "var(--primary)"
                      : "var(--border-strong)"
                }
                strokeWidth={isSelected ? "3.2" : "2.4"}
              />

              {/* Realm Number */}
              <text
                x={cx}
                y={cy + 5}
                textAnchor="middle"
                fontFamily="var(--font-mono)"
                fontWeight="800"
                fontSize="13.5"
                fill={isCurrent ? "var(--ink-on-primary)" : "var(--ink)"}
              >
                {realm.id}
              </text>

              {/* High-Contrast Pill Label */}
              <g pointerEvents="none">
                <rect
                  x={cx - pillW / 2}
                  y={pillY}
                  width={pillW}
                  height={33}
                  rx="10"
                  fill="var(--bg-elevated)"
                  fillOpacity="0.95"
                  stroke={isSelected || isCurrent ? "var(--accent-gold)" : "var(--border-strong)"}
                  strokeWidth={isSelected || isCurrent ? "2" : "1.2"}
                />
                <text
                  x={cx}
                  y={textY}
                  textAnchor="middle"
                  fontFamily="var(--font-display)"
                  fontWeight={isCurrent || isSelected ? "800" : "700"}
                  fontSize="11"
                  fill="var(--ink)"
                >
                  {realm.nameDe}
                </text>
                <text
                  x={cx}
                  y={subY}
                  textAnchor="middle"
                  fontFamily="var(--font-ui)"
                  fontWeight="600"
                  fontSize="8.8"
                  fill="var(--ink-muted)"
                >
                  {subtestsShort}
                </text>
              </g>
            </g>
          );
        })}

        {/* Floating Pip Cartoon Avatar near Active / Selected Realm */}
        {activeRealm && (
          <g
            transform={`translate(${activePos.cx}, ${
              activePos.isHigh ? activePos.cy + 54 : activePos.cy - 54
            })`}
            pointerEvents="none"
            aria-hidden="true"
          >
            <g className="map-avatar-bob">
              <circle cx="0" cy="2" r="19" fill="var(--map-node-shadow)" />
              <circle
                cx="0"
                cy="0"
                r="19"
                fill={isMordor ? "#181113" : "#E6EFE9"}
                stroke="var(--accent-gold)"
                strokeWidth="3"
              />
              <image
                href={assetUrl("art/hobbit-traveler.webp")}
                x="-21"
                y="-21"
                width="42"
                height="42"
                preserveAspectRatio="xMidYMid slice"
                clipPath="url(#pipAvatarClip)"
              />
            </g>
          </g>
        )}
      </svg>
    </div>
  );
};
