import Link from "next/link";
import { resetDemo } from "@/app/actions";
import { Shell } from "@/components/Shell";
import { readDB } from "@/lib/db";
import { fmtDate } from "@/lib/format";
import { requireUser } from "@/lib/session";

export default async function TeacherHome() {
  const me = await requireUser("teacher");
  const db = readDB();
  const courses = db.courses.filter((c) => c.teacherId === me.id);
  const courseIds = new Set(courses.map((c) => c.id));
  const myAssignments = db.assignments.filter((a) => courseIds.has(a.courseId));
  const aIds = new Set(myAssignments.map((a) => a.id));
  const subs = db.submissions.filter((s) => aIds.has(s.assignmentId));
  const toReview = subs.filter((s) => s.status !== "published");
  const appeals = subs.filter((s) => s.appeal?.status === "open");
  const limit = Number(process.env.AI_DAILY_LIMIT || 20);
  const today = new Date().toISOString().slice(0, 10);
  const aiToday = db.meta.aiCalls.date === today ? db.meta.aiCalls.count : 0;

  return (
    <Shell user={me} active="/teacher">
      <h1 className="font-display text-2xl font-bold sm:text-3xl">{greeting()}, {me.name.replace(/^(Ms|Mr|Mrs|Dr)\.\s*/, "").split(" ")[0]} {me.avatar}</h1>
      <p className="text-sm text-muted">Northstar Academy · {courses.length} courses this term</p>

      <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-4">
        <Stat label="To review" value={toReview.length} tone="#4f46e5" />
        <Stat label="Open appeals" value={appeals.length} tone="#e11d48" />
        <Stat label="Students" value={new Set(db.users.filter((u) => u.role === "student" && u.courseIds.some((c) => courseIds.has(c))).map((u) => u.id)).size} tone="#0f766e" />
        <Stat label={`AI grades today (of ${limit})`} value={aiToday} tone="#9333ea" />
      </div>

      <div className="mt-6 grid gap-5 lg:grid-cols-3">
        <div className="space-y-5 lg:col-span-2">
          <section>
            <h2 className="font-display mb-3 text-lg font-bold">My courses & sections</h2>
            <div className="grid gap-3 sm:grid-cols-2">
              {courses.map((c) => {
                const ca = myAssignments.filter((a) => a.courseId === c.id);
                const pending = toReview.filter((s) => ca.some((a) => a.id === s.assignmentId)).length;
                const students = db.users.filter((u) => u.role === "student" && u.courseIds.includes(c.id)).length;
                return (
                  <Link key={c.id} href={`/teacher/courses/${c.id}`} className="card p-4 transition hover:-translate-y-0.5 hover:shadow-md">
                    <div className="flex items-center gap-3">
                      <span className="grid h-11 w-11 place-items-center rounded-xl text-xl" style={{ background: `${c.color}18` }}>
                        {c.icon}
                      </span>
                      <div>
                        <div className="font-semibold">
                          {c.name} · {c.section}
                        </div>
                        <div className="text-xs text-muted">
                          {c.code} · {students} students · {ca.length} assignments
                        </div>
                      </div>
                    </div>
                    {pending > 0 && <span className="chip mt-3 bg-brand-soft text-brand">{pending} to review</span>}
                  </Link>
                );
              })}
            </div>
          </section>

          <section className="card">
            <div className="flex items-center justify-between border-b border-line px-4 py-3">
              <h2 className="font-display font-bold">Needs review</h2>
              <span className="text-xs text-muted">AI drafts the grade, you approve it</span>
            </div>
            <ul className="divide-y divide-line">
              {toReview.map((s) => {
                const a = myAssignments.find((x) => x.id === s.assignmentId)!;
                const st = db.users.find((u) => u.id === s.studentId)!;
                return (
                  <li key={s.id}>
                    <Link href={`/teacher/review/${s.id}`} className="flex items-center gap-3 px-4 py-3 hover:bg-gray-50">
                      <span className="text-lg">{st.avatar}</span>
                      <div className="min-w-0 flex-1">
                        <div className="truncate text-sm font-semibold">{st.name}</div>
                        <div className="truncate text-xs text-muted">
                          {a.title} · {fmtDate(s.submittedAt)}
                        </div>
                      </div>
                      <span className={`chip ${s.status === "ai_graded" ? "bg-emerald-100 text-emerald-700" : "bg-amber-100 text-amber-700"}`}>
                        {s.status === "ai_graded" ? "AI draft ready" : "New"}
                      </span>
                    </Link>
                  </li>
                );
              })}
              {!toReview.length && <li className="px-4 py-4 text-sm text-muted">Nothing waiting 🎉</li>}
            </ul>
          </section>
        </div>

        <div className="space-y-5">
          <section className="card">
            <div className="flex items-center justify-between border-b border-line px-4 py-3">
              <h2 className="font-display font-bold">📨 Appeals</h2>
              <Link href="/teacher/appeals" className="text-xs font-semibold text-brand">
                All →
              </Link>
            </div>
            <ul className="divide-y divide-line">
              {appeals.map((s) => {
                const a = myAssignments.find((x) => x.id === s.assignmentId)!;
                const st = db.users.find((u) => u.id === s.studentId)!;
                return (
                  <li key={s.id}>
                    <Link href={`/teacher/review/${s.id}`} className="block px-4 py-3 hover:bg-gray-50">
                      <div className="text-sm font-semibold">
                        {st.name} · <span className="font-normal text-muted">{a.title}</span>
                      </div>
                      <p className="mt-1 line-clamp-2 text-xs text-muted">“{s.appeal!.reason}”</p>
                    </Link>
                  </li>
                );
              })}
              {!appeals.length && <li className="px-4 py-4 text-sm text-muted">No open appeals</li>}
            </ul>
          </section>
          <Link href="/teacher/assignments/new" className="btn btn-primary w-full">
            ➕ New assignment
          </Link>
          <form action={resetDemo}>
            <button className="w-full text-center text-xs text-muted underline">Reset demo data</button>
          </form>
        </div>
      </div>
    </Shell>
  );
}

function greeting() {
  const h = new Date().getHours();
  return h < 12 ? "Good morning" : h < 17 ? "Good afternoon" : "Good evening";
}

function Stat({ label, value, tone }: { label: string; value: number; tone: string }) {
  return (
    <div className="card p-4">
      <div className="font-display text-3xl font-bold" style={{ color: tone }}>
        {value}
      </div>
      <div className="text-xs font-medium text-muted">{label}</div>
    </div>
  );
}
