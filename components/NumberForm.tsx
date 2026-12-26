'use client';

import { useState } from 'react';

export function parseAmount(text: string, max: number): number | null {
  const n = Number(text.trim().replace(',', '.'));
  return text.trim() !== '' && Number.isFinite(n) && n >= 0 && n <= max ? Math.round(n * 10) / 10 : null;
}

// Protein, plus calories only when she has turned them on.
export default function NumberForm({
  withName = false,
  showCalories,
  initial,
  submitLabel,
  onSubmit,
}: {
  withName?: boolean;
  showCalories: boolean;
  initial?: { protein: number; calories?: number };
  submitLabel: string;
  onSubmit: (v: { name: string; protein: number; calories?: number }) => void;
}) {
  const [name, setName] = useState('');
  const [protein, setProtein] = useState(initial ? String(initial.protein) : '');
  const [calories, setCalories] = useState(initial?.calories !== undefined ? String(initial.calories) : '');
  const p = parseAmount(protein, withName ? 500 : 1000);
  const c = parseAmount(calories, 20000);
  const ok = p !== null && p > 0 && (calories.trim() === '' || c !== null);

  return (
    <form
      className="space-y-3"
      onSubmit={(e) => {
        e.preventDefault();
        if (!ok || p === null) return;
        onSubmit({ name: name.trim(), protein: p, calories: c ?? initial?.calories });
      }}
    >
      <div className="flex gap-3">
        <label className="block flex-1 min-w-0 text-sm font-medium">
          Protein (g)
          <input className="field mt-1" inputMode="decimal" value={protein} onChange={(e) => setProtein(e.target.value)} autoComplete="off" autoFocus />
        </label>
        {showCalories && (
          <label className="block flex-1 min-w-0 text-sm font-medium">
            Calories <span className="muted">(optional)</span>
            <input className="field mt-1" inputMode="decimal" value={calories} onChange={(e) => setCalories(e.target.value)} />
          </label>
        )}
      </div>
      {withName && (
        <label className="block text-sm font-medium">
          What was it? <span className="muted">(optional)</span>
          <input className="field mt-1" value={name} maxLength={60} autoComplete="off" onChange={(e) => setName(e.target.value)} />
        </label>
      )}
      <button className="btn btn-main w-full" disabled={!ok}>{submitLabel}</button>
    </form>
  );
}
