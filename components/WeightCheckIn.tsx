'use client';

import { useState } from 'react';
import { format, mondayOf } from '@/lib/logic';
import { update } from '@/lib/store';
import type { AppState, Weight } from '@/lib/types';
import { parseAmount } from './NumberForm';

const LB_PER_KG = 2.20462;
function inUnit(w: Weight, unit: 'lb' | 'kg'): number {
  const v = w.unit === unit ? w.value : unit === 'lb' ? w.value * LB_PER_KG : w.value / LB_PER_KG;
  return Math.round(v * 10) / 10;
}

// Optional by design: no targets, no up or down arrows, and skipping is one tap.
export default function WeightCheckIn({ state, today }: { state: AppState; today: string }) {
  const week = mondayOf(today);
  const unit = state.settings.weightUnit;
  const entry = state.weights.find((w) => w.week === week);
  const skipped = state.skippedWeighIns.includes(week);
  const [text, setText] = useState('');
  const [editing, setEditing] = useState(false);
  const value = parseAmount(text, 1500);
  const recent = [...state.weights].sort((a, b) => b.week.localeCompare(a.week)).slice(0, 6);

  const save = (e: React.FormEvent) => {
    e.preventDefault();
    if (!value) return;
    update((s) => ({
      ...s,
      weights: [...s.weights.filter((w) => w.week !== week), { week, date: today, value, unit }],
      skippedWeighIns: s.skippedWeighIns.filter((w) => w !== week),
    }));
    setEditing(false);
    setText('');
  };

  return (
    <section className="card p-4" aria-label="Weight check-in">
      <h2 className="text-[15px] font-semibold">Weight check-in <span className="font-normal muted">(optional)</span></h2>
      {skipped && !editing ? (
        <p className="mt-1 text-sm soft">
          Skipped this week. <button className="btn-text ml-1" onClick={() => setEditing(true)}>Add it after all</button>
        </p>
      ) : entry && !editing ? (
        <p className="mt-1 text-sm soft">
          Checked in this week.
          <button className="btn-text ml-3" onClick={() => { setText(String(inUnit(entry, unit))); setEditing(true); }}>Edit</button>
        </p>
      ) : (
        <form onSubmit={save} className="mt-3 flex items-center gap-2">
          <input className="field flex-1 min-w-0" inputMode="decimal" aria-label={`Weight in ${unit === 'lb' ? 'pounds' : 'kilograms'}`} placeholder={`Weight in ${unit}`} value={text} onChange={(e) => setText(e.target.value)} />
          <button className="btn btn-main" disabled={!value}>Save</button>
          <button
            type="button"
            className="btn-text px-2"
            onClick={() => {
              setEditing(false);
              if (!entry && !skipped) update((s) => ({ ...s, skippedWeighIns: [...s.skippedWeighIns, week] }));
            }}
          >
            {editing ? 'Cancel' : 'Skip'}
          </button>
        </form>
      )}
      {recent.length > 0 && (
        <ul className="mt-2">
          {recent.map((w) => (
            <li key={w.week} className="row num flex justify-between py-2 text-sm">
              <span className="muted">{format(w.date, { month: 'short', day: 'numeric' })}</span>
              <span className="font-medium">{inUnit(w, unit)} {unit}</span>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
