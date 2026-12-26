import { daysBetween, type DayStatus } from './logic.ts';

// The jokes. Keep them about food, water and friendship. Never about her body,
// her weight, or anything she did or didn't eat.
const DAILY = [
  'Vibes are great, but they contain zero grams of protein.',
  'Somewhere, a chickpea believes in you.',
  'Main character energy, now with more protein.',
  'A protein shake is just a milkshake with a job.',
  'You are basically a houseplant with opinions. Drink some water.',
  'Math, but make it lunch.',
  'The Greek yogurt is rooting for you.',
  'Lentils: small, humble, kind of iconic.',
  "Today's agenda: eat, sip, be a delight.",
  'Be like tofu. Absorb only the good stuff.',
  'Nobody asked, but edamame is a top-tier snack.',
  'This app has one job, and it is obsessed with you.',
  'Eggs: the original meal prep.',
  'Your group chat is proud of you. Probably.',
];

const MET = [
  'Goal met. Somebody alert the group chat.',
  'Goal met. The chickpeas are weeping with joy.',
  'Goal met. Please hold for applause.',
  'Goal met. Iconic behavior.',
  'Goal met. Put it on your résumé.',
];

// One per calendar day, so the line stays put all day and changes overnight.
const pick = (list: string[], date: string) => {
  const n = daysBetween('2026-12-01', date) % list.length;
  return list[(n + list.length) % list.length];
};

export const dailyQuip = (date: string) => pick(DAILY, date);

export function progressLine(date: string, status: DayStatus, protein: number, goal: number): string {
  if (status === 'hit') return pick(MET, date);
  const left = `${Math.max(1, Math.ceil(goal - protein))} g to go.`;
  if (protein === 0) return `${left} Every legend starts at zero.`;
  if (status === 'close') return `${left} So close the yogurt can taste it.`;
  return protein >= goal / 2 ? `${left} Past halfway, no big deal.` : `${left} We're just getting warmed up.`;
}
