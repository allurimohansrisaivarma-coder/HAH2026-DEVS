import { GoogleG, Icon } from "@/components/Icon";
import { Logo } from "@/components/Shell";
import { SubmitButton } from "@/components/SubmitButton";
import { readDB } from "@/lib/db";
import { getTheme } from "@/lib/themes";
import { login } from "../actions";

// Reads live demo data (each student's current league), so render per request.
export const dynamic = "force-dynamic";

const FEATURES = [
  { icon: "sparkles", title: "AI drafts, teacher decides", text: "Rubric-based grades with quoted evidence. Nothing reaches a student until a teacher approves it." },
  { icon: "trophy", title: "Your league, your season", text: "F1, football, hoops, moto, esports or classic. Points reward consistency and improvement." },
  { icon: "shield", title: "Fair and private", text: "Prompt-injection guard, re-check tickets, and nicknames on every leaderboard." },
];

export default function LoginPage() {
  const db = readDB();
  const teachers = db.users.filter((u) => u.role === "teacher");
  const students = db.users.filter((u) => u.role === "student").slice(0, 6);

  return (
    <div className="relative min-h-dvh overflow-hidden bg-[radial-gradient(ellipse_at_top_left,_#e0e7ff,_#f6f7fb_55%)]">
      <div className="pointer-events-none absolute -right-40 -top-40 h-[28rem] w-[28rem] rounded-full bg-[radial-gradient(circle,_#fbcfe8_0%,_transparent_65%)] opacity-70" />
      <div className="relative mx-auto grid max-w-6xl gap-10 px-4 py-10 lg:grid-cols-[1.1fr_1fr] lg:items-center lg:py-16">
        <div className="rise">
          <Logo />
          <p className="mt-8 inline-flex items-center gap-2 rounded-full border border-line bg-white/70 px-3 py-1 text-xs font-semibold text-muted">
            <span className="h-2 w-2 rounded-full bg-emerald-500" /> EdTech · built for schools and universities
          </p>
          <h1 className="font-display mt-4 text-4xl font-bold leading-[1.05] tracking-tight sm:text-6xl">
            Grades that feel like a <span className="bg-gradient-to-r from-indigo-600 to-pink-500 bg-clip-text text-transparent">season</span>, not a verdict.
          </h1>
          <p className="mt-4 max-w-lg text-lg text-muted">AI grading teachers can trust, with themed standings students actually care about.</p>
          <div className="mt-6 flex flex-wrap gap-2">
            {["formula", "football", "hoops", "moto", "esports", "classic"].map((id) => {
              const t = getTheme(id);
              return (
                <span key={id} className="chip border border-white/60 shadow-sm" style={{ background: t.accentSoft, color: t.accent }}>
                  {t.emoji} {t.name}
                </span>
              );
            })}
          </div>
          <ul className="mt-8 hidden gap-4 sm:grid">
            {FEATURES.map((f) => (
              <li key={f.title} className="flex gap-3">
                <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-white text-indigo-600 shadow-sm ring-1 ring-line">
                  <Icon name={f.icon} className="h-[18px] w-[18px]" />
                </span>
                <span>
                  <span className="block text-sm font-bold">{f.title}</span>
                  <span className="block text-sm text-muted">{f.text}</span>
                </span>
              </li>
            ))}
          </ul>
        </div>

        <div className="card rise-2 p-6 shadow-xl shadow-indigo-900/5 sm:p-8">
          <h2 className="font-display text-2xl font-bold">Welcome back</h2>
          <p className="mt-1 text-sm text-muted">Northstar Academy · sign in with your school account</p>
          <button disabled className="btn btn-ghost mt-5 w-full" title="Google sign-in is configured per school">
            <GoogleG /> Continue with Google
          </button>
          <div className="my-5 flex items-center gap-3 text-[11px] font-semibold uppercase tracking-wider text-muted">
            <span className="h-px flex-1 bg-line" /> or try a demo account <span className="h-px flex-1 bg-line" />
          </div>

          <p className="mb-2 text-[11px] font-bold uppercase tracking-wider text-muted">Teachers</p>
          <div className="grid gap-2 sm:grid-cols-2">
            {teachers.map((u) => (
              <form key={u.id} action={login.bind(null, u.id)}>
                <SubmitButton className="btn btn-ghost w-full justify-start text-left" pendingLabel="Signing in…" doneLabel={null}>
                  <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-indigo-50 text-lg">{u.avatar}</span>
                  <span className="min-w-0">
                    <span className="block truncate text-sm">{u.name}</span>
                    <span className="block text-xs font-normal text-muted">{u.courseIds.length} courses</span>
                  </span>
                </SubmitButton>
              </form>
            ))}
          </div>

          <p className="mb-2 mt-5 text-[11px] font-bold uppercase tracking-wider text-muted">Students · Grade 11-A</p>
          <div className="grid gap-2 sm:grid-cols-2">
            {students.map((u) => {
              const t = getTheme(u.themeId);
              return (
                <form key={u.id} action={login.bind(null, u.id)}>
                  <SubmitButton className="btn btn-ghost w-full justify-start text-left" pendingLabel="Signing in…" doneLabel={null}>
                    <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full text-lg" style={{ background: t.accentSoft }}>
                      {t.emoji}
                    </span>
                    <span className="min-w-0">
                      <span className="block truncate text-sm">{u.name}</span>
                      <span className="block text-xs font-normal" style={{ color: t.accent }}>
                        {t.name}
                      </span>
                    </span>
                  </SubmitButton>
                </form>
              );
            })}
          </div>
          <p className="mt-5 text-center text-[11px] text-muted">Demo data only. Fictional school, students and teachers.</p>
        </div>
      </div>
    </div>
  );
}
