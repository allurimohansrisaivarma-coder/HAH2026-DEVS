import Link from "next/link";
import { logout } from "@/app/actions";
import type { User } from "@/lib/types";

export function Logo({ small = false }: { small?: boolean }) {
  return (
    <span className="inline-flex items-center gap-2">
      <span
        className={`grid place-items-center rounded-xl bg-brand text-white font-display font-bold ${small ? "h-8 w-8 text-sm" : "h-10 w-10"}`}
      >
        GG
      </span>
      <span className={`font-display font-bold tracking-tight ${small ? "text-lg" : "text-2xl"}`}>
        Grade<span className="text-brand">Grid</span>
      </span>
    </span>
  );
}

const NAV = {
  student: [
    { href: "/student", label: "Home", icon: "🏠" },
    { href: "/student/deadlines", label: "Deadlines", icon: "⏰" },
    { href: "/student/leaderboard", label: "Standings", icon: "🏆" },
    { href: "/student/profile", label: "Profile", icon: "🎨" },
  ],
  teacher: [
    { href: "/teacher", label: "Home", icon: "🏠" },
    { href: "/teacher/appeals", label: "Appeals", icon: "📨" },
    { href: "/teacher/assignments/new", label: "New task", icon: "➕" },
  ],
};

export function Shell({ user, children, active }: { user: User; children: React.ReactNode; active?: string }) {
  const nav = NAV[user.role];
  return (
    <div className="min-h-dvh pb-20 md:pb-0">
      <header className="sticky top-0 z-20 border-b border-line bg-white/85 backdrop-blur">
        <div className="mx-auto flex h-16 max-w-6xl items-center gap-4 px-4">
          <Link href="/">
            <Logo small />
          </Link>
          <span className="hidden text-xs font-medium text-muted lg:inline">Northstar Academy</span>
          <nav className="ml-6 hidden items-center gap-1 md:flex">
            {nav.map((n) => (
              <Link
                key={n.href}
                href={n.href}
                className={`rounded-lg px-3 py-2 text-sm font-semibold ${active === n.href ? "bg-brand-soft text-brand" : "text-muted hover:bg-gray-100"}`}
              >
                {n.label}
              </Link>
            ))}
          </nav>
          <div className="ml-auto flex items-center gap-3">
            <div className="hidden text-right sm:block">
              <div className="text-sm font-semibold leading-tight">{user.name}</div>
              <div className="text-xs capitalize text-muted">{user.role === "student" ? user.grade : "Teacher"}</div>
            </div>
            <span className="grid h-9 w-9 place-items-center rounded-full bg-brand-soft text-lg">{user.avatar}</span>
            <form action={logout}>
              <button className="btn btn-ghost px-3 py-1.5 text-xs">Sign out</button>
            </form>
          </div>
        </div>
      </header>
      <main className="mx-auto max-w-6xl px-4 py-6">{children}</main>
      <nav className="fixed inset-x-0 bottom-0 z-20 grid border-t border-line bg-white md:hidden" style={{ gridTemplateColumns: `repeat(${nav.length}, 1fr)` }}>
        {nav.map((n) => (
          <Link key={n.href} href={n.href} className={`flex flex-col items-center gap-0.5 py-2 text-[11px] font-semibold ${active === n.href ? "text-brand" : "text-muted"}`}>
            <span className="text-lg leading-none">{n.icon}</span>
            {n.label}
          </Link>
        ))}
      </nav>
    </div>
  );
}
