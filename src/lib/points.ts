import { tierIndex } from "./themes";
import type { DB, User } from "./types";

/**
 * Scoring:
 *  - each published grade earns  pct (0–100)
 *  - +10 if submitted on time
 *  - +up to 10 improvement bonus vs. the previous grade in the same course
 *    (so a student who is improving climbs even if they aren't top of the class)
 *  rating = average points per graded assignment (0–120) -> decides the tier
 *  season points = sum -> decides position on the leaderboard
 */
export interface Standing {
  student: User;
  seasonPts: number;
  rating: number;
  tierIdx: number;
  graded: number;
  position: number;
}

export function computeStandings(db: DB, courseId?: string, cutoff?: number): Standing[] {
  const assignments = new Map(db.assignments.map((a) => [a.id, a]));
  const students = db.users.filter(
    (u) => u.role === "student" && (!courseId || u.courseIds.includes(courseId)),
  );

  const rows = students.map((student) => {
    const subs = db.submissions
      .filter((s) => s.studentId === student.id && s.status === "published" && s.final)
      .filter((s) => cutoff === undefined || new Date(s.final!.publishedAt).getTime() <= cutoff)
      .map((s) => ({ s, a: assignments.get(s.assignmentId)! }))
      .filter(({ a }) => a && (!courseId || a.courseId === courseId))
      .sort((x, y) => new Date(x.a.deadline).getTime() - new Date(y.a.deadline).getTime());

    const prevByCourse = new Map<string, number>();
    let total = 0;
    for (const { s, a } of subs) {
      const pct = (s.final!.total / s.final!.max) * 100;
      const onTime = new Date(s.submittedAt).getTime() <= new Date(a.deadline).getTime();
      const prev = prevByCourse.get(a.courseId);
      const improvement = prev === undefined ? 0 : Math.min(10, Math.max(0, (pct - prev) / 2));
      total += pct + (onTime ? 10 : 0) + improvement;
      prevByCourse.set(a.courseId, pct);
    }
    const rating = subs.length ? total / subs.length : 0;
    return { student, seasonPts: Math.round(total), rating, tierIdx: tierIndex(rating), graded: subs.length, position: 0 };
  });

  rows.sort((a, b) => b.seasonPts - a.seasonPts || b.rating - a.rating);
  rows.forEach((r, i) => (r.position = i + 1));
  return rows;
}

export interface Movement {
  now: Standing;
  before?: Standing;
  promoted: boolean;
  positionsGained: number;
}

/** Compare standings now vs. 24h ago, to celebrate a fresh grade. */
export function movementFor(db: DB, studentId: string, courseId?: string): Movement | undefined {
  const now = computeStandings(db, courseId).find((r) => r.student.id === studentId);
  if (!now) return undefined;
  const before = computeStandings(db, courseId, Date.now() - 24 * 60 * 60 * 1000).find(
    (r) => r.student.id === studentId,
  );
  return {
    now,
    before,
    promoted: !!before && now.tierIdx > before.tierIdx,
    positionsGained: before ? before.position - now.position : 0,
  };
}
