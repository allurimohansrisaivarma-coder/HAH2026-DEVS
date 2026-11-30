import Link from "next/link";
import { CountUp } from "@/components/Fx";
import { Leaderboard } from "@/components/Leaderboard";
import { Shell } from "@/components/Shell";
import { readDB } from "@/lib/db";
import { themeFor } from "@/lib/format";
import { computeStandings } from "@/lib/points";
import { requireUser } from "@/lib/session";

export default async function Standings({ searchParams }: { searchParams: Promise<{ course?: string }> }) {
  const { course: courseId } = await searchParams;
  const me = await requireUser("student");
  const db = readDB();
  const courses = db.courses.filter((c) => me.courseIds.includes(c.id));
  const course = courses.find((c) => c.id === courseId);
  const theme = themeFor(me, course);
  const rows = computeStandings(db, course?.id);
  const mine = rows.find((r) => r.student.id === me.id);
  const podium = [rows[1], rows[0], rows[2]].filter(Boolean);
  const nameOf = (id: string, nick: string, show: boolean) => (show || id === me.id ? nick : "Private");

  return (
    <Shell user={me} active="/student/leaderboard" theme={theme}>
      <div
        className="rise relative overflow-hidden rounded-2xl p-5 text-white sm:p-7"
        style={{ background: `linear-gradient(135deg, ${theme.accent}, ${theme.ink} 85%)` }}
      >
        <div className="grid-stripes pointer-events-none absolute inset-0" />
        <div className="pointer-events-none absolute -right-4 -top-10 select-none text-[150px] leading-none opacity-15">{theme.emoji}</div>
        <div className="relative">
          <div className="text-xs font-semibold uppercase tracking-widest text-white/70">
            {theme.name} · {course ? course.name : "All courses"}
          </div>
          <h1 className="font-display mt-1 text-3xl font-bold sm:text-4xl">{theme.boardTitle}</h1>
          {mine && (
            <p className="mt-1 text-sm text-white/80">
              You’re <b className="text-white">{theme.position(mine.position)}</b> in <b className="text-white">{theme.tiers[mine.tierIdx].name}</b> with{" "}
              <CountUp value={mine.seasonPts} className="font-bold text-white" /> {theme.pointsLabel.toLowerCase()}
            </p>
          )}
        </div>

        <div className="relative mt-5 flex items-end justify-center gap-2 sm:gap-4">
          {podium.map((r) => {
            const first = r.position === 1;
            const tier = theme.tiers[r.tierIdx];
            const nm = nameOf(r.student.id, r.student.nickname, r.student.showOnLeaderboard);
            return (
              <div key={r.student.id} className={`pop flex w-24 flex-col items-center sm:w-32 ${first ? "" : "opacity-95"}`} style={{ animationDelay: first ? "0.15s" : "0s" }}>
                <span className="text-xl">{first ? "👑" : r.position === 2 ? "🥈" : "🥉"}</span>
                <span
                  className="mt-1 grid h-12 w-12 place-items-center rounded-full border-2 border-white/80 text-sm font-bold"
                  style={{ background: tier.color }}
                >
                  {nm === "Private" ? "🕶" : nm.slice(0, 2).toUpperCase()}
                </span>
                <span className="mt-1 max-w-full truncate text-xs font-semibold">{nm}</span>
                <div
                  className={`mt-2 flex w-full flex-col items-center justify-start rounded-t-xl bg-white/15 pt-2 backdrop-blur ${first ? "h-24" : r.position === 2 ? "h-16" : "h-12"}`}
                >
                  <span className="font-display text-2xl font-bold">{theme.position(r.position)}</span>
                  <span className="text-[10px] text-white/70">{r.seasonPts} pts</span>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      <div className="mt-4 flex gap-2 overflow-x-auto pb-1">
        <Link href="/student/leaderboard" className={`chip whitespace-nowrap px-3 py-1.5 transition ${!course ? "bg-brand text-white" : "border border-line bg-white text-muted hover:border-brand"}`}>
          Overall
        </Link>
        {courses.map((c) => (
          <Link
            key={c.id}
            href={`/student/leaderboard?course=${c.id}`}
            className={`chip whitespace-nowrap px-3 py-1.5 transition ${course?.id === c.id ? "bg-brand text-white" : "border border-line bg-white text-muted hover:border-brand"}`}
          >
            {c.icon} {c.name}
          </Link>
        ))}
      </div>

      <div className="mt-4 grid gap-5 lg:grid-cols-3">
        <div className="card overflow-hidden lg:col-span-2">
          <Leaderboard rows={rows} theme={theme} meId={me.id} />
        </div>
        <div className="space-y-5">
          <div className="card p-5 text-sm">
            <h2 className="font-display font-bold">
              {theme.emoji} Tiers in {theme.name}
            </h2>
            <ol className="mt-3 space-y-2">
              {[...theme.tiers].reverse().map((t, i) => {
                const idx = theme.tiers.length - 1 - i;
                const here = mine?.tierIdx === idx;
                return (
                  <li key={t.name} className={`flex items-center gap-2 rounded-lg px-2 py-1.5 ${here ? "bg-brand-soft font-semibold" : ""}`}>
                    <span className="h-3 w-3 rounded-full" style={{ background: t.color }} /> {t.name}
                    {here && <span className="ml-auto text-xs text-brand">you’re here</span>}
                  </li>
                );
              })}
            </ol>
            <p className="mt-4 text-xs text-muted">Tier = your average points per assignment. Position = total season points.</p>
          </div>
          {course?.themeMode === "fixed" && (
            <p className="text-xs text-muted">
              {theme.emoji} Your teacher set {theme.name} for this class.
            </p>
          )}
        </div>
      </div>
    </Shell>
  );
}
