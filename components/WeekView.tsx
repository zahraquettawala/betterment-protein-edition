'use client';

import { useState } from 'react';
import { addDays, dayStatus, dayTotal, format, inQ1, mealTip, mondayOf, sumEntries, weekDays, weekSummary } from '@/lib/logic';
import { MEALS, type AppState } from '@/lib/types';
import WeightCheckIn from './WeightCheckIn';

const CHART = 150;

export default function WeekView({ state, today, onDay }: { state: AppState; today: string; onDay: (d: string) => void }) {
  const [monday, setMonday] = useState(mondayOf(today));
  const days = weekDays(monday);
  const sum = weekSummary(state, monday, today);
  const tip = mealTip(state, days);
  const isThisWeek = monday === mondayOf(today);
  const { goal } = state.settings;
  const max = Math.max(goal * 1.2, ...days.map((d) => dayTotal(state.days[d]).protein));

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <button className="round" aria-label="Previous week" onClick={() => setMonday(addDays(monday, -7))}>‹</button>
        <p className="text-[15px] font-semibold">
          {isThisWeek ? 'This week' : `${format(days[0], { month: 'short', day: 'numeric' })} to ${format(days[6], { month: 'short', day: 'numeric' })}`}
        </p>
        <button className="round" aria-label="Next week" disabled={isThisWeek} onClick={() => setMonday(addDays(monday, 7))}>›</button>
      </div>

      <header>
        <h1 className="serif text-3xl leading-tight">{sum.headline}</h1>
        <p className="mt-1.5 text-[15px] soft">{sum.detail}</p>
      </header>

      <section className="card p-4" aria-label="Protein by day">
        <div className="num mb-4 flex gap-6">
          <p><span className="serif text-3xl">{sum.hits}</span><span className="text-sm soft"> of {sum.target} goal days</span></p>
          {sum.average > 0 && <p><span className="serif text-3xl">{sum.average}</span><span className="text-sm soft"> g average</span></p>}
        </div>
        <div className="relative flex gap-2" style={{ paddingTop: 20 }}>
          <div className="pointer-events-none absolute inset-x-0 z-10" style={{ top: 20 + CHART * (1 - goal / max), borderTop: '1.5px dashed var(--text-2)' }}>
            <span className="num absolute right-0 bottom-0.5 text-xs font-semibold" style={{ background: 'var(--surface)', paddingLeft: 4 }}>Goal {goal} g</span>
          </div>
          {days.map((d) => {
            const day = state.days[d];
            const total = Math.round(dayTotal(day).protein);
            const parts = !day ? [] : day.total ? [{ id: 'total', p: total }] : MEALS.map((m) => ({ id: m.id, p: sumEntries(day.meals[m.id]).protein }));
            return (
              <button key={d} disabled={d > today} onClick={() => onDay(d)} className="min-w-0 flex-1 text-center disabled:opacity-50" aria-label={`${format(d, { weekday: 'long' })}, ${total ? `${total} grams` : 'nothing logged'}`}>
                <span className="flex flex-col-reverse gap-px overflow-hidden rounded-md" style={{ height: CHART, background: 'var(--bg)' }}>
                  {parts.map((p) => (
                    <span key={p.id} className="block shrink-0" style={{ height: `${(p.p / max) * 100}%`, background: p.id === 'total' ? 'var(--lunch)' : `var(--${p.id})`, display: p.p ? undefined : 'none' }} />
                  ))}
                </span>
                <span className="mt-1.5 block text-xs" style={{ color: d === today ? 'var(--accent-ink)' : 'var(--text-2)', fontWeight: d === today ? 700 : 400 }}>{format(d, { weekday: 'short' })}</span>
                <span className="num block text-[13px] font-semibold" style={{ color: dayStatus(day) === 'hit' ? 'var(--accent-ink)' : undefined }}>{total || '–'}</span>
              </button>
            );
          })}
        </div>
        <div className="mt-3 flex flex-wrap gap-x-4 gap-y-1">
          {MEALS.map((m) => (
            <span key={m.id} className="flex items-center gap-1.5 text-[13px] soft">
              <span className="h-2.5 w-2.5 rounded-full" style={{ background: `var(--${m.id})` }} />
              {m.label}
            </span>
          ))}
        </div>
      </section>

      {tip && <p className="card p-4 text-[15px]">{tip}</p>}
      {days.some(inQ1) && !days.every(inQ1) && today >= '2027-01-01' && (
        <p className="text-[13px] muted">This is a short week. Only the days inside Q1 count toward the goal.</p>
      )}
      {state.settings.weightCheckIn && isThisWeek && <WeightCheckIn state={state} today={today} />}
    </div>
  );
}
