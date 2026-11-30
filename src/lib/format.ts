import type { Course, User } from "./types";
import { getTheme } from "./themes";

export function fmtDate(iso: string): string {
  return new Date(iso).toLocaleString("en-GB", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" });
}

export function dueIn(iso: string): { label: string; tone: "late" | "urgent" | "soon" | "later" } {
  const ms = new Date(iso).getTime() - Date.now();
  const h = ms / 3_600_000;
  if (ms < 0) return { label: "Closed", tone: "late" };
  if (h < 24) return { label: `Due in ${Math.max(1, Math.round(h))}h`, tone: "urgent" };
  const d = Math.round(h / 24);
  if (d <= 3) return { label: `Due in ${d} day${d > 1 ? "s" : ""}`, tone: "soon" };
  return { label: `Due in ${d} days`, tone: "later" };
}

export function themeFor(user: User, course?: Course) {
  if (course?.themeMode === "fixed" && course.fixedThemeId) return getTheme(course.fixedThemeId);
  return getTheme(user.themeId);
}

export function pct(total: number, max: number) {
  return max ? Math.round((total / max) * 100) : 0;
}
