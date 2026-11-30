import type { Standing } from "@/lib/points";
import type { Theme } from "@/lib/themes";

type Props = { rows: Standing[]; theme: Theme; meId?: string; limit?: number; teacherView?: boolean; compact?: boolean };

function initials(name: string) {
  return name
    .replace(/^(Ms|Mr|Mrs|Dr)\.\s*/, "")
    .split(/\s+/)
    .map((p) => p[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();
}

function label(r: Standing, meId?: string, teacherView?: boolean) {
  const me = r.student.id === meId;
  const hidden = !teacherView && !r.student.showOnLeaderboard && !me;
  return {
    me,
    hidden,
    name: hidden ? "Private player" : teacherView ? r.student.name : r.student.nickname,
    badge: hidden ? "🕶" : initials(teacherView ? r.student.name : r.student.nickname.replace(/([a-z])([A-Z])/g, "$1 $2")),
  };
}

/**
 * Standings rendered in the visual language of the viewer's league:
 * timing tower (Formula / Moto), league table (Football / Hoops),
 * neon ranked ladder (Esports) or a calm merit list (Classic).
 */
export function Leaderboard(props: Props) {
  const { rows, limit, meId } = props;
  const shown = limit ? rows.slice(0, limit) : rows;
  const meRow = rows.find((r) => r.student.id === meId);
  const list = meRow && limit && !shown.includes(meRow) ? [...shown, meRow] : shown;
  const style = props.theme.boardStyle;
  if (style === "tower") return <Tower {...props} list={list} />;
  if (style === "table") return <Table {...props} list={list} />;
  if (style === "ladder") return <Ladder {...props} list={list} />;
  return <List {...props} list={list} />;
}

function Tower({ list, rows, theme, meId, teacherView }: Props & { list: Standing[] }) {
  const leader = rows[0]?.seasonPts ?? 0;
  return (
    <ol className="space-y-1 p-2" style={{ background: theme.ink }}>
      {list.map((r, i) => {
        const l = label(r, meId, teacherView);
        const tier = theme.tiers[r.tierIdx];
        return (
          <li
            key={r.student.id}
            className={`rise flex items-center gap-2 rounded-md px-2 py-2 text-white transition hover:bg-white/10 ${l.me ? "bg-white/15 ring-1 ring-white/40" : "bg-white/[0.04]"}`}
            style={{ animationDelay: `${i * 40}ms` }}
          >
            <span className="mono-digits w-9 shrink-0 rounded bg-white/90 py-0.5 text-center text-sm font-bold" style={{ color: theme.ink }}>
              {r.position}
            </span>
            <span className="h-6 w-1 shrink-0 rounded-full" style={{ background: tier.color }} />
            <div className="min-w-0 flex-1">
              <div className="truncate text-sm font-bold uppercase tracking-wide">
                {l.name} {l.me && <span className="ml-1 rounded px-1 text-[10px]" style={{ background: theme.accent }}>YOU</span>}
              </div>
              <div className="text-[11px] text-white/60">{tier.name}</div>
            </div>
            <div className="mono-digits text-right text-sm">
              <div className="font-bold">{r.seasonPts}</div>
              <div className="text-[11px] text-white/50">{r.position === 1 ? "LEADER" : `−${leader - r.seasonPts}`}</div>
            </div>
          </li>
        );
      })}
    </ol>
  );
}

function Table({ list, theme, meId, teacherView }: Props & { list: Standing[] }) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full text-sm">
        <thead>
          <tr className="text-left text-[11px] font-bold uppercase tracking-wider text-white" style={{ background: theme.ink }}>
            <th className="w-12 px-3 py-2">Pos</th>
            <th className="px-2 py-2">{theme.playerWord}</th>
            <th className="hidden px-2 py-2 sm:table-cell">Division</th>
            <th className="px-2 py-2 text-center">GP</th>
            <th className="px-3 py-2 text-right">Pts</th>
          </tr>
        </thead>
        <tbody>
          {list.map((r, i) => {
            const l = label(r, meId, teacherView);
            const tier = theme.tiers[r.tierIdx];
            const zone = r.position <= 3;
            return (
              <tr
                key={r.student.id}
                className={`rise border-b border-line transition hover:bg-brand-soft/60 ${l.me ? "bg-brand-soft" : i % 2 ? "bg-gray-50/60" : "bg-white"}`}
                style={{ animationDelay: `${i * 35}ms`, boxShadow: zone ? `inset 4px 0 0 ${theme.accent}` : undefined }}
              >
                <td className="mono-digits px-3 py-2.5 font-bold" style={{ color: zone ? theme.accent : undefined }}>
                  {r.position}
                </td>
                <td className="px-2 py-2.5">
                  <div className="flex items-center gap-2">
                    <span className="grid h-7 w-7 shrink-0 place-items-center rounded-full text-[11px] font-bold text-white" style={{ background: tier.color }}>
                      {l.badge}
                    </span>
                    <span className="truncate font-semibold">
                      {l.name} {l.me && <span className="text-xs font-bold text-brand">(you)</span>}
                    </span>
                  </div>
                </td>
                <td className="hidden px-2 py-2.5 sm:table-cell">
                  <span className="chip" style={{ background: `${tier.color}22`, color: tier.color }}>
                    {tier.name}
                  </span>
                </td>
                <td className="mono-digits px-2 py-2.5 text-center text-muted">{r.graded}</td>
                <td className="mono-digits px-3 py-2.5 text-right font-bold">{r.seasonPts}</td>
              </tr>
            );
          })}
        </tbody>
      </table>
      <p className="px-3 py-2 text-[11px] text-muted">
        <span className="mr-1 inline-block h-2.5 w-2.5 rounded-sm align-middle" style={{ background: theme.accent }} /> Top 3: promotion zone · GP = graded pieces
      </p>
    </div>
  );
}

function Ladder({ list, theme, meId, teacherView }: Props & { list: Standing[] }) {
  return (
    <ol className="space-y-2 p-3" style={{ background: `radial-gradient(ellipse at top, #3b1a73, ${theme.ink} 70%)` }}>
      {list.map((r, i) => {
        const l = label(r, meId, teacherView);
        const tier = theme.tiers[r.tierIdx];
        return (
          <li
            key={r.student.id}
            className={`rise flex items-center gap-3 rounded-xl border px-3 py-2.5 text-white backdrop-blur transition hover:scale-[1.01] ${l.me ? "border-fuchsia-400/70 bg-fuchsia-500/15" : "border-white/10 bg-white/5"}`}
            style={{ animationDelay: `${i * 40}ms` }}
          >
            <span className="font-display neon w-10 shrink-0 text-center text-lg font-extrabold" style={{ color: r.position <= 3 ? "#f0abfc" : "#a5b4fc" }}>
              #{r.position}
            </span>
            <span
              className="grid h-9 w-9 shrink-0 place-items-center text-[11px] font-black text-white"
              style={{ background: tier.color, clipPath: "polygon(25% 5%, 75% 5%, 100% 50%, 75% 95%, 25% 95%, 0 50%)", filter: `drop-shadow(0 0 6px ${tier.color})` }}
            >
              {l.badge}
            </span>
            <div className="min-w-0 flex-1">
              <div className="truncate text-sm font-bold">
                {l.name} {l.me && <span className="ml-1 rounded bg-fuchsia-500 px-1 text-[10px]">YOU</span>}
              </div>
              <div className="text-[11px] font-semibold uppercase tracking-widest" style={{ color: tier.color }}>
                {tier.name}
              </div>
            </div>
            <div className="text-right">
              <div className="font-display text-lg font-bold">{r.seasonPts}</div>
              <div className="text-[10px] uppercase tracking-wider text-white/50">RP</div>
            </div>
          </li>
        );
      })}
    </ol>
  );
}

function List({ list, theme, meId, teacherView }: Props & { list: Standing[] }) {
  return (
    <ol className="divide-y divide-line">
      {list.map((r, i) => {
        const l = label(r, meId, teacherView);
        const tier = theme.tiers[r.tierIdx];
        return (
          <li key={r.student.id} className={`rise flex items-center gap-3 px-4 py-3 transition hover:bg-brand-soft/50 ${l.me ? "bg-brand-soft/70" : ""}`} style={{ animationDelay: `${i * 35}ms` }}>
            <span className="font-display w-10 shrink-0 text-center text-lg font-bold" style={{ color: r.position <= 3 ? theme.accent : undefined }}>
              {theme.position(r.position)}
            </span>
            <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full text-xs font-bold text-white" style={{ background: tier.color }}>
              {l.badge}
            </span>
            <div className="min-w-0 flex-1">
              <div className="truncate text-sm font-semibold">
                {l.name} {l.me && <span className="ml-1 text-xs font-bold text-brand">YOU</span>}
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
