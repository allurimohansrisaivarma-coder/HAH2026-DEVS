import type { CriterionResult, RubricCriterion } from "@/lib/types";

export function Evidence({ quotes, verified }: { quotes: string[]; verified?: boolean[] }) {
  if (!quotes.length) return null;
  return (
    <div className="mt-2 space-y-1.5">
      {quotes.map((q, i) => {
        const ok = verified?.[i] ?? true;
        return (
          <blockquote
            key={i}
            className={`rounded-lg border-l-4 px-3 py-1.5 text-xs italic ${ok ? "border-emerald-400 bg-emerald-50 text-emerald-900" : "border-amber-400 bg-amber-50 text-amber-900"}`}
          >
            “{q}”
            <span className="ml-2 not-italic font-semibold">
              {ok ? "✓ found in answer" : "⚠ quote not found in answer — check this"}
            </span>
          </blockquote>
        );
      })}
    </div>
  );
}

export function GradeBreakdown({ rubric, criteria, accent = "#4f46e5" }: { rubric: RubricCriterion[]; criteria: CriterionResult[]; accent?: string }) {
  return (
    <div className="space-y-3">
      {rubric.map((r) => {
        const c = criteria.find((x) => x.criterionId === r.id);
        const score = c?.score ?? 0;
        return (
          <div key={r.id} className="rounded-xl border border-line p-3">
            <div className="flex items-center justify-between gap-3">
              <div className="text-sm font-semibold">{r.name}</div>
              <div className="font-display font-bold">
                {score}
                <span className="text-muted">/{r.maxScore}</span>
              </div>
            </div>
            <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-gray-100">
              <div className="h-full rounded-full" style={{ width: `${(score / r.maxScore) * 100}%`, background: accent }} />
            </div>
            {c?.remark && <p className="mt-2 text-sm text-gray-700">{c.remark}</p>}
            {c && <Evidence quotes={c.evidence} verified={c.evidenceVerified} />}
          </div>
        );
      })}
    </div>
  );
}
