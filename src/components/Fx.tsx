"use client";

import { useEffect, useState } from "react";

/** Counts up from 0 to `value` when it first renders. */
export function CountUp({ value, duration = 900, className }: { value: number; duration?: number; className?: string }) {
  const [n, setN] = useState(0);
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setN(value);
      return;
    }
    let raf = 0;
    const start = performance.now();
    const tick = (t: number) => {
      const p = Math.min(1, (t - start) / duration);
      setN(Math.round(value * (1 - Math.pow(1 - p, 3))));
      if (p < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [value, duration]);
  return <span className={className}>{n}</span>;
}

/** One-off confetti burst in the theme's colours (used on promotion). */
export function Confetti({ colors, pieces = 80 }: { colors: string[]; pieces?: number }) {
  const [items, setItems] = useState<Array<{ left: number; delay: number; dx: number; rot: number; color: string; w: number; h: number; dur: number }>>([]);
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    setItems(
      Array.from({ length: pieces }, (_, i) => ({
        left: Math.random() * 100,
        delay: Math.random() * 0.6,
        dx: (Math.random() - 0.5) * 240,
        rot: (Math.random() - 0.5) * 1080,
        color: colors[i % colors.length],
        w: 6 + Math.random() * 6,
        h: 8 + Math.random() * 10,
        dur: 2.2 + Math.random() * 1.6,
      })),
    );
    const t = setTimeout(() => setItems([]), 4500);
    return () => clearTimeout(t);
  }, [colors, pieces]);
  if (!items.length) return null;
  return (
    <div className="pointer-events-none fixed inset-0 z-50 overflow-hidden" aria-hidden>
      {items.map((p, i) => (
        <span
          key={i}
          className="absolute top-0 rounded-sm"
          style={
            {
              left: `${p.left}%`,
              width: p.w,
              height: p.h,
              background: p.color,
              animation: `confetti-fall ${p.dur}s ${p.delay}s cubic-bezier(0.2,0.6,0.4,1) both`,
              "--dx": `${p.dx}px`,
              "--rot": `${p.rot}deg`,
            } as React.CSSProperties
          }
        />
      ))}
    </div>
  );
}
