import Link from "next/link";
import { notFound } from "next/navigation";
import { raiseAppeal } from "@/app/actions";
import { GradeBreakdown } from "@/components/GradeBreakdown";
import { RankCard } from "@/components/RankCard";
import { Shell } from "@/components/Shell";
import { SubmitButton } from "@/components/SubmitButton";
import { SubmitPanel } from "@/components/SubmitPanel";
import { readDB } from "@/lib/db";
import { dueIn, fmtDate, pct, themeFor } from "@/lib/format";
import { movementFor } from "@/lib/points";
import { requireUser } from "@/lib/session";

export default async function AssignmentPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const me = await requireUser("student");
  const db = readDB();
  const a = db.assignments.find((x) => x.id === id);
  const course = a && db.courses.find((c) => c.id === a.courseId && me.courseIds.includes(c.id));
  if (!a || !course) notFound();
  const theme = themeFor(me, course);
  const teacher = db.users.find((u) => u.id === course.teacherId);
  const sub = db.submissions.find((s) => s.assignmentId === a.id && s.studentId === me.id);
  const d = dueIn(a.deadline);
  const max = a.rubric.reduce((s, c) => s + c.maxScore, 0);
  const open = d.tone !== "late";

  return (
    <Shell user={me} theme={theme}>
      <Link href={`/student/courses/${course.id}`} className="text-sm font-semibold text-muted">
        ← {course.name}
      </Link>

      <div className="mt-3 grid gap-5 lg:grid-cols-5">
        <div className="space-y-5 lg:col-span-3">
          <div className="card p-5">
            <div className="flex flex-wrap items-center gap-2 text-xs">
              <span className="chip" style={{ background: `${course.color}18`, color: course.color }}>
                {course.icon} {course.code}
              </span>
              <span className={`chip ${open ? "bg-amber-100 text-amber-700" : "bg-gray-100 text-gray-500"}`}>{d.label}</span>
              {a.aiGrading && <span className="chip bg-brand-soft text-brand">✨ AI-assisted grading · teacher approved</span>}
            </div>
            <h1 className="font-display mt-3 text-2xl font-bold">{a.title}</h1>
            <p className="mt-2 text-gray-700">{a.description}</p>
            <p className="mt-3 text-xs text-muted">
              Due {fmtDate(a.deadline)} · {max} marks · Set by {teacher?.name}
            </p>
          </div>

          {sub?.status === "published" && sub.final ? (
            <>
              <RankCard theme={theme} movement={movementFor(db, me.id, course.id)} scope={course.name} />
              <div className="card p-5">
                <div className="flex flex-wrap items-end justify-between gap-3">
                  <div>
                    <h2 className="font-display text-lg font-bold">Your grade</h2>
                    <p className="text-xs text-muted">
                      {sub.final.gradedBy === "ai+teacher" ? `AI-suggested, reviewed and approved by ${teacher?.name}` : `Graded by ${teacher?.name}`} · {fmtDate(sub.final.publishedAt)}
                    </p>
                  </div>
                  <div className="text-right">
                    <div className="font-display text-4xl font-bold" style={{ color: theme.accent }}>
                      {sub.final.total}/{sub.final.max}
                    </div>
                    <div className="text-xs text-muted">{pct(sub.final.total, sub.final.max)}%</div>
                  </div>
                </div>
                {sub.final.feedback && <p className="mt-3 rounded-xl bg-gray-50 p-3 text-sm">{sub.final.feedback}</p>}
                <div className="mt-4">
                  <GradeBreakdown rubric={a.rubric} criteria={sub.final.criteria} accent={theme.accent} />
                </div>
              </div>

              <div className="card p-5">
                {sub.appeal?.status === "open" ? (
                  <>
                    <h2 className="font-display font-bold">📨 Re-check requested</h2>
                    <p className="mt-1 text-sm text-muted">Sent to {teacher?.name} on {fmtDate(sub.appeal.createdAt)}. You’ll be notified when it’s reviewed.</p>
                    <p className="mt-3 rounded-xl bg-gray-50 p-3 text-sm italic">“{sub.appeal.reason}”</p>
                  </>
                ) : sub.appeal?.status === "resolved" ? (
                  <>
                    <h2 className="font-display font-bold">✅ Re-check reviewed</h2>
                    <p className="mt-1 text-sm text-muted">
                      {sub.appeal.previousTotal !== sub.final.total
                        ? `Grade updated from ${sub.appeal.previousTotal} to ${sub.final.total}.`
                        : "Your teacher kept the original grade."}
                    </p>
                    {sub.appeal.response && <p className="mt-3 rounded-xl bg-gray-50 p-3 text-sm">{teacher?.name}: “{sub.appeal.response}”</p>}
                  </>
                ) : (
                  <form action={raiseAppeal} className="space-y-3">
                    <input type="hidden" name="submissionId" value={sub.id} />
                    <h2 className="font-display font-bold">Think something was marked wrong?</h2>
                    <p className="text-sm text-muted">Raise a re-check ticket. Your teacher reviews your answer next to the grading reasons.</p>
                    <select name="criterionId" className="input">
                      <option value="">Whole assignment</option>
                      {a.rubric.map((c) => (
                        <option key={c.id} value={c.id}>
                          {c.name}
                        </option>
                      ))}
                    </select>
                    <textarea name="reason" required rows={3} className="input" placeholder="Explain what you think was missed…" />
                    <SubmitButton className="btn btn-ghost" pendingLabel="Sending…" doneLabel={null}>
                      📨 Request re-check
                    </SubmitButton>
                  </form>
                )}
              </div>
            </>
          ) : sub ? (
            <div className="card p-5">
              <h2 className="font-display text-lg font-bold">✅ Submitted</h2>
              <p className="mt-1 text-sm text-muted">
                {fmtDate(sub.submittedAt)} · {sub.source === "drive" ? "from Google Drive" : sub.source === "upload" ? sub.fileName : "typed answer"} · waiting for {teacher?.name} to review
              </p>
              {sub.text && <p className="mt-3 max-h-60 overflow-auto whitespace-pre-wrap rounded-xl bg-gray-50 p-3 text-sm">{sub.text}</p>}
            </div>
          ) : null}

          {open && (!sub || sub.status === "submitted") && <SubmitPanel assignmentId={a.id} existingText={sub?.source === "text" ? sub.text : undefined} />}
          {!open && !sub && <div className="card p-5 text-sm text-muted">This assignment is closed.</div>}
        </div>

        <aside className="space-y-5 lg:col-span-2">
          <div className="card p-5">
            <h2 className="font-display font-bold">Rubric</h2>
            <p className="text-xs text-muted">This is exactly what you’re graded on.</p>
            <ul className="mt-3 space-y-3">
              {a.rubric.map((c) => (
                <li key={c.id} className="flex gap-3">
                  <span className="font-display grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-brand-soft text-sm font-bold text-brand">{c.maxScore}</span>
                  <div>
                    <div className="text-sm font-semibold">{c.name}</div>
                    <div className="text-xs text-muted">{c.description}</div>
                  </div>
                </li>
              ))}
            </ul>
          </div>
          <div className="card p-5 text-sm">
            <h2 className="font-display font-bold">How points work</h2>
            <ul className="mt-2 space-y-1 text-muted">
              <li>• Your % score = base points</li>
              <li>• +10 for submitting on time</li>
              <li>• Up to +10 for improving on your last grade</li>
            </ul>
            <p className="mt-2 text-xs text-muted">Improvement counts, so everyone can climb {theme.emoji}</p>
          </div>
        </aside>
      </div>
    </Shell>
  );
}
