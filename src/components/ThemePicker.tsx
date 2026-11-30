"use client";

import { useState, useTransition } from "react";
import { setTheme } from "@/app/actions";
import { getTheme, THEMES } from "@/lib/themes";

/** Compact "current league" row that expands into the full league chooser. */
export function LeaguePicker({ current }: { current: string }) {
  const [open, setOpen] = useState(false);
  const [pending, start] = useTransition();
  const [selected, setSelected] = useState(current);
  const t = getTheme(selected);

  return (
    <div className="card overflow-hidden">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        className="flex w-full items-center gap-4 p-4 text-left transition hover:bg-brand-soft/50"
        aria-expanded={open}
      >
        <span className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl text-2xl text-white shadow" style={{ background: `linear-gradient(135deg, ${t.accent}, ${t.ink})` }}>
          {t.emoji}
        </span>
        <div className="min-w-0 flex-1">
          <div className="text-xs font-semibold uppercase tracking-wider text-muted">Your league</div>
          <div className="font-display text-lg font-bold" style={{ color: t.accent }}>
            {t.name}
          </div>
          <div className="truncate text-xs text-muted">{t.tagline}</div>
        </div>
        <span className="hidden text-xs font-semibold text-brand sm:inline">{open ? "Close" : "Change"}</span>
        <span className={`grid h-8 w-8 place-items-center rounded-full bg-brand-soft text-brand transition-transform duration-300 ${open ? "rotate-180" : ""}`}>▾</span>
      </button>

      <div className={`grid transition-all duration-300 ease-out ${open ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0"}`}>
        <div className="overflow-hidden">
          <div className={`grid grid-cols-2 gap-3 border-t border-line p-4 sm:grid-cols-3 ${pending ? "opacity-60" : ""}`}>
            {THEMES.map((th) => {
              const active = th.id === selected;
              return (
                <button
                  key={th.id}
                  type="button"
                  onClick={() => {
                    setSelected(th.id);
                    start(async () => {
                      await setTheme(th.id);
                      setOpen(false);
                    });
                  }}
                  className="group relative overflow-hidden rounded-2xl border-2 p-3 text-left transition hover:-translate-y-0.5 hover:shadow-md"
                  style={{ borderColor: active ? th.accent : "var(--line)", background: active ? th.accentSoft : "white" }}
                >
                  <div className="h-1.5 w-full rounded-full" style={{ background: th.pattern }} />
                  <div className="mt-2 text-2xl transition-transform group-hover:scale-110">{th.emoji}</div>
                  <div className="font-display mt-1 text-sm font-bold" style={{ color: th.accent }}>
                    {th.name}
                  </div>
                  <div className="mt-0.5 line-clamp-2 text-[11px] text-muted">{th.tiers.map((x) => x.name).join(" → ")}</div>
                  {active && (
                    <span className="absolute right-2 top-3 grid h-5 w-5 place-items-center rounded-full text-[10px] text-white" style={{ background: th.accent }}>
                      ✓
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
