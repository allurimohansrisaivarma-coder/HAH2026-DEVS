"use client";

import { useState } from "react";

type Row = { name: string; desc: string; max: number };

export function RubricEditor() {
  const [rows, setRows] = useState<Row[]>([
    { name: "Understanding", desc: "Shows correct understanding of the key idea.", max: 4 },
    { name: "Evidence & examples", desc: "Uses relevant, correct examples.", max: 4 },
    { name: "Communication", desc: "Clear, organised, correct terminology.", max: 2 },
  ]);
  const total = rows.reduce((s, r) => s + (Number(r.max) || 0), 0);
  const update = (i: number, patch: Partial<Row>) => setRows(rows.map((r, j) => (j === i ? { ...r, ...patch } : r)));

  return (
    <div>
      <div className="space-y-2">
        {rows.map((r, i) => (
          <div key={i} className="grid gap-2 rounded-xl border border-line p-3 sm:grid-cols-[1fr_2fr_80px_32px]">
            <input name="c_name" value={r.name} onChange={(e) => update(i, { name: e.target.value })} className="input" placeholder="Criterion" required />
            <input name="c_desc" value={r.desc} onChange={(e) => update(i, { desc: e.target.value })} className="input" placeholder="What earns full marks?" />
            <input name="c_max" type="number" min={1} value={r.max} onChange={(e) => update(i, { max: Number(e.target.value) })} className="input text-center" />
            <button type="button" onClick={() => setRows(rows.filter((_, j) => j !== i))} className="text-muted hover:text-red-600" aria-label="Remove">
              ✕
            </button>
          </div>
        ))}
      </div>
      <div className="mt-2 flex items-center justify-between">
        <button type="button" className="btn btn-ghost text-xs" onClick={() => setRows([...rows, { name: "", desc: "", max: 2 }])}>
          + Add criterion
        </button>
        <span className="text-sm font-semibold">Total: {total} marks</span>
      </div>
    </div>
  );
}
