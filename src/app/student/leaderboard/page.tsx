import Link from "next/link";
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

  return (
    <Shell user={me} active="/student/leaderboard">
      <h1 className="font-display text-2xl font-bold">
        {theme.emoji} Standings
      </h1>
      <p className="text-sm text-muted">Shown in your league’s style. Classmates see their own theme.</p>
      <div className="mt-4 flex gap-2 overflow-x-auto pb-1">
        <Link href="/student/leaderboard" className={`chip whitespace-nowrap px-3 py-1.5 ${!course ? "bg-brand text-white" : "bg-white text-muted border border-line"}`}>
          Overall
        </Link>
        {courses.map((c) => (
          <Link key={c.id} href={`/student/leaderboard?course=${c.id}`} className={`chip whitespace-nowrap px-3 py-1.5 ${course?.id === c.id ? "bg-brand text-white" : "bg-white text-muted border border-line"}`}>
            {c.icon} {c.name}
          </Link>
        ))}
      </div>

      <div className="mt-4 grid gap-5 lg:grid-cols-3">
        <div className="card overflow-hidden lg:col-span-2">
          <div className="flex items-end gap-3 p-5 text-white" style={{ background: `linear-gradient(135deg, ${theme.accent}, #14162b)` }}>
            {rows.slice(0, 3).map((r, i) => (
              <div key={r.student.id} className={`flex-1 rounded-xl bg-white/10 p-3 text-center ${i === 0 ? "order-2 pb-6" : i === 1 ? "order-1" : "order-3"}`}>
                <div className="text-2xl">{r.student.showOnLeaderboard || r.student.id === me.id ? r.student.avatar : "🕶️"}</div>
                <div className="truncate text-sm font-semibold">{r.student.showOnLeaderboard || r.student.id === me.id ? r.student.nickname : "Private"}</div>
                <div className="font-display text-2xl font-bold">{theme.position(r.position)}</div>
              </div>
            ))}
          </div>
          <Leaderboard rows={rows} theme={theme} meId={me.id} />
        </div>
        <div className="card h-fit p-5 text-sm">
          <h2 className="font-display font-bold">Tiers in {theme.name}</h2>
          <ol className="mt-3 space-y-2">
            {[...theme.tiers].reverse().map((t) => (
              <li key={t.name} className="flex items-center gap-2">
                <span className="h-3 w-3 rounded-full" style={{ background: t.color }} /> {t.name}
              </li>
            ))}
          </ol>
          <p className="mt-4 text-xs text-muted">Tier = your average points per assignment. Position = total season points.</p>
        </div>
      </div>
    </Shell>
  );
}
