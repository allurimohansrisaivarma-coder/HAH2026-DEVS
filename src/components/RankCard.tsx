import type { Movement } from "@/lib/points";
import { tierProgress, type Theme } from "@/lib/themes";

export function RankCard({ theme, movement, scope }: { theme: Theme; movement?: Movement; scope: string }) {
  if (!movement) return null;
  const { now, before, promoted, positionsGained } = movement;
  const tier = theme.tiers[now.tierIdx];
  const next = theme.tiers[now.tierIdx + 1];
  const prog = tierProgress(now.rating);

  return (
    <div
      className="rise relative overflow-hidden rounded-2xl p-5 text-white sm:p-6"
      style={{ background: `linear-gradient(135deg, ${theme.accent}, #14162b 120%)` }}
    >
      <div className="grid-stripes pointer-events-none absolute inset-0" />
      <div className="relative flex flex-wrap items-start justify-between gap-4">
        <div>
          <div className="text-xs font-semibold uppercase tracking-widest text-white/75">
            {theme.emoji} {theme.name} · {scope}
          </div>
          <div className="font-display mt-2 text-4xl font-bold sm:text-5xl">{tier.name}</div>
          <div className="mt-1 text-sm text-white/80">
            {next ? `${prog.toNext} rating pts to ${next.name}` : "Top tier reached 🎉"}
          </div>
        </div>
        <div className="text-right">
          <div className="font-display text-5xl font-bold leading-none sm:text-6xl">{theme.position(now.position)}</div>
          <div className="mt-1 text-sm text-white/80">
            {now.seasonPts} {theme.pointsLabel}
          </div>
          {before && positionsGained !== 0 && (
            <div className={`chip mt-2 ${positionsGained > 0 ? "bg-white text-emerald-700" : "bg-white/20 text-white"}`}>
              {positionsGained > 0 ? "▲" : "▼"} {Math.abs(positionsGained)} since yesterday ({theme.position(before.position)})
            </div>
          )}
        </div>
      </div>

      <div className="relative mt-5">
        <div className="flex justify-between text-[11px] font-semibold uppercase tracking-wider text-white/70">
          {theme.tiers.map((t, i) => (
            <span key={t.name} className={i === now.tierIdx ? "text-white" : ""}>
              {t.name}
            </span>
          ))}
        </div>
        <div className="mt-2 h-2.5 overflow-hidden rounded-full bg-white/20">
          <div
            className="h-full rounded-full bg-white"
            style={{ width: `${Math.min(100, ((now.tierIdx + prog.pct / 100) / (theme.tiers.length - 1)) * 100)}%` }}
          />
        </div>
      </div>

      {promoted && before && (
        <div className="rise relative mt-4 rounded-xl bg-white/15 px-4 py-3 text-sm font-semibold">
          🎉 {theme.promoVerb} {tier.name}! Up from {theme.tiers[before.tierIdx].name}.
        </div>
      )}
    </div>
  );
}
