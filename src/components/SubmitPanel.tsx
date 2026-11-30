"use client";

import { useActionState, useEffect, useRef, useState } from "react";
import { submitWork, type SubmitState } from "@/app/actions";
import { DrivePickerButton } from "./DrivePicker";

export function SubmitPanel({ assignmentId, existingText }: { assignmentId: string; existingText?: string }) {
  const [state, action, pending] = useActionState<SubmitState, FormData>(submitWork, {});
  const [fileName, setFileName] = useState("");
  const formRef = useRef<HTMLFormElement>(null);

  // Clear the attached file after a successful submit
  useEffect(() => {
    if (state.ok) {
      setFileName("");
      const input = formRef.current?.querySelector<HTMLInputElement>('input[type="file"]');
      if (input) input.value = "";
    }
  }, [state]);

  return (
    <form ref={formRef} action={action} className="card p-5">
      <input type="hidden" name="assignmentId" value={assignmentId} />
      <h2 className="font-display text-lg font-bold">{existingText ? "Update your submission" : "Your submission"}</h2>
      <p className="mt-1 text-sm text-muted">Type your answer, attach a file, or pick it straight from Google Drive.</p>

      <textarea
        name="text"
        rows={8}
        defaultValue={existingText}
        placeholder="Write your answer here…"
        className="input mt-4 resize-y leading-relaxed"
      />

      <div className="mt-3 flex flex-wrap items-center gap-2">
        <label className="btn btn-ghost cursor-pointer">
          📎 {fileName || "Attach file (PDF, TXT)"}
          <input
            type="file"
            name="file"
            accept=".pdf,.txt,.md"
            className="hidden"
            onChange={(e) => setFileName(e.target.files?.[0]?.name ?? "")}
          />
        </label>
        <DrivePickerButton assignmentId={assignmentId} />
        <button className="btn btn-primary ml-auto" disabled={pending}>
          {pending ? "Submitting…" : "Submit"}
        </button>
      </div>
      {state.error && <p className="mt-3 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">{state.error}</p>}
      {state.ok && <p className="mt-3 rounded-lg bg-emerald-50 px-3 py-2 text-sm text-emerald-700">Submitted ✓ A copy was saved at the time of submission.</p>}
    </form>
  );
}
