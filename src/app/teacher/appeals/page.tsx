import Link from "next/link";
import { Shell } from "@/components/Shell";
import { readDB } from "@/lib/db";
import { fmtDate } from "@/lib/format";
import { requireUser } from "@/lib/session";

export default async function Appeals() {
  const me = await requireUser("teacher");
  const db = readDB();
  const courseIds = new Set(db.courses.filter((c) => c.teacherId === me.id).map((c) => c.id));
  const items = db.submissions
    .filter((s) => s.appeal)
    .map((s) => ({ s, a: db.assignments.find((a) => a.id === s.assignmentId)! }))
    .filter(({ a }) => courseIds.has(a.courseId))
    .sort((x, y) => (x.s.appeal!.status === y.s.appeal!.status ? y.s.appeal!.createdAt.localeCompare(x.s.appeal!.createdAt) : x.s.appeal!.status === "open" ? -1 : 1));

  return (
    <Shell user={me} active="/teacher/appeals">
      <h1 className="font-display text-2xl font-bold">📨 Appeals</h1>
      <p className="text-sm text-muted">Students who think a grade is wrong. Each one opens next to the answer and the grading reasons.</p>
      <div className="card mt-5 divide-y divide-line">
        {items.map(({ s, a }) => {
          const st = db.users.find((u) => u.id === s.studentId)!;
          const c = db.courses.find((x) => x.id === a.courseId)!;
          const open = s.appeal!.status === "open";
          return (
            <Link key={s.id} href={open ? `/teacher/review/${s.id}` : `/teacher/assignments/${a.id}`} className="flex items-start gap-3 px-4 py-4 hover:bg-gray-50">
              <span className="text-xl">{st.avatar}</span>
              <div className="min-w-0 flex-1">
                <div className="text-sm font-semibold">
                  {st.name} <span className="font-normal text-muted">· {c.icon} {a.title}</span>
                </div>
                <p className="mt-1 text-sm text-gray-700">“{s.appeal!.reason}”</p>
                <p className="mt-1 text-xs text-muted">
                  {fmtDate(s.appeal!.createdAt)}
                  {!open && s.appeal!.response && ` · You replied: “${s.appeal!.response}”`}
                </p>
              </div>
              <span className={`chip ${open ? "bg-rose-100 text-rose-700" : "bg-gray-100 text-gray-500"}`}>{open ? "Open" : "Resolved"}</span>
            </Link>
          );
        })}
        {!items.length && <p className="px-4 py-5 text-sm text-muted">No appeals yet.</p>}
      </div>
    </Shell>
  );
}
