import { logout, setPrivacy } from "@/app/actions";
import { Shell } from "@/components/Shell";
import { SubmitButton } from "@/components/SubmitButton";
import { LeaguePicker } from "@/components/ThemePicker";
import { readDB } from "@/lib/db";
import { computeStandings } from "@/lib/points";
import { requireUser } from "@/lib/session";
import { getTheme } from "@/lib/themes";

export default async function Profile() {
  const me = await requireUser("student");
  const db = readDB();
  const theme = getTheme(me.themeId);
  const standing = computeStandings(db).find((r) => r.student.id === me.id);
  const teachers = db.courses
    .filter((c) => me.courseIds.includes(c.id))
    .map((c) => ({ course: c, teacher: db.users.find((u) => u.id === c.teacherId)! }));

  const details: Array<[string, string]> = [
    ["Full name", me.name],
    ["Username", `@${me.username ?? me.nickname}`],
    ["School email", me.email],
    ["Class", me.className ?? "—"],
    ["Section", me.section ?? "—"],
    ["School", "Northstar Academy"],
  ];

  return (
    <Shell user={me} active="/student/profile">
      <div className="grid gap-5 lg:grid-cols-3">
        <div className="space-y-5 lg:col-span-2">
          {/* Identity card */}
          <section className="rise card overflow-hidden">
            <div className="relative h-24" style={{ background: `linear-gradient(120deg, ${theme.accent}, ${theme.ink})` }}>
              <div className="grid-stripes absolute inset-0" />
              <div className="absolute inset-x-0 bottom-0 h-1.5" style={{ background: theme.pattern }} />
            </div>
            <div className="flex flex-wrap items-start gap-4 px-5 pb-5">
              <span className="pop -mt-10 grid h-20 w-20 shrink-0 place-items-center rounded-3xl border-4 border-white bg-brand-soft text-4xl shadow-md">{theme.emoji}</span>
              <div className="min-w-0 flex-1 pt-3">
                <h1 className="font-display truncate text-2xl font-bold">{me.name}</h1>
                <p className="text-sm text-muted">
                  @{me.username ?? me.nickname} · {me.className} · Section {me.section}
                </p>
              </div>
              {standing && (
                <div className="mt-3 rounded-2xl bg-brand-soft px-4 py-2 text-center">
                  <div className="font-display text-xl font-bold text-brand">{theme.position(standing.position)}</div>
                  <div className="text-[11px] font-semibold text-muted">{theme.tiers[standing.tierIdx].name}</div>
                </div>
              )}
            </div>
          </section>

          {/* League */}
          <section className="rise-2">
            <h2 className="font-display mb-2 text-lg font-bold">Pick your league</h2>
            <LeaguePicker current={me.themeId} />
            <p className="mt-2 text-xs text-muted">Changes the look of the whole app. Your grades stay the same. A teacher may set one theme for a class.</p>
          </section>

          {/* Details */}
          <section className="rise-3 card p-5">
            <h2 className="font-display font-bold">Your details</h2>
            <dl className="mt-3 grid gap-x-6 gap-y-3 sm:grid-cols-2">
              {details.map(([k, v]) => (
                <div key={k} className="rounded-xl bg-gray-50 px-3 py-2">
                  <dt className="text-[11px] font-semibold uppercase tracking-wider text-muted">{k}</dt>
                  <dd className="truncate text-sm font-semibold">{v}</dd>
                </div>
              ))}
            </dl>
            <p className="mt-3 text-xs text-muted">Details come from your school account. Ask the school office to correct anything.</p>
          </section>

          {/* Privacy */}
          <form action={setPrivacy} className="card space-y-4 p-5">
            <h2 className="font-display font-bold">🔒 Privacy</h2>
            <label className="block text-sm font-semibold">
              Leaderboard nickname
              <input name="nickname" defaultValue={me.nickname} className="input mt-1" maxLength={20} />
            </label>
            <label className="flex cursor-pointer items-center justify-between gap-3 rounded-xl bg-gray-50 p-3 text-sm">
              <span>
                <b>Show me on class leaderboards</b>
                <span className="block text-xs text-muted">Off = you appear as “Private player”</span>
              </span>
              <input type="checkbox" name="show" defaultChecked={me.showOnLeaderboard} className="peer sr-only" />
              <span className="relative h-6 w-11 shrink-0 rounded-full bg-gray-300 transition after:absolute after:left-0.5 after:top-0.5 after:h-5 after:w-5 after:rounded-full after:bg-white after:shadow after:transition peer-checked:bg-brand peer-checked:after:translate-x-5" />
            </label>
            <p className="text-xs text-muted">Classmates only ever see nicknames. Real names and marks are visible only to you and your teachers.</p>
            <SubmitButton>Save privacy</SubmitButton>
          </form>
        </div>

        <aside className="space-y-5">
          <section className="card p-5">
            <h2 className="font-display font-bold">🙋 Need help?</h2>
            <p className="mt-1 text-xs text-muted">Reach your teachers or the school’s support team.</p>
            <ul className="mt-3 space-y-2">
              {teachers.map(({ course, teacher }) => (
                <li key={course.id}>
                  <a href={`mailto:${teacher.email}?subject=${encodeURIComponent(`${course.code}: question`)}`} className="flex items-center gap-3 rounded-xl border border-line p-2.5 text-sm transition hover:border-brand hover:bg-brand-soft/50">
                    <span className="text-lg">{course.icon}</span>
                    <span className="min-w-0 flex-1">
                      <span className="block truncate font-semibold">{teacher.name}</span>
                      <span className="block truncate text-xs text-muted">{course.name}</span>
                    </span>
                    <span className="text-xs text-brand">✉</span>
                  </a>
                </li>
              ))}
            </ul>
            <a href="mailto:support@northstar.edu?subject=Ademic%20help" className="btn btn-ghost mt-3 w-full">
              💬 Contact school support
            </a>
          </section>

          <section className="card p-5 text-sm">
            <h2 className="font-display font-bold">FAQ</h2>
            {[
              ["How are points calculated?", "Your % score, +10 for submitting on time, and up to +10 for improving on your last grade."],
              ["Who grades my work?", "AI drafts a grade against the rubric, and your teacher checks and approves every grade before you see it."],
              ["I think a grade is wrong", "Open the assignment and press “Request re-check”. Your teacher reviews it next to your answer."],
              ["Who can see my marks?", "Only you and your teachers. Classmates see nicknames and positions only."],
            ].map(([q, a]) => (
              <details key={q} className="group border-b border-line py-2 last:border-0">
                <summary className="flex cursor-pointer list-none items-center justify-between font-semibold">
                  {q} <span className="text-muted transition group-open:rotate-180">▾</span>
                </summary>
                <p className="mt-1 text-xs text-muted">{a}</p>
              </details>
            ))}
          </section>

          <form action={logout}>
            <button className="btn w-full border border-red-200 bg-white text-red-600 hover:bg-red-50">↪ Sign out</button>
          </form>
        </aside>
      </div>
    </Shell>
  );
}
