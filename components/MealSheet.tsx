'use client';

import { addDays, favorites, sumEntries } from '@/lib/logic';
import { newId, updateDay } from '@/lib/store';
import { MEALS, type AppState, type Entry, type MealId } from '@/lib/types';
import NumberForm from './NumberForm';
import Sheet from './Sheet';

export default function MealSheet({ state, date, meal, onClose }: { state: AppState; date: string; meal: MealId; onClose: () => void }) {
  const { showCalories } = state.settings;
  const entries = state.days[date]?.meals[meal] ?? [];
  const label = MEALS.find((m) => m.id === meal)!.label;
  const again = favorites(state, 6);
  const before = state.days[addDays(date, -1)];
  const repeat = entries.length || !before || before.total ? [] : before.meals[meal];

  const setEntries = (change: (e: Entry[]) => Entry[]) =>
    updateDay(date, (d) => ({ ...d, meals: { ...d.meals, [meal]: change(d.meals[meal]) } }));
  const add = (e: Omit<Entry, 'id'>) => {
    setEntries((list) => [...list, { ...e, id: newId() }]);
    onClose();
  };

  return (
    <Sheet title={label} onClose={onClose}>
      {entries.length > 0 && (
        <div className="card mb-5 px-4">
          <ul>
            {entries.map((e) => (
              <li key={e.id} className="row flex items-center gap-3 py-1.5">
                <span className="min-w-0 flex-1 break-words text-[15px]">{e.name || 'Protein'}</span>
                <span className="num text-[15px] font-semibold">
                  {e.protein} g{showCalories && e.calories !== undefined ? ` · ${e.calories} cal` : ''}
                </span>
                <button className="btn-text" aria-label={`Remove ${e.name || `${e.protein} grams`}`} onClick={() => setEntries((list) => list.filter((x) => x.id !== e.id))}>
                  Remove
                </button>
              </li>
            ))}
          </ul>
          {entries.length > 1 && (
            <p className="num py-3 text-right text-sm soft" style={{ borderTop: '1px solid var(--border-light)' }}>
              {Math.round(sumEntries(entries).protein)} g in total
            </p>
          )}
        </div>
      )}

      <NumberForm withName showCalories={showCalories} submitLabel={entries.length ? `Add more to ${label.toLowerCase()}` : `Add ${label.toLowerCase()}`} onSubmit={add} />

      {repeat.length > 0 && (
        <button
          className="btn btn-line mt-3 w-full"
          onClick={() => {
            setEntries(() => repeat.map((e) => ({ ...e, id: newId() })));
            onClose();
          }}
        >
          Same as the day before ({Math.round(sumEntries(repeat).protein)} g)
        </button>
      )}

      {again.length > 0 && (
        <div className="mt-6">
          <h3 className="text-sm font-medium">Add again</h3>
          <div className="mt-2 flex flex-wrap gap-2">
            {again.map((e) => (
              <button key={e.id} className="btn btn-line" onClick={() => add({ name: e.name, protein: e.protein, calories: e.calories })}>
                {e.name} <span className="num" style={{ color: 'var(--accent-ink)' }}>{e.protein} g</span>
              </button>
            ))}
          </div>
        </div>
      )}
    </Sheet>
  );
}
