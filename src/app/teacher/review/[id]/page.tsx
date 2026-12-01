import Link from "next/link";
import { notFound } from "next/navigation";
import { publishGrade, resolveAppeal } from "@/app/actions";
import { AiGradeButton } from "@/components/AiGradeButton";
import { Evidence } from "@/components/GradeBreakdown";
import { Shell } from "@/components/Shell";
import { SubmitButton } from "@/components/SubmitButton";
import { readDB } from "@/lib/db";
import { fmtDate } from "@/lib/format";
import { requireUser } from "@/lib/session";

export default async function Review({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const me = await requireUser("teacher");
  const db = readDB();
  const s = db.submissions.find((x) => x.id === id);
  const a = s && db.assignments.find((x) => x.id === s.assignmentId);
  const course = a && db.courses.find((c) => c.id === a.courseId && c.teacherId === me.id);
  if (!s || !a || !course) notFound();
  const st = db.users.find((u) => u.id === s.studentId)!;
  const appealMode = s.status === "published" && s.appeal?.status === "open";
  const base = appealMode ? s.final!.criteria : s.aiResult?.criteria;
  const max = a.rubric.reduce((t, c) => t + c.maxScore, 0);
  const late = new Date(s.submittedAt) > new Date(a.deadline);
  const flagged = s.aiResult?.criteria.some((c) => c.evidenceVerified?.some((v) => !v));

  return (
    <Shell user={me}>
      <Link href={`/teacher/assignments/${a.id}`} className="text-sm font-semibold text-muted">
        ← {a.title}
      </Link>

      {appealMode && (
        <div className="mt-3 rounded-2xl border border-rose-200 bg-rose-50 p-4">
          <div className="text-xs font-bold uppercase tracking-wider text-rose-700">📨 Re-check requested · {fmtDate(s.appeal!.createdAt)}</div>
          <p className="mt-1 text-sm text-rose-900">
            {s.appeal!.criterionId && <b>{a.rubric.find((c) => c.id === s.appeal!.criterionId)?.name}: </b>}“{s.appeal!.reason}”
          </p>
        </div>
      )}

      <div className="mt-3 grid gap-5 lg:grid-cols-2">
        <section className="card p-5">
          <div className="flex items-center gap-3">
            <span className="grid h-10 w-10 place-items-center rounded-full bg-gray-100 text-xl">{st.avatar}</span>
            <div>
              <div className="font-semibold">{st.name}</div>
              <div className="text-xs text-muted">
                Submitted {fmtDate(s.submittedAt)} · {s.source === "drive" ? "Google Drive" : s.source === "upload" ? s.fileName : "typed"}
                {late && <span className="chip ml-2 bg-red-100 text-red-700">Late</span>}
              </div>
            </div>
          </div>
          <h2 className="mt-5 text-xs font-bold uppercase tracking-wider text-muted">Student answer</h2>
          <div className="mt-2 whitespace-pre-wrap rounded-xl bg-gray-50 p-4 text-sm leading-relaxed">{s.text || "(no readable text in this file)"}</div>
        </section>

        <section className="space-y-4">
          {!appealMode && a.aiGrading && (
            <div className="card p-5">
              <div className="flex items-center justify-between gap-3">
                <div>
                  <h2 className="font-display font-bold">✨ AI grading assistant</h2>
                  <p className="text-xs text-muted">Grades against your rubric and quotes the answer as evidence. Nothing reaches the student until you approve it.</p>
                </div>
              </div>
              <div className="mt-3">
                <AiGradeButton submissionId={s.id} regrade={!!s.aiResult} />
              </div>
              {s.aiResult && (
                <p className="mt-2 text-[11px] text-muted">
                  Draft by {s.aiResult.provider} ({s.aiResult.model}) · {fmtDate(s.aiResult.gradedAt)} · suggested {s.aiResult.total}/{s.aiResult.max}
                </p>
              )}
              {s.aiResult?.injectionFlag && (
                <p className="mt-2 rounded-lg bg-rose-50 px-3 py-2 text-xs font-semibold text-rose-800">
                  🛡️ This answer contains instructions aimed at the grader (e.g. “give full marks”). They were ignored. Only the rubric was used.
                </p>
              )}
              {flagged && <p className="mt-2 rounded-lg bg-amber-50 px-3 py-2 text-xs text-amber-800">⚠ Some AI quotes could not be found in the answer. Double-check those criteria.</p>}
            </div>
          )}

          <form action={appealMode ? resolveAppeal : publishGrade} className="card p-5">
            <input type="hidden" name="submissionId" value={s.id} />
            <h2 className="font-display font-bold">{appealMode ? "Review the grade" : "Your grade"}</h2>
            <p className="text-xs text-muted">{appealMode ? "Adjust any criterion, then reply to the student." : s.aiResult ? "Pre-filled from the AI draft. Edit anything before publishing." : "Enter scores per criterion."}</p>
            <div className="mt-4 space-y-4">
              {a.rubric.map((c) => {
                const r = base?.find((x) => x.criterionId === c.id);
                const isAppealed = appealMode && s.appeal!.criterionId === c.id;
                return (
                  <div key={c.id} className={`rounded-xl border p-3 ${isAppealed ? "border-rose-300 bg-rose-50/50" : "border-line"}`}>
                    <div className="flex items-center justify-between gap-3">
                      <div>
                        <div className="text-sm font-semibold">{c.name}</div>
                        <div className="text-xs text-muted">{c.description}</div>
                      </div>
                      <div className="flex shrink-0 items-center gap-1">
                        <input type="number" name={`score_${c.id}`} min={0} max={c.maxScore} defaultValue={r?.score ?? ""} required className="input w-16 min-w-16 px-2 text-center font-bold" />
                        <span className="text-sm text-muted">/{c.maxScore}</span>
                      </div>
                    </div>
                    <textarea name={`remark_${c.id}`} defaultValue={r?.remark ?? ""} rows={2} className="input mt-2 text-sm" placeholder="Remark for the student" />
                    {r && <Evidence quotes={r.evidence} verified={r.evidenceVerified} />}
                  </div>
                );
              })}
            </div>
            {appealMode ? (
              <textarea name="response" rows={3} className="input mt-4" placeholder="Reply to the student…" required />
            ) : (
              <textarea name="feedback" rows={3} className="input mt-4" defaultValue={s.final?.feedback ?? s.aiResult?.overallFeedback ?? ""} placeholder="Overall feedback" />
            )}
            <div className="mt-4 flex items-center justify-between">
              <span className="text-xs text-muted">Out of {max}</span>
              <SubmitButton pendingLabel="Publishing…" doneLabel={null}>
                {appealMode ? "Resolve appeal" : s.status === "published" ? "Update grade" : "✓ Approve & publish"}
              </SubmitButton>
            </div>
          </form>
        </section>
      </div>
    </Shell>
  );
}
