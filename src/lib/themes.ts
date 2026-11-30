import type { CSSProperties } from "react";

export interface Tier {
  name: string;
  color: string; // hex
}

export interface Theme {
  id: string;
  name: string;
  emoji: string;
  tagline: string;
  accent: string;
  accentSoft: string;
  tiers: Tier[]; // lowest -> highest (5 tiers)
  position: (n: number) => string;
  pointsLabel: string;
  promoVerb: string;
  // Look & feel for the whole app
  ink: string; // deep shade used for dark surfaces
  boardTitle: string;
  boardStyle: "tower" | "table" | "ladder" | "list";
  pattern: string; // CSS background for the header stripe
  playerWord: string; // "Driver", "Player", ...
}

// Tier thresholds on the 0–120 "rating" scale (see points.ts)
export const TIER_THRESHOLDS = [0, 78, 88, 96, 104];

const LOOK: Record<string, Pick<Theme, "ink" | "boardTitle" | "boardStyle" | "pattern" | "playerWord">> = {
  formula: {
    ink: "#15151e",
    boardTitle: "Drivers' Championship",
    boardStyle: "tower",
    pattern: "repeating-conic-gradient(#15151e 0 25%, #ffffff 0 50%) 0 0 / 12px 12px",
    playerWord: "Driver",
  },
  football: {
    ink: "#0b3d20",
    boardTitle: "League Table",
    boardStyle: "table",
    pattern: "repeating-linear-gradient(90deg, #15803d 0 24px, #22a050 24px 48px)",
    playerWord: "Player",
  },
  hoops: {
    ink: "#3a1606",
    boardTitle: "Conference Standings",
    boardStyle: "table",
    pattern: "repeating-linear-gradient(90deg, #ea580c 0 18px, #14162b 18px 20px)",
    playerWord: "Player",
  },
  moto: {
    ink: "#0b1a3a",
    boardTitle: "Riders' Championship",
    boardStyle: "tower",
    pattern: "repeating-linear-gradient(-45deg, #1d4ed8 0 10px, #facc15 10px 20px)",
    playerWord: "Rider",
  },
  esports: {
    ink: "#1a0b33",
    boardTitle: "Ranked Ladder",
    boardStyle: "ladder",
    pattern: "linear-gradient(90deg, #7c3aed, #ec4899, #22d3ee, #7c3aed)",
    playerWord: "Player",
  },
  classic: {
    ink: "#0b2e2a",
    boardTitle: "Merit List",
    boardStyle: "list",
    pattern: "linear-gradient(90deg, #0f766e, #f59e0b)",
    playerWord: "Scholar",
  },
};

const BASE: Array<Omit<Theme, keyof (typeof LOOK)[string]>> = [
  {
    id: "formula",
    name: "Formula League",
    emoji: "🏎️",
    tagline: "Climb the grid from karting to F1.",
    accent: "#e10600",
    accentSoft: "#fde8e7",
    tiers: [
      { name: "Karting", color: "#9ca3af" },
      { name: "F4", color: "#60a5fa" },
      { name: "F3", color: "#34d399" },
      { name: "F2", color: "#f59e0b" },
      { name: "F1", color: "#e10600" },
    ],
    position: (n) => `P${n}`,
    pointsLabel: "Championship pts",
    promoVerb: "Promoted to",
  },
  {
    id: "football",
    name: "Football League",
    emoji: "⚽",
    tagline: "From Sunday league to the top division.",
    accent: "#15803d",
    accentSoft: "#e3f5e9",
    tiers: [
      { name: "Sunday League", color: "#9ca3af" },
      { name: "League Two", color: "#60a5fa" },
      { name: "League One", color: "#34d399" },
      { name: "Championship", color: "#f59e0b" },
      { name: "Premier Division", color: "#7c3aed" },
    ],
    position: (n) => `#${n}`,
    pointsLabel: "League pts",
    promoVerb: "Promoted to",
  },
  {
    id: "hoops",
    name: "Hoops League",
    emoji: "🏀",
    tagline: "Rookie to MVP, one assignment at a time.",
    accent: "#ea580c",
    accentSoft: "#fdeee4",
    tiers: [
      { name: "Rookie", color: "#9ca3af" },
      { name: "Rotation", color: "#60a5fa" },
      { name: "Starter", color: "#34d399" },
      { name: "All-Star", color: "#f59e0b" },
      { name: "MVP", color: "#ea580c" },
    ],
    position: (n) => `#${n}`,
    pointsLabel: "Season pts",
    promoVerb: "Moved up to",
  },
  {
    id: "moto",
    name: "Moto League",
    emoji: "🏍️",
    tagline: "Rookies Cup to the premier class.",
    accent: "#1d4ed8",
    accentSoft: "#e5ecfd",
    tiers: [
      { name: "Rookies Cup", color: "#9ca3af" },
      { name: "Moto3", color: "#60a5fa" },
      { name: "Moto2", color: "#34d399" },
      { name: "Premier Class", color: "#f59e0b" },
      { name: "Champion", color: "#1d4ed8" },
    ],
    position: (n) => `P${n}`,
    pointsLabel: "Riders pts",
    promoVerb: "Promoted to",
  },
  {
    id: "esports",
    name: "Esports Ranks",
    emoji: "🎮",
    tagline: "Silver to Conqueror. GG.",
    accent: "#7c3aed",
    accentSoft: "#efe7fd",
    tiers: [
      { name: "Silver", color: "#9ca3af" },
      { name: "Gold", color: "#f59e0b" },
      { name: "Platinum", color: "#14b8a6" },
      { name: "Diamond", color: "#60a5fa" },
      { name: "Conqueror", color: "#7c3aed" },
    ],
    position: (n) => `#${n}`,
    pointsLabel: "Rank pts",
    promoVerb: "Ranked up to",
  },
  {
    id: "classic",
    name: "Classic Scholar",
    emoji: "📚",
    tagline: "No games, just growth.",
    accent: "#0f766e",
    accentSoft: "#e0f2ef",
    tiers: [
      { name: "Explorer", color: "#9ca3af" },
      { name: "Achiever", color: "#60a5fa" },
      { name: "Scholar", color: "#34d399" },
      { name: "Honors", color: "#f59e0b" },
      { name: "Distinction", color: "#0f766e" },
    ],
    position: (n) => `#${n}`,
    pointsLabel: "Merit pts",
    promoVerb: "Reached",
  },
];

export const THEMES: Theme[] = BASE.map((t) => ({ ...t, ...LOOK[t.id] }) as Theme);

/** CSS variables that re-skin the whole interface for a theme. */
export function themeVars(t: Theme): CSSProperties {
  return {
    "--brand": t.accent,
    "--brand-soft": t.accentSoft,
    "--brand-ink": t.ink,
    "--page": `color-mix(in srgb, ${t.accentSoft} 55%, #f6f7fb)`,
  } as CSSProperties;
}

export function getTheme(id: string | undefined): Theme {
  return THEMES.find((t) => t.id === id) ?? THEMES[0];
}

export function tierIndex(rating: number): number {
  let idx = 0;
  TIER_THRESHOLDS.forEach((t, i) => {
    if (rating >= t) idx = i;
  });
  return idx;
}

export function tierProgress(rating: number): { idx: number; pct: number; toNext: number | null } {
  const idx = tierIndex(rating);
  const lo = TIER_THRESHOLDS[idx];
  const hi = TIER_THRESHOLDS[idx + 1];
  if (hi === undefined) return { idx, pct: 100, toNext: null };
  return { idx, pct: Math.round(((rating - lo) / (hi - lo)) * 100), toNext: Math.ceil(hi - rating) };
}
