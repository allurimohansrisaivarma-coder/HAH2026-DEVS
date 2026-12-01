import Link from "next/link";
import { logout } from "@/app/actions";
import { readDB } from "@/lib/db";
import { computeStandings } from "@/lib/points";
import { getTheme, themeVars, type Theme } from "@/lib/themes";
import type { User } from "@/lib/types";
import { Icon } from "./Icon";

export const APP_NAME = "Ademic";

export function Logo({ small = false }: { small?: boolean }) {
  return (
    <span className="inline-flex items-center gap-2">
      <span
        className={`relative grid place-items-center overflow-hidden rounded-xl bg-brand font-display font-extrabold text-white shadow-sm transition-colors duration-300 ${small ? "h-8 w-8 text-base" : "h-11 w-11 text-xl"}`}
      >
        A<span className="absolute -right-1 -top-1 h-3 w-3 rotate-45 bg-white/30" />
      </span>
      <span className={`font-display font-bold tracking-tight ${small ? "text-lg" : "text-2xl"}`}>
        Ade<span className="text-brand transition-colors duration-300">mic</span>
      </span>
    </span>
  );
}

const NAV = {
  student: [
    { href: "/student", label: "Home", icon: "home" },
    { href: "/student/deadlines", label: "Deadlines", icon: "clock" },
    { href: "/student/leaderboard", label: "Standings", icon: "trophy" },
    { href: "/student/profile", label: "Profile", icon: "user" },
  ],
  teacher: [
    { href: "/teacher", label: "Home", icon: "home" },
    { href: "/teacher/appeals", label: "Appeals", icon: "inbox" },
    { href: "/teacher/assignments/new", label: "New task", icon: "plus" },
  ],
};

/**
 * App frame. For students the whole interface (colours, header stripe, buttons,
 * avatar, page tint) takes on their league's theme via CSS variables.
 */
export function Shell({ user, children, active, theme: override }: { user: User; children: React.ReactNode; active?: string; theme?: Theme }) {
  const nav = NAV[user.role];
  const theme = user.role === "student" ? (override ?? getTheme(user.themeId)) : undefined;
  const standing = theme ? computeStandings(readDB()).find((r) => r.student.id === user.id) : undefined;

  return (
    <div className="themed-page min-h-dvh pb-20 md:pb-0" style={theme ? themeVars(theme) : undefined}>
      <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:left-3 focus:top-3 focus:z-50 focus:rounded-lg focus:bg-white focus:px-3 focus:py-2 focus:shadow">
        Skip to content
      </a>
      <header className="sticky top-0 z-20 border-b border-line/60 bg-white/80 backdrop-blur-lg">
        <div className="mx-auto flex h-16 max-w-6xl items-center gap-3 px-4">
          <Link href="/" aria-label={`${APP_NAME} home`}>
            <Logo small />
          </Link>
          <span className="hidden text-xs font-medium text-muted lg:inline">Northstar Academy</span>
          <nav className="ml-4 hidden items-center gap-1 md:flex">
            {nav.map((n) => (
              <Link
                key={n.href}
                href={n.href}
                aria-current={active === n.href ? "page" : undefined}
                className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-sm font-semibold transition-colors ${active === n.href ? "bg-brand-soft text-brand" : "text-muted hover:bg-brand-soft/60 hover:text-foreground"}`}
              >
                <Icon name={n.icon} className="h-4 w-4" />
                {n.label}
              </Link>
            ))}
          </nav>
          <div className="ml-auto flex items-center gap-2 sm:gap-3">
            {theme && standing && (
              <Link
                href="/student/profile"
                className="hidden items-center gap-1.5 rounded-full border border-line bg-white px-3 py-1 text-xs font-semibold transition hover:border-brand sm:inline-flex"
                title="Change your league"
              >
                <span>{theme.emoji}</span>
                <span className="text-brand">{theme.tiers[standing.tierIdx].name}</span>
                <span className="text-muted">· {theme.position(standing.position)}</span>
              </Link>
            )}
            <div className="hidden text-right lg:block">
              <div className="text-sm font-semibold leading-tight">{user.name}</div>
              <div className="text-xs text-muted">{user.role === "student" ? user.grade : "Teacher"}</div>
            </div>
            <Link
              href={user.role === "student" ? "/student/profile" : "/teacher"}
              className="grid h-9 w-9 place-items-center rounded-full bg-brand-soft text-lg ring-2 ring-brand/30 transition hover:ring-brand"
              aria-label="Profile"
            >
              {theme ? theme.emoji : user.avatar}
            </Link>
            {user.role === "teacher" && (
              <form action={logout}>
                <button className="btn btn-ghost px-3 py-1.5 text-xs" aria-label="Sign out">
                  <Icon name="logout" className="h-4 w-4" />
                  <span className="hidden sm:inline">Sign out</span>
                </button>
              </form>
            )}
          </div>
        </div>
        <div className="h-1.5 w-full" style={{ background: theme ? theme.pattern : "linear-gradient(90deg, #4f46e5, #ec4899)" }} />
      </header>
      <main id="main" className="page-enter mx-auto max-w-6xl px-4 py-6">{children}</main>
      <footer className="mx-auto hidden max-w-6xl px-4 pb-8 text-xs text-muted md:block">
        {APP_NAME} · AI drafts, teachers decide · Northstar Academy
      </footer>
      <nav
        className="fixed inset-x-0 bottom-0 z-20 grid border-t border-line bg-white/90 pb-[env(safe-area-inset-bottom)] shadow-[0_-8px_24px_-16px_rgba(20,22,43,0.25)] backdrop-blur-lg md:hidden"
        style={{ gridTemplateColumns: `repeat(${nav.length}, 1fr)` }}
        aria-label="Main"
      >
        {nav.map((n) => (
          <Link
            key={n.href}
            href={n.href}
            aria-current={active === n.href ? "page" : undefined}
            className={`relative flex flex-col items-center gap-1 pb-2 pt-2.5 text-[11px] font-semibold transition-colors ${active === n.href ? "text-brand" : "text-muted"}`}
          >
            <span className={`absolute top-0 h-0.5 w-8 rounded-full transition-all ${active === n.href ? "bg-brand" : "bg-transparent"}`} />
            <span className={`grid h-7 w-12 place-items-center rounded-full transition-all ${active === n.href ? "bg-brand-soft" : ""}`}>
              <Icon name={n.icon} className="h-5 w-5" />
            </span>
            {n.label}
          </Link>
        ))}
      </nav>
    </div>
  );
}
