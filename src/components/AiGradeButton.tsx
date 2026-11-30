"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { gradeWithAI } from "@/app/actions";

export function AiGradeButton({ submissionId, regrade }: { submissionId: string; regrade?: boolean }) {
  const router = useRouter();
  const [pending, start] = useTransition();
  const [error, setError] = useState("");
  return (
    <div>
      <button
        className={`btn ${regrade ? "btn-ghost" : "btn-primary"} w-full`}
        disabled={pending}
        onClick={() =>
          start(async () => {
            setError("");
            const res = await gradeWithAI(submissionId);
            if (res.error) setError(res.error);
            router.refresh();
          })
        }
      >
        {pending ? (
          <>
            <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/40 border-t-white" /> Reading against the rubric…
          </>
        ) : regrade ? (
          "↻ Re-run AI grading"
        ) : (
          "✨ Grade with AI"
        )}
      </button>
      {error && <p className="mt-2 rounded-lg bg-red-50 px-3 py-2 text-xs text-red-700">AI grading failed: {error}</p>}
    </div>
  );
}
