import Link from "next/link";
import { notFound } from "next/navigation";
import { Shell } from "@/components/Shell";
import { readDB } from "@/lib/db";
import { fmtDate, pct } from "@/lib/format";
import { requireUser } from "@/lib/session";

export default async function TeacherAssignment({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ published?: string }> }) {
  const { id } = await params;
  const { published } = await searchParams;
  const me = await requireUser("teacher");
  const db = readDB();
  const a = db.assignments.find((x) => x.id === id);
  const course = a && db.courses.find((c) => c.id === a.courseId && c.teacherId === me.id);
  if (!a || !course) notFound();
  const students = db.users.filter((u) => u.role === "student" && u.courseIds.includes(course.id));
  const subs = db.submissions.filter((s) => s.assignmentId === a.id);
  const publishedStudent = published && db.users.find((u) => u.id === subs.find((s) => s.id === published)?.studentId);

  return (
    <Shell user={me}>
      <Link href={`/teacher/courses/${course.id}`} className="text-sm font-semibold text-muted">
        ← {course.name} · {course.section}
      </Link>
      {publishedStudent && (
        <div className="rise mt-3 rounded-xl bg-emerald-50 px-4 py-3 text-sm font-semibold text-emerald-800">
          ✅ Grade published to {publishedStudent.name}. Their rank has been updated.
        </div>
      )}
      <div className="mt-3 grid gap-5 lg:grid-cols-3">
        <div className="card p-5 lg:col-span-2">
          <h1 className="font-display text-2xl font-bold">{a.title}</h1>
          <p className="mt-1 text-sm text-gray-700">{a.description}</p>
          <p className="mt-2 text-xs text-muted">
            Due {fmtDate(a.deadline)} · {subs.length}/{students.length} submitted {a.aiGrading && "· ✨ AI-assisted grading on"}
          </p>
          <table className="mt-5 w-full text-sm">
            <thead>
              <tr className="border-b border-line text-left text-xs uppercase tracking-wider text-muted">
                <th className="py-2">Student</th>
                <th className="hidden py-2 sm:table-cell">Submitted</th>
                <th className="py-2">Status</th>
                <th className="py-2 text-right">Score</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {students.map((st) => {
                const s = subs.find((x) => x.studentId === st.id);
                const late = s && new Date(s.submittedAt) > new Date(a.deadline);
                return (
                  <tr key={st.id} className="hover:bg-gray-50">
                    <td className="py-2.5">
                      {s ? (
                        <Link href={`/teacher/review/${s.id}`} className="font-semibold text-brand">
                          {st.name}
                        </Link>
                      ) : (
                        <span className="text-muted">{st.name}</span>
                      )}
                    </td>
                    <td className="hidden py-2.5 text-muted sm:table-cell">
                      {s ? fmtDate(s.submittedAt) : "—"} {late && <span className="chip bg-red-100 text-red-700">Late</span>}
                    </td>
                    <td className="py-2.5">
                      {!s ? (
                        <span className="chip bg-gray-100 text-gray-500">Not submitted</span>
                      ) : s.status === "published" ? (
                        <span className="chip bg-emerald-100 text-emerald-700">Published{s.appeal?.status === "open" && " · appeal"}</span>
                      ) : s.status === "ai_graded" ? (
                        <span className="chip bg-brand-soft text-brand">AI draft ready</span>
                      ) : (
                        <span className="chip bg-amber-100 text-amber-700">To grade</span>
                      )}
                    </td>
                    <td className="py-2.5 text-right font-semibold">{s?.final ? `${pct(s.final.total, s.final.max)}%` : s?.aiResult ? `${s.aiResult.total}/${s.aiResult.max}*` : "—"}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
          <p className="mt-2 text-[11px] text-muted">* AI draft, not yet published</p>
        </div>
        <aside className="card h-fit p-5">
          <h2 className="font-display font-bold">Rubric</h2>
          <ul className="mt-3 space-y-3">
            {a.rubric.map((c) => (
              <li key={c.id}>
                <div className="text-sm font-semibold">
                  {c.name} <span className="text-muted">({c.maxScore})</span>
                </div>
                <div className="text-xs text-muted">{c.description}</div>
              </li>
            ))}
          </ul>
        </aside>
      </div>
    </Shell>
  );
}
