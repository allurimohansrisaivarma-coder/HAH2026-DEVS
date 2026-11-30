"use client";

import { useTransition } from "react";
import { setTheme } from "@/app/actions";
import { THEMES } from "@/lib/themes";

export function ThemePicker({ current }: { current: string }) {
  const [pending, start] = useTransition();
  return (
    <div className={`grid grid-cols-2 gap-3 sm:grid-cols-3 ${pending ? "opacity-60" : ""}`}>
      {THEMES.map((t) => {
        const active = t.id === current;
        return (
          <button
            key={t.id}
            onClick={() => start(() => setTheme(t.id))}
            className="rounded-2xl border-2 p-4 text-left transition hover:-translate-y-0.5"
            style={{ borderColor: active ? t.accent : "var(--line)", background: active ? t.accentSoft : "white" }}
          >
            <div className="text-2xl">{t.emoji}</div>
            <div className="font-display mt-2 font-bold" style={{ color: t.accent }}>
              {t.name}
            </div>
            <div className="mt-1 text-xs text-muted">{t.tagline}</div>
            <div className="mt-2 flex flex-wrap gap-1">
              {t.tiers.map((tier) => (
                <span key={tier.name} className="h-1.5 flex-1 rounded-full" style={{ background: tier.color }} title={tier.name} />
              ))}
            </div>
            {active && <div className="mt-2 text-xs font-bold" style={{ color: t.accent }}>✓ Your league</div>}
          </button>
        );
      })}
    </div>
  );
}
