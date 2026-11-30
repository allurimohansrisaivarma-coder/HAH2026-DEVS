import Link from "next/link";
import { Shell } from "@/components/Shell";
import { readDB } from "@/lib/db";
import { dueIn, fmtDate } from "@/lib/format";
import { requireUser } from "@/lib/session";

export default async function Deadlines() {
  const me = await requireUser("student");
  const db = readDB();
  const items = db.assignments
    .filter((a) => me.courseIds.includes(a.courseId))
    .map((a) => ({
      a,
      c: db.courses.find((c) => c.id === a.courseId)!,
      sub: db.submissions.find((s) => s.assignmentId === a.id && s.studentId === me.id),
      d: dueIn(a.deadline),
    }))
    .sort((x, y) => x.a.deadline.localeCompare(y.a.deadline));

  const groups: Array<[string, typeof items]> = [
    ["This week", items.filter((i) => i.d.tone !== "late" && new Date(i.a.deadline).getTime() - Date.now() < 7 * 86_400_000)],
    ["Later", items.filter((i) => new Date(i.a.deadline).getTime() - Date.now() >= 7 * 86_400_000)],
    ["Closed", items.filter((i) => i.d.tone === "late").reverse()],
  ];

  return (
    <Shell user={me} active="/student/deadlines">
      <h1 className="font-display text-2xl font-bold">All deadlines</h1>
      <p className="text-sm text-muted">Every course, one place.</p>
      <div className="mt-5 space-y-6">
        {groups.map(([label, list]) =>
          list.length ? (
            <section key={label}>
              <h2 className="mb-2 text-xs font-bold uppercase tracking-wider text-muted">{label}</h2>
              <div className="card divide-y divide-line">
                {list.map(({ a, c, sub, d }) => (
                  <Link key={a.id} href={`/student/assignments/${a.id}`} className="flex items-center gap-3 px-4 py-3 hover:bg-gray-50">
                    <span className="h-10 w-1.5 rounded-full" style={{ background: c.color }} />
                    <div className="min-w-0 flex-1">
                      <div className="truncate text-sm font-semibold">{a.title}</div>
                      <div className="text-xs text-muted">
                        {c.icon} {c.name} · {fmtDate(a.deadline)}
                      </div>
                    </div>
                    {sub ? (
                      <span className="chip bg-emerald-100 text-emerald-700">{sub.status === "published" ? "Graded" : "Submitted"}</span>
                    ) : (
                      <span className={`chip ${d.tone === "urgent" ? "bg-red-100 text-red-700" : d.tone === "late" ? "bg-gray-100 text-gray-500" : "bg-amber-100 text-amber-700"}`}>
                        {d.tone === "late" ? "Missed" : d.label}
                      </span>
                    )}
                  </Link>
                ))}
              </div>
            </section>
          ) : null,
        )}
      </div>
    </Shell>
  );
}
