import { daysBetween, type DayStatus } from './logic.ts';

// The voice is Elle Woods: polished, warm, sure of herself. Compliment her mind and
// her preparation. Never mention her body, her weight, or what she did or didn't eat.
const DAILY = [
  'Never underestimate a woman with a plan.',
  'You have a case to win and a lunch to log.',
  'Be the most prepared person in the room. Bring a snack.',
  'Ambition suits you.',
  'Every great case is built one meal at a time.',
  'Brilliant, prepared and fully hydrated.',
  'Court is in session. Water first.',
  'The evidence is clear: you are doing great.',
  'Good posture, good notes, good protein.',
  'You belong in every room you walk into.',
  "Today's strategy: show up, sip water, be brilliant.",
  'Let the record show that you showed up.',
  'Kind, clever and very well fed.',
  'Preparation is always in style.',
];

const MET = [
  "Goal met. What, like it's hard?",
  'Goal met. No further questions.',
  'Goal met. The verdict is unanimous.',
  'Goal met. Case closed.',
  'Goal met. The record will reflect it.',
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
  if (protein === 0) return `${left} Opening arguments begin.`;
  if (status === 'close') return `${left} The verdict is almost in.`;
  return protein >= goal / 2 ? `${left} The case is building.` : `${left} A strong opening.`;
}
