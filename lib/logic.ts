import { MEALS, type AppState, type Day, type Entry, type MealId } from './types.ts';

export const Q1_START = '2027-01-01';
export const Q1_END = '2027-03-31';
const CLOSE = 0.85;

// ---- Dates. Always local calendar days, never UTC, so the day flips at her midnight.
export function toKey(d: Date): string {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}
export function fromKey(key: string): Date {
  const [y, m, d] = key.split('-').map(Number);
  return new Date(y, m - 1, d, 12);
}
export function addDays(key: string, n: number): string {
  const d = fromKey(key);
  d.setDate(d.getDate() + n);
  return toKey(d);
}
export function mondayOf(key: string): string {
  return addDays(key, -((fromKey(key).getDay() + 6) % 7));
}
export function weekDays(monday: string): string[] {
  return Array.from({ length: 7 }, (_, i) => addDays(monday, i));
}
export function daysBetween(a: string, b: string): number {
  return Math.round((fromKey(b).getTime() - fromKey(a).getTime()) / 86400000);
}
export function inQ1(key: string): boolean {
  return key >= Q1_START && key <= Q1_END;
}
export function format(key: string, opts: Intl.DateTimeFormatOptions): string {
  return fromKey(key).toLocaleDateString('en-US', opts);
}

// ---- Totals
export function sumEntries(entries: Entry[]): { protein: number; calories: number } {
  return entries.reduce(
    (t, e) => ({ protein: t.protein + e.protein, calories: t.calories + (e.calories ?? 0) }),
    { protein: 0, calories: 0 },
  );
}
export function emptyDay(goal: number): Day {
  return { meals: { breakfast: [], lunch: [], snack: [], dinner: [], drinks: [] }, water: 0, goal };
}
export function dayTotal(day: Day | undefined): { protein: number; calories: number } {
  if (!day) return { protein: 0, calories: 0 };
  if (day.total) return { protein: day.total.protein, calories: day.total.calories ?? 0 };
  return sumEntries(MEALS.flatMap((m) => day.meals[m.id]));
}
export function isLogged(day: Day | undefined): boolean {
  return !!day && (!!day.total || MEALS.some((m) => day.meals[m.id].length > 0));
}

export type DayStatus = 'hit' | 'close' | 'logged' | 'none';
export function dayStatus(day: Day | undefined): DayStatus {
  if (!day || !isLogged(day)) return 'none';
  const p = dayTotal(day).protein;
  if (p >= day.goal) return 'hit';
  return p >= day.goal * CLOSE ? 'close' : 'logged';
}

// ---- The weekly read
export type WeekSummary = {
  hits: number;
  logged: number;
  target: number;
  average: number;
  headline: string;
  detail: string;
};

export function weekSummary(state: AppState, monday: string, today: string): WeekSummary {
  const all = weekDays(monday);
  // Q1 starts on a Friday and ends on a Wednesday. In those short weeks only the
  // Q1 days count, and the weekly goal shrinks to match.
  const q1Days = all.filter(inQ1);
  const days = q1Days.length > 0 && today >= Q1_START ? q1Days : all;
  const target = Math.max(1, Math.round((state.settings.daysPerWeek * days.length) / 7));

  const past = days.filter((d) => d <= today);
  const statuses = past.map((d) => dayStatus(state.days[d]));
  const hits = statuses.filter((s) => s === 'hit').length;
  const close = statuses.filter((s) => s === 'close').length;
  const loggedDays = past.filter((d) => isLogged(state.days[d]));
  // Today is still being eaten, so it only joins the average once it is a hit.
  const settled = loggedDays.filter((d) => d < today || dayStatus(state.days[d]) === 'hit');
  const average = settled.length
    ? Math.round(settled.reduce((t, d) => t + dayTotal(state.days[d]).protein, 0) / settled.length)
    : 0;
  const daysLeft = days.filter((d) => d > today || (d === today && dayStatus(state.days[d]) !== 'hit')).length;
  const need = target - hits;
  const over = days[days.length - 1] < today;
  const n = (count: number, word: string) => `${count} ${word}${count === 1 ? '' : 's'}`;
  const missing = past.filter((d) => d < today && !isLogged(state.days[d])).length;

  let headline: string;
  let detail: string;
  if (need <= 0) {
    headline = 'You met your weekly goal.';
    detail = `${n(hits, 'goal day')}, and you were aiming for ${target}. Take a bow.`;
  } else if (over) {
    if (loggedDays.length === 0) {
      headline = 'Nothing logged this week.';
      detail = 'Very mysterious. You can still fill in any day by tapping it.';
    } else if (average >= state.settings.goal) {
      headline = 'A strong week on average.';
      detail = `You averaged ${average} g on the days you logged, with ${n(hits, 'goal day')}.`;
    } else {
      headline = `${n(hits, 'goal day')} this week.`;
      detail = close > 0 ? `${n(close, 'more day')} came really close.` : `You averaged ${average} g on the days you logged.`;
    }
  } else if (loggedDays.length === 0) {
    headline = 'A fresh week.';
    detail = `You're aiming for ${n(target, 'goal day')}. Any ${target} will do, we're not picky.`;
  } else if (need < daysLeft) {
    headline = "You're on track.";
    detail = `${n(need, 'more goal day')} to go, with ${n(daysLeft, 'day')} left.`;
  } else if (need === daysLeft) {
    headline = 'Still within reach.';
    detail = need === 1 ? 'One more goal day gets you there.' : `Hit your goal on the ${daysLeft} days left and you're there.`;
  } else {
    headline = `${n(hits, 'goal day')} so far.`;
    detail = 'The full goal is out of reach this week, and every solid day still counts.';
  }
  if (missing > 0 && need > 0 && loggedDays.length > 0) {
    detail += ` ${n(missing, 'day')} ${missing === 1 ? "isn't" : "aren't"} logged, so the real picture may be better.`;
  }
  return { hits, logged: loggedDays.length, target, average, headline, detail };
}

// Which main meal has the most room. Needs three meal-by-meal days to say anything.
export function mealTip(state: AppState, days: string[]): string | null {
  const mains: MealId[] = ['breakfast', 'lunch', 'dinner'];
  const full = days
    .map((d) => state.days[d])
    .filter((d): d is Day => !!d && !d.total && mains.every((m) => d.meals[m].length > 0));
  if (full.length < 3) return null;
  const averages = mains.map((m) => ({
    m,
    avg: Math.round(full.reduce((t, d) => t + sumEntries(d.meals[m]).protein, 0) / full.length),
  }));
  averages.sort((a, b) => a.avg - b.avg);
  const [low, next] = averages;
  if (next.avg - low.avg < 5) return `Your protein is spread evenly across meals, around ${low.avg} g each.`;
  const label = low.m[0].toUpperCase() + low.m.slice(1);
  return `${label} is your lightest meal at about ${low.avg} g. That's the easiest place to add more.`;
}

// Named things she has logged before, most used first, for one-tap repeats.
export function favorites(state: AppState, limit: number): Entry[] {
  const seen = new Map<string, { entry: Entry; count: number }>();
  for (const date of Object.keys(state.days).sort()) {
    for (const m of MEALS) {
      for (const entry of state.days[date].meals[m.id]) {
        const key = entry.name.trim().toLowerCase();
        if (key) seen.set(key, { entry, count: (seen.get(key)?.count ?? 0) + 1 });
      }
    }
  }
  return [...seen.values()].sort((a, b) => b.count - a.count).slice(0, limit).map((f) => f.entry);
}

// ---- The reminder at the top of today
export type Reminder = { text: string; meal: MealId | null; water: boolean };

export function reminder(state: AppState, today: string, hour: number): Reminder {
  const day = state.days[today] ?? emptyDay(state.settings.goal);
  const { waterGoal } = state.settings;
  // Water is paced across 8 AM to 8 PM.
  const pace = Math.floor((waterGoal * Math.min(12, Math.max(0, hour - 8))) / 12);
  const water = day.water < waterGoal && day.water < Math.max(1, pace);
  const due: MealId | null = day.total ? null : hour < 11 ? 'breakfast' : hour < 16 ? 'lunch' : 'dinner';
  const meal = due && day.meals[due].length === 0 ? due : null;

  if (hour >= 21 && !day.total && !isLogged(day)) {
    return { text: "Didn't track today? One total is plenty. Your secret is safe.", meal: null, water };
  }
  if (meal && water) return { text: `Hydrate, superstar. Then add ${meal} when you've had it.`, meal, water };
  if (meal) return { text: `Add ${meal} when you've had it. I'm nosy.`, meal, water };
  if (water) return { text: 'Hydration check. Go sip something.', meal, water };
  return { text: "You're all caught up. Go be fabulous.", meal, water };
}
