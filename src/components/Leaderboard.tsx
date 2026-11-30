import type { Standing } from "@/lib/points";
import type { Theme } from "@/lib/themes";

export function Leaderboard({ rows, theme, meId, limit, teacherView }: { rows: Standing[]; theme: Theme; meId?: string; limit?: number; teacherView?: boolean }) {
  const shown = limit ? rows.slice(0, limit) : rows;
  const meRow = rows.find((r) => r.student.id === meId);
  const list = meRow && limit && !shown.includes(meRow) ? [...shown, meRow] : shown;

  return (
    <ol className="divide-y divide-line">
      {list.map((r) => {
        const me = r.student.id === meId;
        const hidden = !teacherView && !r.student.showOnLeaderboard && !me;
        const tier = theme.tiers[r.tierIdx];
        return (
          <li
            key={r.student.id}
            className={`flex items-center gap-3 px-4 py-3 ${me ? "bg-brand-soft/60" : ""}`}
          >
            <span
              className="font-display w-12 shrink-0 text-center text-lg font-bold"
              style={{ color: r.position <= 3 ? theme.accent : undefined }}
            >
              {theme.position(r.position)}
            </span>
            <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-gray-100 text-lg">
              {hidden ? "🕶️" : r.student.avatar}
            </span>
            <div className="min-w-0 flex-1">
              <div className="truncate text-sm font-semibold">
                {hidden ? "Private player" : teacherView ? r.student.name : r.student.nickname}
                {teacherView && !r.student.showOnLeaderboard && <span className="ml-2 text-xs font-normal text-muted">(hidden from class)</span>}
                {me && <span className="ml-2 text-xs font-bold text-brand">YOU</span>}
              </div>
              <span className="chip mt-0.5" style={{ background: `${tier.color}22`, color: tier.color }}>
                {tier.name}
              </span>
            </div>
            <div className="text-right">
              <div className="font-display text-lg font-bold">{r.seasonPts}</div>
              <div className="text-[11px] text-muted">{theme.pointsLabel}</div>
            </div>
          </li>
        );
      })}
    </ol>
  );
}
