export type MealId = 'breakfast' | 'lunch' | 'snack' | 'dinner' | 'drinks';

// One thing she logged in a meal. The name is optional: a number alone is enough.
export type Entry = { id: string; name: string; protein: number; calories?: number };
export type Total = { protein: number; calories?: number };

export type Day = {
  meals: Record<MealId, Entry[]>;
  // Set when she logs one number for the whole day. It replaces the meal sum.
  total?: Total;
  water: number;
  // The goal on the day it was logged, so changing the goal never rewrites history.
  goal: number;
};

export type Weight = { week: string; date: string; value: number; unit: 'lb' | 'kg' };

export type Settings = {
  name: string;
  goal: number;
  daysPerWeek: number;
  waterGoal: number;
  showCalories: boolean;
  weightCheckIn: boolean;
  weightUnit: 'lb' | 'kg';
  welcomed: boolean;
};

export type AppState = {
  version: 1;
  settings: Settings;
  days: Record<string, Day>;
  weights: Weight[];
  skippedWeighIns: string[];
};

export const MEALS: { id: MealId; label: string; color: string }[] = [
  { id: 'breakfast', label: 'Breakfast', color: 'sage' },
  { id: 'lunch', label: 'Lunch', color: 'accent' },
  { id: 'snack', label: 'Snack', color: 'mauve' },
  { id: 'dinner', label: 'Dinner', color: 'ochre' },
  { id: 'drinks', label: 'Drinks', color: 'blue' },
];
