import Link from "next/link";
import { notFound } from "next/navigation";
import { Leaderboard } from "@/components/Leaderboard";
import { RankCard } from "@/components/RankCard";
import { Shell } from "@/components/Shell";
import { readDB } from "@/lib/db";
import { dueIn, fmtDate, pct, themeFor } from "@/lib/format";
import { computeStandings, movementFor } from "@/lib/points";
import { requireUser } from "@/lib/session";

const FOLDER_ICON: Record<string, string> = {
  "Class notes": "🗒️",
  Slides: "📊",
  Assignments: "📝",
  "Course handout": "📘",
  "Previous year questions": "📚",
  Miscellaneous: "🗂️",
};

export default async function CoursePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const me = await requireUser("student");
  const db = readDB();
  const course = db.courses.find((c) => c.id === id && me.courseIds.includes(c.id));
  if (!course) notFound();
  const theme = themeFor(me, course);
  const teacher = db.users.find((u) => u.id === course.teacherId);
  const assignments = db.assignments
    .filter((a) => a.courseId === course.id)
    .sort((a, b) => b.deadline.localeCompare(a.deadline));

  return (
    <Shell user={me}>
      <Link href="/student" className="text-sm font-semibold text-muted">
        ← Home
      </Link>
      <div className="mt-2 flex flex-wrap items-center gap-3">
        <span className="grid h-12 w-12 place-items-center rounded-2xl text-2xl" style={{ background: `${course.color}18` }}>
          {course.icon}
        </span>
        <div>
          <h1 className="font-display text-2xl font-bold">{course.name}</h1>
          <p className="text-sm text-muted">
            {course.code} · Section {course.section} · {teacher?.name} · {course.term}
          </p>
        </div>
      </div>

      <div className="mt-5 grid gap-5 lg:grid-cols-3">
        <div className="space-y-5 lg:col-span-2">
          <RankCard theme={theme} movement={movementFor(db, me.id, course.id)} scope={course.name} />
          {course.themeMode === "fixed" && (
            <p className="-mt-2 text-xs text-muted">
              {theme.emoji} Your teacher set <b>{theme.name}</b> as the theme for this class.
            </p>
          )}

          <section>
            <h2 className="font-display mb-3 text-lg font-bold">Course materials</h2>
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
              {course.materials.map((m) => (
                <a key={m.category} href={m.driveUrl} target="_blank" rel="noreferrer" className="card p-4 transition hover:-translate-y-0.5 hover:shadow-md">
                  <div className="text-2xl">{FOLDER_ICON[m.category]}</div>
                  <div className="mt-2 text-sm font-semibold">{m.category}</div>
                  <div className="mt-0.5 flex items-center gap-1 text-xs text-muted">
                    <DriveIcon /> {m.count} files · Open in Drive ↗
                  </div>
                </a>
              ))}
            </div>
          </section>

          <section>
            <h2 className="font-display mb-3 text-lg font-bold">Assignments</h2>
            <div className="card divide-y divide-line">
              {assignments.map((a) => {
                const sub = db.submissions.find((s) => s.assignmentId === a.id && s.studentId === me.id);
                const d = dueIn(a.deadline);
                let status: [string, string];
                if (sub?.status === "published") status = [`${pct(sub.final!.total, sub.final!.max)}%`, "bg-emerald-100 text-emerald-700"];
                else if (sub) status = ["Submitted", "bg-blue-100 text-blue-700"];
                else if (d.tone === "late") status = ["Missed", "bg-gray-100 text-gray-500"];
                else status = [d.label, d.tone === "urgent" ? "bg-red-100 text-red-700" : "bg-amber-100 text-amber-700"];
                return (
                  <Link key={a.id} href={`/student/assignments/${a.id}`} className="flex items-center gap-3 px-4 py-3 hover:bg-gray-50">
                    <div className="min-w-0 flex-1">
                      <div className="truncate text-sm font-semibold">{a.title}</div>
                      <div className="text-xs text-muted">
                        Due {fmtDate(a.deadline)} {a.aiGrading && "· ✨ AI-assisted grading"}
                      </div>
                    </div>
                    <span className={`chip ${status[1]}`}>{status[0]}</span>
                  </Link>
                );
              })}
            </div>
          </section>
        </div>

        <section className="card h-fit overflow-hidden">
          <div className="border-b border-line px-4 py-3">
            <h2 className="font-display font-bold">
              {theme.emoji} Class standings
            </h2>
            <p className="text-xs text-muted">Nicknames only · opt-out in Profile</p>
          </div>
          <Leaderboard rows={computeStandings(db, course.id)} theme={theme} meId={me.id} />
        </section>
      </div>
    </Shell>
  );
}

function DriveIcon() {
  return (
    <svg width="12" height="12" viewBox="0 0 87.3 78" aria-hidden>
      <path d="m6.6 66.85 3.85 6.65c.8 1.4 1.95 2.5 3.3 3.3l13.75-23.8h-27.5c0 1.55.4 3.1 1.2 4.5z" fill="#0066da" />
      <path d="m43.65 25-13.75-23.8c-1.35.8-2.5 1.9-3.3 3.3l-25.4 44a9.06 9.06 0 0 0 -1.2 4.5h27.5z" fill="#00ac47" />
      <path d="m73.55 76.8c1.35-.8 2.5-1.9 3.3-3.3l1.6-2.75 7.65-13.25c.8-1.4 1.2-2.95 1.2-4.5h-27.5l5.85 11.5z" fill="#ea4335" />
      <path d="m43.65 25 13.75-23.8c-1.35-.8-2.9-1.2-4.5-1.2h-18.5c-1.6 0-3.15.45-4.5 1.2z" fill="#00832d" />
      <path d="m59.8 53h-32.3l-13.75 23.8c1.35.8 2.9 1.2 4.5 1.2h50.8c1.6 0 3.15-.45 4.5-1.2z" fill="#2684fc" />
      <path d="m73.4 26.5-12.7-22c-.8-1.4-1.95-2.5-3.3-3.3l-13.75 23.8 16.15 28h27.45c0-1.55-.4-3.1-1.2-4.5z" fill="#ffba00" />
    </svg>
  );
}
