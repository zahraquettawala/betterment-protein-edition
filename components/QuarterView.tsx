'use client';

import { Q1_END, Q1_START, addDays, dayStatus, dayTotal, daysBetween, format, inQ1, isLogged, mondayOf, weekDays, weekSummary, type DayStatus } from '@/lib/logic';
import type { AppState } from '@/lib/types';

const STYLE: Record<DayStatus, React.CSSProperties> = {
  hit: { background: 'var(--accent-ink)', color: '#fff' },
  close: { background: 'var(--snack)', color: 'var(--text)' },
  logged: { background: 'var(--border-light)', color: 'var(--text)' },
  none: { border: '1px solid var(--border)', color: 'var(--text-muted)' },
};

export default function QuarterView({ state, today, onDay }: { state: AppState; today: string; onDay: (d: string) => void }) {
  const weeks: string[] = [];
  for (let m = mondayOf(Q1_START); m <= Q1_END; m = addDays(m, 7)) weeks.push(m);
  const past = weeks.flatMap(weekDays).filter((d) => inQ1(d) && d <= today);
  const logged = past.filter((d) => isLogged(state.days[d]));
  const hits = past.filter((d) => dayStatus(state.days[d]) === 'hit').length;
  // Same rule as the Week tab: today joins the average once its goal is met.
  const settled = logged.filter((d) => d < today || dayStatus(state.days[d]) === 'hit');
  const average = settled.length ? Math.round(settled.reduce((t, d) => t + dayTotal(state.days[d]).protein, 0) / settled.length) : 0;
  const metWeeks = today < Q1_START ? 0 : weeks.filter((m) => m <= today).filter((m) => {
    const w = weekSummary(state, m, today);
    return w.hits >= w.target;
  }).length;

  const status =
    today < Q1_START ? `Starts in ${daysBetween(today, Q1_START)} ${daysBetween(today, Q1_START) === 1 ? 'day' : 'days'}`
    : today > Q1_END ? 'Q1 is complete'
    : `Day ${daysBetween(Q1_START, today) + 1} of 90`;

  return (
    <div className="space-y-4">
      <header>
        <p className="eyebrow">January to March 2027</p>
        <h1 className="serif mt-1.5 text-3xl leading-tight">{status}</h1>
      </header>

      <dl className="card num grid grid-cols-3 p-4">
        {[
          [hits, 'goal days'],
          [metWeeks, metWeeks === 1 ? 'week met' : 'weeks met'],
          [average ? `${average} g` : '–', 'daily average'],
        ].map(([value, label]) => (
          <div key={label} className="flex flex-col-reverse">
            <dt className="text-[13px] muted">{label}</dt>
            <dd className="serif text-3xl">{value}</dd>
          </div>
        ))}
      </dl>

      <section className="card p-4" aria-label="Every day in Q1">
        <div className="grid grid-cols-[3.2rem_repeat(7,minmax(0,1fr))] items-center gap-1.5">
          <span />
          {['M', 'T', 'W', 'T', 'F', 'S', 'S'].map((d, i) => <span key={i} className="text-center text-xs muted">{d}</span>)}
          {weeks.map((m) => (
            <div key={m} className="contents">
              <span className="num text-xs muted">{format(m < Q1_START ? Q1_START : m, { month: 'short', day: 'numeric' })}</span>
              {weekDays(m).map((d) => {
                if (!inQ1(d)) return <span key={d} />;
                const status = dayStatus(state.days[d]);
                const total = Math.round(dayTotal(state.days[d]).protein);
                return (
                  <button
                    key={d}
                    disabled={d > today}
                    onClick={() => onDay(d)}
                    aria-label={`${format(d, { month: 'long', day: 'numeric' })}, ${status === 'none' ? 'nothing logged' : `${total} grams${status === 'hit' ? ', goal met' : ''}`}`}
                    className="num h-9 rounded-md text-xs font-semibold disabled:opacity-50"
                    style={{ ...STYLE[status], outline: d === today ? '2px solid var(--accent-ink)' : undefined, outlineOffset: 1 }}
                  >
                    {status === 'none' ? '' : total}
                  </button>
                );
              })}
            </div>
          ))}
        </div>
        <div className="mt-4 flex flex-wrap gap-x-4 gap-y-1.5 text-[13px] soft">
          {([['hit', 'Goal met'], ['close', 'Close'], ['logged', 'Logged']] as const).map(([s, label]) => (
            <span key={s} className="flex items-center gap-1.5"><span className="h-3.5 w-3.5 rounded" style={STYLE[s]} />{label}</span>
          ))}
        </div>
      </section>
      <p className="text-[13px] muted">Numbers are grams of protein. Tap any past day to add or fix it.</p>
    </div>
  );
}
