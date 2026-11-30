import { Logo } from "@/components/Shell";
import { readDB } from "@/lib/db";
import { getTheme } from "@/lib/themes";
import { login } from "../actions";

export default function LoginPage() {
  const db = readDB();
  const teachers = db.users.filter((u) => u.role === "teacher");
  const students = db.users.filter((u) => u.role === "student").slice(0, 6);

  return (
    <div className="min-h-dvh bg-[radial-gradient(ellipse_at_top,_#e0e7ff,_#f6f7fb_60%)]">
      <div className="mx-auto grid max-w-6xl gap-10 px-4 py-10 lg:grid-cols-2 lg:py-20">
        <div className="rise">
          <Logo />
          <h1 className="font-display mt-8 text-4xl font-bold leading-tight tracking-tight sm:text-5xl">
            Grades that feel like a <span className="text-brand">season</span>, not a verdict.
          </h1>
          <p className="mt-4 max-w-md text-lg text-muted">
            AI grading teachers can trust, with themed ranks students actually care about. Pick your league: F1, football, hoops, moto or esports.
          </p>
          <div className="mt-6 flex flex-wrap gap-2">
            {["formula", "football", "hoops", "moto", "esports", "classic"].map((id) => {
              const t = getTheme(id);
              return (
                <span key={id} className="chip" style={{ background: t.accentSoft, color: t.accent }}>
                  {t.emoji} {t.name}
                </span>
              );
            })}
          </div>
        </div>

        <div className="card rise p-6 sm:p-8">
          <h2 className="font-display text-xl font-bold">Sign in</h2>
          <p className="mt-1 text-sm text-muted">Northstar Academy · school Google account</p>
          <button disabled className="btn btn-ghost mt-5 w-full" title="Google sign-in is configured per school">
            <span className="text-base">G</span> Continue with Google
          </button>
          <div className="my-5 flex items-center gap-3 text-xs font-semibold uppercase tracking-wider text-muted">
            <span className="h-px flex-1 bg-line" /> Demo accounts <span className="h-px flex-1 bg-line" />
          </div>

          <p className="mb-2 text-xs font-semibold text-muted">TEACHERS</p>
          <div className="grid gap-2 sm:grid-cols-2">
            {teachers.map((u) => (
              <form key={u.id} action={login.bind(null, u.id)}>
                <button className="btn btn-ghost w-full justify-start">
                  <span className="text-lg">{u.avatar}</span>
                  <span className="text-left">
                    <span className="block text-sm">{u.name}</span>
                    <span className="block text-xs font-normal text-muted">{u.courseIds.length} courses</span>
                  </span>
                </button>
              </form>
            ))}
          </div>

          <p className="mb-2 mt-5 text-xs font-semibold text-muted">STUDENTS · GRADE 11-A</p>
          <div className="grid gap-2 sm:grid-cols-2">
            {students.map((u) => {
              const t = getTheme(u.themeId);
              return (
                <form key={u.id} action={login.bind(null, u.id)}>
                  <button className="btn btn-ghost w-full justify-start">
                    <span className="text-lg">{u.avatar}</span>
                    <span className="text-left">
                      <span className="block text-sm">{u.name}</span>
                      <span className="block text-xs font-normal" style={{ color: t.accent }}>
                        {t.name}
                      </span>
                    </span>
                  </button>
                </form>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
