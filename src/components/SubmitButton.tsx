"use client";

import { useEffect, useRef, useState } from "react";
import { useFormStatus } from "react-dom";
import { Icon, Spinner } from "./Icon";

/**
 * Form button with built-in feedback: a spinner while the server action runs,
 * then a brief "Saved" confirmation for forms that stay on the page.
 */
export function SubmitButton({
  children,
  className = "btn btn-primary",
  pendingLabel = "Saving…",
  doneLabel = "Saved",
}: {
  children: React.ReactNode;
  className?: string;
  pendingLabel?: string;
  doneLabel?: string | null;
}) {
  const { pending } = useFormStatus();
  const [done, setDone] = useState(false);
  const was = useRef(false);

  useEffect(() => {
    if (was.current && !pending && doneLabel) {
      setDone(true);
      const t = setTimeout(() => setDone(false), 1800);
      was.current = pending;
      return () => clearTimeout(t);
    }
    was.current = pending;
  }, [pending, doneLabel]);

  return (
    <button className={className} disabled={pending} aria-busy={pending}>
      {pending ? (
        <>
          <Spinner /> {pendingLabel}
        </>
      ) : done ? (
        <span className="pop inline-flex items-center gap-1.5">
          <Icon name="check" className="h-4 w-4" /> {doneLabel}
        </span>
      ) : (
        children
      )}
    </button>
  );
}
