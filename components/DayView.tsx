'use client';

import { useState } from 'react';
import { Q1_START, addDays, daysBetween, dayStatus, dayTotal, emptyDay, format, mondayOf, reminder, sumEntries, weekDays } from '@/lib/logic';
import { dailyQuip, progressLine } from '@/lib/quips';
import { newId, updateDay } from '@/lib/store';
import { MEALS, type AppState, type MealId } from '@/lib/types';
import MealSheet from './MealSheet';
import NumberForm from './NumberForm';
import Sheet from './Sheet';

export default function DayView({ state, date, today, hour, onDate }: { state: AppState; date: string; today: string; hour: number; onDate: (d: string) => void }) {
  const [meal, setMeal] = useState<MealId | null>(null);
  const [totalOpen, setTotalOpen] = useState(false);
  const { settings } = state;
  const day = state.days[date] ?? emptyDay(settings.goal);
  const sum = dayTotal(day);
  const protein = Math.round(sum.protein);
  const hit = dayStatus(day) === 'hit';
  const isToday = date === today;
  const note = isToday ? reminder(state, today, hour) : null;
  const yesterday = state.days[addDays(date, -1)];
  const greeting = hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening';
  const setWater = (n: number) => updateDay(date, (d) => ({ ...d, water: Math.min(30, Math.max(0, d.water + n)) }));

  // The bar holds one segment per meal, and always leaves the goal at full width.
  const scale = Math.max(day.goal, sum.protein);
  const segments = day.total
    ? [{ id: 'total', color: 'sage', protein: sum.protein }]
    : MEALS.map((m) => ({ id: m.id, color: m.color, protein: sumEntries(day.meals[m.id]).protein }));

  return (
    <div className="space-y-4">
      <div className="flex justify-between gap-1" role="group" aria-label="This week">
        {weekDays(mondayOf(date)).map((d) => {
          const active = d === date;
          const status = dayStatus(state.days[d]);
          return (
            <button
              key={d}
              disabled={d > today}
              onClick={() => onDate(d)}
              aria-label={`${format(d, { weekday: 'long', month: 'long', day: 'numeric' })}${status === 'hit' ? ', goal met' : ''}`}
              aria-current={active ? 'date' : undefined}
              className="flex-1 rounded-xl py-2 text-center disabled:opacity-40"
              style={active ? { background: 'var(--surface)', boxShadow: '0 0 0 1px var(--border)' } : undefined}
            >
              <span className="block text-xs muted">{format(d, { weekday: 'narrow' })}</span>
              <span className="num block text-[15px] font-semibold" style={{ color: d === today ? 'var(--accent-ink)' : undefined }}>{format(d, { day: 'numeric' })}</span>
              <span className="mx-auto mt-1 block h-1.5 w-1.5 rounded-full" style={{ background: status === 'hit' ? 'var(--sage-ink)' : status === 'none' ? 'transparent' : 'var(--sage-border)' }} />
            </button>
          );
        })}
      </div>

      <header className="pt-1">
        <p className="eyebrow">{format(date, { weekday: 'long', month: 'short', day: 'numeric' })}</p>
        <h1 className="serif mt-1.5 text-3xl leading-tight">
          {isToday ? `${greeting}${settings.name ? `, ${settings.name}` : ''}` : format(date, { weekday: 'long' })}
        </h1>
        {isToday && <p className="mt-1.5 text-[15px] soft">{dailyQuip(date)}</p>}
        {!isToday && <button className="btn-text" onClick={() => onDate(today)}>Back to today</button>}
      </header>

      {isToday && today < Q1_START && (
        <p className="text-sm soft">
          Q1 starts in {daysBetween(today, Q1_START)} {daysBetween(today, Q1_START) === 1 ? 'day' : 'days'}. Until then, this is a dress rehearsal.
        </p>
      )}

      <section className="card p-5" aria-label="Protein">
        <div className="flex items-end justify-between">
          <p className="num leading-none">
            <span className="serif text-6xl">{protein}</span>
            <span className="ml-2 text-[15px] soft">of {day.goal} g protein</span>
          </p>
        </div>
        <div className="mt-4 flex h-3 gap-0.5 overflow-hidden rounded-full" style={{ background: 'var(--border-light)' }}>
          {segments.map((s) => (
            <span key={s.id} className="grow h-full" style={{ width: `${(s.protein / scale) * 100}%`, flex: 'none', background: `var(--${s.color})`, display: s.protein ? undefined : 'none' }} />
          ))}
        </div>
        <p className="mt-3 text-sm" style={{ color: hit ? 'var(--sage-ink)' : 'var(--text-2)' }} aria-live="polite">
          {progressLine(date, dayStatus(day), sum.protein, day.goal)}
          {settings.showCalories && <span className="num muted"> · {Math.round(sum.calories)} calories</span>}
        </p>
      </section>

      {note && (
        <section className="rounded-2xl p-4" style={{ background: 'var(--accent-bg)', border: '1px solid var(--accent-border)' }} aria-label="Reminder">
          <p className="text-[15px]">{note.text}</p>
          {(note.water || note.meal) && (
            <div className="mt-3 flex flex-wrap gap-2">
              {note.water && <button className="btn btn-line" onClick={() => setWater(1)}>Drank a glass</button>}
              {note.meal && <button className="btn btn-main" onClick={() => setMeal(note.meal)}>Add {note.meal}</button>}
            </div>
          )}
        </section>
      )}

      {day.total ? (
        <section className="card p-4">
          <p className="text-[15px] font-semibold">Logged as one total</p>
          <p className="num mt-0.5 text-sm soft">
            {day.total.protein} g protein{settings.showCalories && day.total.calories !== undefined ? ` · ${day.total.calories} cal` : ''}
          </p>
          <div className="mt-2 flex gap-5">
            <button className="btn-text" onClick={() => setTotalOpen(true)}>Edit total</button>
            <button className="btn-text" onClick={() => updateDay(date, (d) => ({ ...d, total: undefined }))}>Log by meal instead</button>
          </div>
        </section>
      ) : (
        <>
          <section className="card px-4" aria-label="Meals">
            {MEALS.map((m) => {
              const entries = day.meals[m.id];
              const repeat = !entries.length && yesterday && !yesterday.total ? yesterday.meals[m.id] : [];
              return (
                <div key={m.id} className="row py-1">
                  <button className="flex min-h-14 w-full items-center gap-3 py-2 text-left" onClick={() => setMeal(m.id)}>
                    <span className="h-2.5 w-2.5 shrink-0 rounded-full" style={{ background: `var(--${m.color})` }} />
                    <span className="min-w-0 flex-1">
                      <span className="block text-[15px] font-semibold">{m.label}</span>
                      {entries.length > 0 && (
                        <span className="block text-[13px] leading-snug muted">
                          {entries.map((e) => e.name).filter(Boolean).join(', ')}
                        </span>
                      )}
                    </span>
                    {entries.length > 0 ? (
                      <span className="num text-[15px] font-semibold">{Math.round(sumEntries(entries).protein)} g</span>
                    ) : (
                      <span className="text-sm font-semibold" style={{ color: 'var(--accent-ink)' }}>Add</span>
                    )}
                  </button>
                  {repeat.length > 0 && (
                    <button
                      className="btn-text -mt-2 ml-5.5 text-left text-[13px]"
                      onClick={() => updateDay(date, (d) => ({ ...d, meals: { ...d.meals, [m.id]: repeat.map((e) => ({ ...e, id: newId() })) } }))}
                    >
                      Same as {isToday ? 'yesterday' : 'the day before'} ({Math.round(sumEntries(repeat).protein)} g)
                    </button>
                  )}
                </div>
              );
            })}
          </section>
          <button className="btn btn-line w-full" onClick={() => setTotalOpen(true)}>
            Didn&apos;t track meals? Enter your total
          </button>
        </>
      )}

      <section className="card p-4" aria-label="Water">
        <div className="flex items-center gap-3">
          <div className="flex-1">
            <p className="text-[15px] font-semibold">Water</p>
            <p className="num text-[13px] muted" aria-live="polite">{day.water} of {settings.waterGoal} glasses</p>
          </div>
          <button className="round" aria-label="Remove a glass" disabled={day.water === 0} onClick={() => setWater(-1)}>−</button>
          <button className="round" aria-label="Add a glass" onClick={() => setWater(1)}>+</button>
        </div>
        <div className="mt-3 flex gap-1" aria-hidden>
          {Array.from({ length: settings.waterGoal }, (_, i) => (
            <span key={i} className="h-2 flex-1 rounded-full" style={{ background: i < day.water ? 'var(--sage)' : 'var(--border-light)' }} />
          ))}
        </div>
      </section>

      {meal && <MealSheet state={state} date={date} meal={meal} onClose={() => setMeal(null)} />}
      {totalOpen && (
        <Sheet title="Total for the day" onClose={() => setTotalOpen(false)}>
          <p className="mb-4 text-sm soft">A best guess is fine, nobody is auditing you. This replaces the meals for the day.</p>
          <NumberForm
            showCalories={settings.showCalories}
            initial={day.total}
            submitLabel="Save total"
            onSubmit={({ protein: p, calories }) => {
              updateDay(date, (d) => ({ ...d, total: { protein: p, calories } }));
              setTotalOpen(false);
            }}
          />
        </Sheet>
      )}
    </div>
  );
}
