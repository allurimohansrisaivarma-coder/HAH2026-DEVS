import Link from "next/link";
import { RankCard } from "@/components/RankCard";
import { Shell } from "@/components/Shell";
import { readDB } from "@/lib/db";
import { dueIn, fmtDate, pct, themeFor } from "@/lib/format";
import { computeStandings, movementFor } from "@/lib/points";
import { getTheme } from "@/lib/themes";
import { requireUser } from "@/lib/session";

const TONE = {
  late: "bg-gray-100 text-gray-500",
  urgent: "bg-red-100 text-red-700",
  soon: "bg-amber-100 text-amber-700",
  later: "bg-emerald-100 text-emerald-700",
};

export default async function StudentHome() {
  const me = await requireUser("student");
  const db = readDB();
  const theme = getTheme(me.themeId);
  const courses = db.courses.filter((c) => me.courseIds.includes(c.id));
  const mySubs = db.submissions.filter((s) => s.studentId === me.id);

  const upcoming = db.assignments
    .filter((a) => me.courseIds.includes(a.courseId) && new Date(a.deadline).getTime() > Date.now())
    .filter((a) => !mySubs.some((s) => s.assignmentId === a.id))
    .sort((a, b) => a.deadline.localeCompare(b.deadline));

  const recent = mySubs
    .filter((s) => s.status === "published" && s.final)
    .sort((a, b) => b.final!.publishedAt.localeCompare(a.final!.publishedAt))
    .slice(0, 4);

  return (
    <Shell user={me} active="/student">
      <div className="mb-5">
        <h1 className="font-display rise text-2xl font-bold sm:text-3xl">
          Hey {me.name.split(" ")[0]} <span className="pop inline-block">{theme.emoji}</span>
        </h1>
        <p className="text-sm text-muted">
          {me.grade} · Term 1 · 2026–27 · <span className="font-semibold text-brand">{theme.name}</span>
        </p>
      </div>

      <div className="grid gap-5 lg:grid-cols-3">
        <div className="space-y-5 lg:col-span-2">
          <RankCard theme={theme} movement={movementFor(db, me.id)} scope="Overall season" />

          <section>
            <div className="mb-3 flex items-center justify-between">
              <h2 className="font-display text-lg font-bold">My courses</h2>
              <span className="text-xs text-muted">{courses.length} enrolled</span>
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              {courses.map((c) => {
                const t = themeFor(me, c);
                const row = computeStandings(db, c.id).find((r) => r.student.id === me.id);
                const teacher = db.users.find((u) => u.id === c.teacherId);
                const next = upcoming.find((a) => a.courseId === c.id);
                return (
                  <Link key={c.id} href={`/student/courses/${c.id}`} className="card group p-4 lift">
                    <div className="flex items-start gap-3">
                      <span className="grid h-11 w-11 place-items-center rounded-xl text-xl" style={{ background: `${c.color}18` }}>
                        {c.icon}
                      </span>
                      <div className="min-w-0 flex-1">
                        <div className="font-semibold">{c.name}</div>
                        <div className="text-xs text-muted">
                          {c.code} · {c.section} · {teacher?.name}
                        </div>
                      </div>
                      {row && (
                        <span className="font-display text-xl font-bold" style={{ color: t.accent }}>
                          {t.position(row.position)}
                        </span>
                      )}
                    </div>
                    <div className="mt-3 flex flex-wrap items-center gap-2">
                      {row && (
                        <span className="chip" style={{ background: t.accentSoft, color: t.accent }}>
                          {t.emoji} {t.tiers[row.tierIdx].name}
                        </span>
                      )}
                      {c.themeMode === "fixed" && <span className="chip bg-gray-100 text-gray-600">Class theme</span>}
                      {next && <span className={`chip ${TONE[dueIn(next.deadline).tone]}`}>{dueIn(next.deadline).label}</span>}
                    </div>
                  </Link>
                );
              })}
            </div>
          </section>
        </div>

        <div className="space-y-5">
          <section className="card p-4">
            <div className="mb-2 flex items-center justify-between">
              <h2 className="font-display font-bold">⏰ Up next</h2>
              <Link href="/student/deadlines" className="text-xs font-semibold text-brand">
                All deadlines →
              </Link>
            </div>
            <ul className="divide-y divide-line">
              {upcoming.slice(0, 4).map((a) => {
                const c = db.courses.find((x) => x.id === a.courseId)!;
                const d = dueIn(a.deadline);
                return (
                  <li key={a.id}>
                    <Link href={`/student/assignments/${a.id}`} className="flex items-center gap-3 py-2.5">
                      <span className="text-lg">{c.icon}</span>
                      <div className="min-w-0 flex-1">
                        <div className="truncate text-sm font-semibold">{a.title}</div>
                        <div className="text-xs text-muted">{c.name} · {fmtDate(a.deadline)}</div>
                      </div>
                      <span className={`chip ${TONE[d.tone]}`}>{d.label.replace("Due in ", "")}</span>
                    </Link>
                  </li>
                );
              })}
              {!upcoming.length && <li className="py-3 text-sm text-muted">All caught up 🎉</li>}
            </ul>
          </section>

          <section className="card p-4">
            <h2 className="font-display mb-2 font-bold">📝 Recent grades</h2>
            <ul className="divide-y divide-line">
              {recent.map((s) => {
                const a = db.assignments.find((x) => x.id === s.assignmentId)!;
                const c = db.courses.find((x) => x.id === a.courseId)!;
                const isNew = Date.now() - new Date(s.final!.publishedAt).getTime() < 24 * 3_600_000;
                return (
                  <li key={s.id}>
                    <Link href={`/student/assignments/${a.id}`} className="flex items-center gap-3 py-2.5">
                      <span className="text-lg">{c.icon}</span>
                      <div className="min-w-0 flex-1">
                        <div className="truncate text-sm font-semibold">
                          {a.title} {isNew && <span className="chip ml-1 bg-brand text-white">NEW</span>}
                        </div>
                        <div className="text-xs text-muted">{c.name}</div>
                      </div>
                      <span className="font-display font-bold">{pct(s.final!.total, s.final!.max)}%</span>
                    </Link>
                  </li>
                );
              })}
            </ul>
          </section>
        </div>
      </div>
    </Shell>
  );
}
