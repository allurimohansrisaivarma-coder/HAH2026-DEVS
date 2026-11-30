import type { Movement } from "@/lib/points";
import { tierProgress, type Theme } from "@/lib/themes";
import { Confetti, CountUp } from "./Fx";

export function RankCard({ theme, movement, scope }: { theme: Theme; movement?: Movement; scope: string }) {
  if (!movement) return null;
  const { now, before, promoted, positionsGained } = movement;
  const tier = theme.tiers[now.tierIdx];
  const next = theme.tiers[now.tierIdx + 1];
  const prog = tierProgress(now.rating);
  const overall = Math.min(100, ((now.tierIdx + prog.pct / 100) / (theme.tiers.length - 1)) * 100);

  return (
    <div
      className="rise relative overflow-hidden rounded-2xl p-5 text-white shadow-lg sm:p-6"
      style={{ background: `linear-gradient(135deg, ${theme.accent} 0%, ${theme.ink} 110%)`, boxShadow: `0 18px 40px -20px ${theme.accent}` }}
    >
      {promoted && <Confetti colors={[theme.accent, "#ffffff", ...theme.tiers.map((t) => t.color)]} />}
      <div className="grid-stripes pointer-events-none absolute inset-0" />
      <div className="shimmer pointer-events-none absolute inset-0" />
      <div className="pointer-events-none absolute -right-6 -top-8 select-none text-[120px] leading-none opacity-15 sm:text-[160px]">{theme.emoji}</div>

      <div className="relative flex items-start justify-between gap-3">
        <div className="min-w-0">
          <div className="truncate text-[11px] font-semibold uppercase tracking-widest text-white/75 sm:text-xs">
            {theme.emoji} {theme.name} · {scope}
          </div>
          <div className="font-display pop mt-2 text-3xl font-bold leading-tight sm:text-5xl">{tier.name}</div>
          <div className="mt-1 text-xs text-white/80 sm:text-sm">
            {next ? `${prog.toNext} rating pts to ${next.name}` : "Top tier reached 🎉"}
          </div>
        </div>
        <div className="shrink-0 text-right">
          <div className="font-display pop text-4xl font-bold leading-none sm:text-6xl">{theme.position(now.position)}</div>
          <div className="mt-1 text-xs text-white/80 sm:text-sm">
            <CountUp value={now.seasonPts} /> {theme.pointsLabel}
          </div>
        </div>
      </div>

      {before && positionsGained !== 0 && (
        <div className={`chip pop relative mt-3 ${positionsGained > 0 ? "bg-white text-emerald-700" : "bg-white/20 text-white"}`}>
          {positionsGained > 0 ? "▲" : "▼"} {Math.abs(positionsGained)} place{Math.abs(positionsGained) > 1 ? "s" : ""} since yesterday (was{" "}
          {theme.position(before.position)})
        </div>
      )}

      <div className="relative mt-5">
        <div className="flex justify-between text-[10px] font-semibold uppercase tracking-wider text-white/70 sm:text-[11px]">
          {theme.tiers.map((t, i) => (
            <span key={t.name} className={`truncate ${i === now.tierIdx ? "text-white" : ""}`}>
              {t.name}
            </span>
          ))}
        </div>
        <div className="relative mt-2 h-2.5 overflow-hidden rounded-full bg-white/20">
          <div className="fill h-full rounded-full bg-white" style={{ width: `${overall}%` }} />
        </div>
      </div>

      {promoted && before && (
        <div className="pop relative mt-4 rounded-xl bg-white/15 px-4 py-3 text-sm font-semibold backdrop-blur">
          🎉 {theme.promoVerb} {tier.name}! Up from {theme.tiers[before.tierIdx].name}.
        </div>
      )}
    </div>
  );
}
