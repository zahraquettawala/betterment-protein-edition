'use client';

import { useMemo, useState } from 'react';
import { STARTER_BLOCKS } from '@/lib/foods';
import { sumEntries } from '@/lib/logic';
import { newId, update, updateDay } from '@/lib/store';
import { MEALS, type AppState, type Block, type Entry, type MealId } from '@/lib/types';
import NumberForm from './NumberForm';
import Sheet from './Sheet';

const round = (n: number) => Math.round(n * 10) / 10;

export default function MealSheet({ state, date, meal, onClose }: { state: AppState; date: string; meal: MealId; onClose: () => void }) {
  const [creating, setCreating] = useState(false);
  const [editing, setEditing] = useState(false);
  const [search, setSearch] = useState('');
  const { showCalories } = state.settings;
  const entries = state.days[date]?.meals[meal] ?? [];
  const label = MEALS.find((m) => m.id === meal)!.label;
  const sum = sumEntries(entries);

  // Her most-used blocks float to the top. Worked out when the sheet opens, so
  // blocks don't jump around under her thumb while she's tapping.
  const [uses] = useState(() => {
    const count: Record<string, number> = {};
    for (const day of Object.values(state.days)) for (const m of MEALS) for (const e of day.meals[m.id]) count[e.id] = (count[e.id] ?? 0) + 1;
    return count;
  });
  const blocks = useMemo(() => {
    const q = search.trim().toLowerCase();
    return [...state.blocks, ...STARTER_BLOCKS]
      .filter((b) => b.name.toLowerCase().includes(q))
      .sort((a, b) => (uses[b.id] ?? 0) - (uses[a.id] ?? 0));
  }, [state.blocks, search, uses]);

  const setEntries = (change: (e: Entry[]) => Entry[]) =>
    updateDay(date, (d) => ({ ...d, meals: { ...d.meals, [meal]: change(d.meals[meal]) } }));
  const step = (id: string, by: number) =>
    setEntries((list) => list.map((e) => (e.id === id ? { ...e, qty: Math.min(20, e.qty + by) } : e)).filter((e) => e.qty > 0));
  const add = (b: Block) =>
    setEntries((list) => (list.some((e) => e.id === b.id) ? list.map((e) => (e.id === b.id ? { ...e, qty: Math.min(20, e.qty + 1) } : e)) : [...list, { ...b, qty: 1 }]));

  return (
    <Sheet title={label} onClose={onClose}>
      <p className="num text-sm soft" aria-live="polite">
        <span className="font-semibold" style={{ color: 'var(--text)' }}>{Math.round(sum.protein)} g protein</span>
        {showCalories && ` · ${Math.round(sum.calories)} cal`}
      </p>

      {entries.length > 0 && (
        <ul className="card mt-3 px-4">
          {entries.map((e) => (
            <li key={e.id} className="row flex items-center gap-3 py-2.5">
              <span className="flex-1 min-w-0">
                <span className="block text-[15px] font-semibold leading-snug">{e.name}</span>
                <span className="num block text-[13px] muted">
                  {round(e.protein * e.qty)} g{showCalories && e.calories !== undefined ? ` · ${Math.round(e.calories * e.qty)} cal` : ''}
                </span>
              </span>
              <button className="round" aria-label={`Less ${e.name}`} onClick={() => step(e.id, -0.5)}>−</button>
              <span className="num w-7 text-center text-[15px] font-semibold">{e.qty}</span>
              <button className="round" aria-label={`More ${e.name}`} onClick={() => step(e.id, 0.5)}>+</button>
            </li>
          ))}
        </ul>
      )}

      {creating ? (
        <div className="card mt-4 p-4">
          <div className="flex items-center justify-between">
            <h3 className="font-semibold">New block</h3>
            <button className="btn-text" onClick={() => setCreating(false)}>Cancel</button>
          </div>
          <NumberForm
            withName
            showCalories={showCalories}
            submitLabel={`Save and add to ${label.toLowerCase()}`}
            onSubmit={(v) => {
              const block: Block = { id: newId(), ...v };
              update((s) => ({ ...s, blocks: [block, ...s.blocks] }));
              add(block);
              setCreating(false);
              setSearch('');
            }}
          />
        </div>
      ) : (
        <button className="btn btn-line mt-4 w-full" onClick={() => setCreating(true)}>Make your own block</button>
      )}

      <div className="mt-4 flex items-center gap-3">
        <input className="field" type="search" aria-label="Search blocks" placeholder="Search blocks" value={search} onChange={(e) => setSearch(e.target.value)} style={{ background: 'var(--surface)' }} />
        {state.blocks.length > 0 && (
          <button className="btn-text shrink-0" onClick={() => setEditing(!editing)}>{editing ? 'Finish' : 'Edit mine'}</button>
        )}
      </div>

      <div className="mt-3 grid grid-cols-2 gap-2">
        {blocks.map((b) => {
          const mine = b.id.startsWith('my-');
          const removing = editing && mine;
          return (
            <button
              key={b.id}
              disabled={editing && !mine}
              className="card flex items-start justify-between gap-2 px-3.5 py-3 text-left disabled:opacity-40"
              onClick={() => (removing ? update((s) => ({ ...s, blocks: s.blocks.filter((x) => x.id !== b.id) })) : add(b))}
            >
              <span className="min-w-0">
                <span className="block text-[15px] font-semibold leading-snug break-words">{b.name}</span>
                <span className="block text-[13px] muted">{removing ? 'Tap to remove' : (b.serving ?? 'My block')}</span>
              </span>
              <span className="num shrink-0 text-[15px] font-semibold" style={{ color: 'var(--accent-ink)' }}>{b.protein} g</span>
            </button>
          );
        })}
      </div>
      {blocks.length === 0 && <p className="mt-3 text-sm muted">No match. Make it your own block above.</p>}
      <p className="mt-4 text-[13px] muted">Amounts are typical for that serving. If your label says something different, go with the label.</p>
    </Sheet>
  );
}
