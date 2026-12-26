'use client';

import { useSyncExternalStore } from 'react';
import { emptyDay, toKey } from './logic.ts';
import { MEALS, type AppState, type Block, type Day, type Entry, type Settings } from './types.ts';

const KEY = 'betterment-protein-v1';

export const DEFAULTS: AppState = {
  version: 1,
  settings: {
    name: 'Shivani',
    goal: 100,
    daysPerWeek: 5,
    waterGoal: 8,
    showCalories: false,
    weightCheckIn: true,
    weightUnit: 'lb',
    welcomed: false,
  },
  days: {},
  weights: [],
  skippedWeighIns: [],
  blocks: [],
};

export const clock = { now: () => new Date() };

// ---- Reading saved data. Everything is checked, because a backup file can be edited or cut off.
const isObj = (v: unknown): v is Record<string, unknown> => typeof v === 'object' && v !== null && !Array.isArray(v);
const num = (v: unknown, min: number, max: number, fallback: number) =>
  typeof v === 'number' && Number.isFinite(v) ? Math.min(max, Math.max(min, v)) : fallback;
const isDate = (v: unknown): v is string => typeof v === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(v);

function readBlock(v: unknown): Block | null {
  if (!isObj(v) || typeof v.id !== 'string' || typeof v.name !== 'string') return null;
  const block: Block = { id: v.id, name: v.name.slice(0, 60), protein: num(v.protein, 0, 500, 0) };
  if (typeof v.serving === 'string') block.serving = v.serving;
  if (typeof v.calories === 'number') block.calories = num(v.calories, 0, 10000, 0);
  return block;
}

export function parseState(raw: string): AppState | null {
  let v: unknown;
  try {
    v = JSON.parse(raw);
  } catch {
    return null;
  }
  if (!isObj(v) || v.version !== 1 || !isObj(v.settings) || !isObj(v.days)) return null;
  const s = v.settings;
  const d = DEFAULTS.settings;
  const settings: Settings = {
    name: typeof s.name === 'string' ? s.name.slice(0, 30) : d.name,
    goal: Math.round(num(s.goal, 10, 400, d.goal)),
    daysPerWeek: Math.round(num(s.daysPerWeek, 1, 7, d.daysPerWeek)),
    waterGoal: Math.round(num(s.waterGoal, 1, 16, d.waterGoal)),
    showCalories: s.showCalories === true,
    weightCheckIn: s.weightCheckIn !== false,
    weightUnit: s.weightUnit === 'kg' ? 'kg' : 'lb',
    welcomed: s.welcomed === true,
  };
  const days: AppState['days'] = {};
  for (const [key, value] of Object.entries(v.days)) {
    if (!isDate(key) || !isObj(value)) continue;
    const day = emptyDay(num(value.goal, 10, 400, settings.goal));
    day.water = Math.round(num(value.water, 0, 30, 0));
    const meals = isObj(value.meals) ? value.meals : {};
    for (const { id } of MEALS) {
      const list = meals[id];
      if (!Array.isArray(list)) continue;
      day.meals[id] = list.flatMap((e): Entry[] => {
        const block = readBlock(e);
        return block ? [{ ...block, qty: num((e as Record<string, unknown>).qty, 0.5, 20, 1) }] : [];
      });
    }
    if (isObj(value.total)) {
      day.total = { protein: num(value.total.protein, 0, 1000, 0) };
      if (typeof value.total.calories === 'number') day.total.calories = num(value.total.calories, 0, 20000, 0);
    }
    days[key] = day;
  }
  const list = (x: unknown): unknown[] => (Array.isArray(x) ? x : []);
  return {
    version: 1,
    settings,
    days,
    weights: list(v.weights).flatMap((w) =>
      isObj(w) && isDate(w.week) && isDate(w.date) && typeof w.value === 'number' && w.value > 0
        ? [{ week: w.week, date: w.date, value: w.value, unit: w.unit === 'kg' ? ('kg' as const) : ('lb' as const) }]
        : [],
    ),
    skippedWeighIns: list(v.skippedWeighIns).filter(isDate),
    blocks: list(v.blocks).flatMap((b) => readBlock(b) ?? []),
  };
}

// ---- The store: one JSON value in localStorage, on her phone only.
let state: AppState | null = null;
let saveFailed = false;
const listeners = new Set<() => void>();
const emit = () => listeners.forEach((l) => l());

function load(): AppState {
  if (state) return state;
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) {
      state = parseState(raw);
      // Never overwrite data we could not read: set it aside first.
      if (!state) localStorage.setItem(`${KEY}-unreadable`, raw);
    }
  } catch {}
  state ??= DEFAULTS;
  return state;
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  const onStorage = (e: StorageEvent) => {
    if (e.key !== KEY) return;
    state = null;
    listener();
  };
  window.addEventListener('storage', onStorage);
  return () => {
    listeners.delete(listener);
    window.removeEventListener('storage', onStorage);
  };
}

export function useAppState(): AppState | null {
  return useSyncExternalStore(subscribe, load, () => null);
}
export function useSaveFailed(): boolean {
  return useSyncExternalStore(subscribe, () => saveFailed, () => false);
}

export function update(change: (s: AppState) => AppState) {
  state = change(load());
  try {
    localStorage.setItem(KEY, JSON.stringify(state));
    saveFailed = false;
  } catch {
    saveFailed = true;
  }
  emit();
}
export function updateDay(date: string, change: (d: Day) => Day) {
  update((s) => ({ ...s, days: { ...s.days, [date]: change(s.days[date] ?? emptyDay(s.settings.goal)) } }));
}
export function updateSettings(patch: Partial<Settings>) {
  const today = toKey(clock.now());
  update((s) => {
    const settings = { ...s.settings, ...patch };
    // A new goal applies from today on.
    const day = s.days[today];
    const days = day ? { ...s.days, [today]: { ...day, goal: settings.goal } } : s.days;
    return { ...s, settings, days };
  });
}
export const newId = () => `my-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;

// ---- The clock: "2027-01-21T14". Changes on the hour, and is checked again whenever
// the app comes back to the front, so an app left open overnight wakes up on the new day.
const nowKey = () => {
  const d = clock.now();
  return `${toKey(d)}T${String(d.getHours()).padStart(2, '0')}`;
};
function subscribeClock(listener: () => void) {
  const id = setInterval(listener, 20000);
  document.addEventListener('visibilitychange', listener);
  window.addEventListener('focus', listener);
  return () => {
    clearInterval(id);
    document.removeEventListener('visibilitychange', listener);
    window.removeEventListener('focus', listener);
  };
}
export function useNow(): { today: string; hour: number } | null {
  const key = useSyncExternalStore(subscribeClock, nowKey, () => '');
  return key ? { today: key.slice(0, 10), hour: Number(key.slice(11)) } : null;
}
