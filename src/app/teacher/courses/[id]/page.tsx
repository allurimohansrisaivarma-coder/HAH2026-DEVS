import Link from "next/link";
import { notFound } from "next/navigation";
import { setCourseTheme, updateMaterials } from "@/app/actions";
import { Leaderboard } from "@/components/Leaderboard";
import { Shell } from "@/components/Shell";
import { SubmitButton } from "@/components/SubmitButton";
import { readDB } from "@/lib/db";
import { fmtDate } from "@/lib/format";
import { computeStandings } from "@/lib/points";
import { requireUser } from "@/lib/session";
import { getTheme, THEMES } from "@/lib/themes";

export default async function TeacherCourse({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const me = await requireUser("teacher");
  const db = readDB();
  const course = db.courses.find((c) => c.id === id && c.teacherId === me.id);
  if (!course) notFound();
  const assignments = db.assignments.filter((a) => a.courseId === course.id).sort((a, b) => b.deadline.localeCompare(a.deadline));
  const students = db.users.filter((u) => u.role === "student" && u.courseIds.includes(course.id));
  const theme = getTheme(course.fixedThemeId ?? "classic");

  return (
    <Shell user={me}>
      <Link href="/teacher" className="text-sm font-semibold text-muted">
        ← Home
      </Link>
      <div className="mt-2 flex items-center gap-3">
        <span className="grid h-12 w-12 place-items-center rounded-2xl text-2xl" style={{ background: `${course.color}18` }}>
          {course.icon}
        </span>
        <div>
          <h1 className="font-display text-2xl font-bold">
            {course.name} · {course.section}
          </h1>
          <p className="text-sm text-muted">
            {course.code} · {students.length} students · {course.term}
          </p>
        </div>
        <Link href={`/teacher/assignments/new?course=${course.id}`} className="btn btn-primary ml-auto">
          ➕ Assignment
        </Link>
      </div>

      <div className="mt-5 grid gap-5 lg:grid-cols-3">
        <div className="space-y-5 lg:col-span-2">
          <section className="card divide-y divide-line">
            {assignments.map((a) => {
              const subs = db.submissions.filter((s) => s.assignmentId === a.id);
              const pending = subs.filter((s) => s.status !== "published").length;
              return (
                <Link key={a.id} href={`/teacher/assignments/${a.id}`} className="flex items-center gap-3 px-4 py-3 hover:bg-gray-50">
                  <div className="min-w-0 flex-1">
                    <div className="truncate text-sm font-semibold">{a.title}</div>
                    <div className="text-xs text-muted">
                      Due {fmtDate(a.deadline)} · {subs.length}/{students.length} submitted {a.aiGrading && "· ✨ AI"}
                    </div>
                  </div>
                  {pending > 0 ? <span className="chip bg-brand-soft text-brand">{pending} to review</span> : <span className="chip bg-gray-100 text-gray-500">Up to date</span>}
                </Link>
              );
            })}
          </section>

          <form action={updateMaterials} className="card p-5">
            <input type="hidden" name="courseId" value={course.id} />
            <h2 className="font-display font-bold">Course materials (Google Drive folders)</h2>
            <p className="text-xs text-muted">Paste a shared Drive folder link for each category. Students open them straight in Drive.</p>
            <div className="mt-3 grid gap-2">
              {course.materials.map((m) => (
                <label key={m.category} className="grid items-center gap-1 text-sm sm:grid-cols-[180px_1fr]">
                  <span className="font-semibold">{m.category}</span>
                  <input name={`url_${m.category}`} defaultValue={m.driveUrl} className="input" />
                </label>
              ))}
            </div>
            <div className="mt-3">
              <SubmitButton className="btn btn-ghost">Save links</SubmitButton>
            </div>
          </form>
        </div>

        <div className="space-y-5">
          <form action={setCourseTheme} className="card p-5">
            <input type="hidden" name="courseId" value={course.id} />
            <h2 className="font-display font-bold">Class theme</h2>
            <p className="text-xs text-muted">Let each student pick their league, or set one theme for the whole class.</p>
            <div className="mt-3 space-y-2 text-sm">
              <label className="flex items-center gap-2">
                <input type="radio" name="mode" value="student" defaultChecked={course.themeMode === "student"} /> Students choose
              </label>
              <label className="flex items-center gap-2">
                <input type="radio" name="mode" value="fixed" defaultChecked={course.themeMode === "fixed"} /> One theme for everyone:
              </label>
              <select name="themeId" defaultValue={course.fixedThemeId ?? "formula"} className="input">
                {THEMES.map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.emoji} {t.name}
                  </option>
                ))}
              </select>
            </div>
            <div className="mt-3">
              <SubmitButton className="btn btn-ghost w-full">Save theme</SubmitButton>
            </div>
          </form>

          <section className="card overflow-hidden">
            <div className="border-b border-line px-4 py-3">
              <h2 className="font-display font-bold">Class standings</h2>
              <p className="text-xs text-muted">Teacher view: real names (students only see nicknames)</p>
            </div>
            <Leaderboard rows={computeStandings(db, course.id)} theme={theme} teacherView />
          </section>
        </div>
      </div>
    </Shell>
  );
}
