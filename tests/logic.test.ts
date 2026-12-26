import assert from 'node:assert/strict';
import { test } from 'node:test';
import { dayStatus, dayTotal, emptyDay, favorites, mealTip, mondayOf, reminder, weekDays, weekSummary } from '../lib/logic.ts';
import { DEFAULTS, parseState } from '../lib/store.ts';
import { dailyQuip, progressLine } from '../lib/quips.ts';
import type { AppState, Day } from '../lib/types.ts';

const total = (protein: number, goal = 100): Day => ({ ...emptyDay(goal), total: { protein } });
const withDays = (days: Record<string, Day>): AppState => ({ ...DEFAULTS, days });
const week = (monday: string, grams: (number | null)[]) =>
  withDays(Object.fromEntries(weekDays(monday).flatMap((d, i) => (grams[i] == null ? [] : [[d, total(grams[i]!)]]))));

test('weeks start on Monday, across a year end', () => {
  assert.equal(mondayOf('2027-01-01'), '2026-12-28');
  assert.equal(mondayOf('2027-01-03'), '2026-12-28');
  assert.equal(mondayOf('2027-01-04'), '2027-01-04');
  assert.equal(weekDays('2027-03-08')[6], '2027-03-14'); // clocks change that day
});

test('a day total replaces the meals, and entries add up', () => {
  const day = emptyDay(100);
  day.meals.lunch = [{ id: 'a', name: 'A', protein: 20, calories: 100 }, { id: 'b', name: '', protein: 10, calories: 50 }];
  assert.deepEqual(dayTotal(day), { protein: 30, calories: 150 });
  day.total = { protein: 80 };
  assert.equal(dayTotal(day).protein, 80);
});

test('day status', () => {
  assert.equal(dayStatus(undefined), 'none');
  assert.equal(dayStatus({ ...emptyDay(100), water: 4 }), 'none');
  assert.equal(dayStatus(total(100)), 'hit');
  assert.equal(dayStatus(total(85)), 'close');
  assert.equal(dayStatus(total(84)), 'logged');
});

test('weekly read', () => {
  const m = '2027-01-11';
  assert.match(weekSummary(week(m, []), m, '2027-01-11').headline, /fresh/);
  assert.match(weekSummary(week(m, [110, 100, 120]), m, '2027-01-14').headline, /on track/);
  // 5 needed, 1 hit, Thursday not hit yet: 4 needed with 4 left.
  assert.match(weekSummary(week(m, [110, 50, 60]), m, '2027-01-14').headline, /within reach/);
  assert.match(weekSummary(week(m, [50, 50, 60]), m, '2027-01-15').detail, /out of reach.*1 day isn't logged/);
  const met = weekSummary(week(m, [110, 110, 110, 110, 110, 20, 20]), m, '2027-01-20');
  assert.equal(met.hits, 5);
  assert.match(met.headline, /met/);
});

test("a low number so far today doesn't drag the average down", () => {
  const m = '2027-01-11';
  assert.equal(weekSummary(week(m, [100, 100, 10]), m, '2027-01-13').average, 100);
});

test('short weeks at the ends of Q1 scale the goal', () => {
  const s = week('2026-12-28', [200, 200, 200, 200, 100, 100, null]);
  const w = weekSummary(s, '2026-12-28', '2027-01-03');
  assert.deepEqual([w.hits, w.target], [2, 2]);
  assert.equal(weekSummary(DEFAULTS, '2027-03-29', '2027-04-05').target, 2);
  // Practice days count normally until Q1 begins.
  assert.equal(weekSummary(s, '2026-12-28', '2026-12-31').hits, 4);
});

test('meal tip needs three full days', () => {
  const day = (b: number, l: number, d: number): Day => {
    const x = emptyDay(100);
    x.meals.breakfast = [{ id: 'b', name: 'b', protein: b }];
    x.meals.lunch = [{ id: 'l', name: 'l', protein: l }];
    x.meals.dinner = [{ id: 'd', name: 'd', protein: d }];
    return x;
  };
  const days = weekDays('2027-01-11');
  assert.equal(mealTip(withDays({ [days[0]]: day(5, 30, 40) }), days), null);
  const three = Object.fromEntries(days.slice(0, 3).map((d) => [d, day(5, 30, 40)]));
  assert.match(mealTip(withDays(three), days)!, /^Breakfast is your lightest/);
});

test('reminder follows the clock and goes quiet when done', () => {
  const d = '2027-01-11';
  assert.deepEqual([reminder(DEFAULTS, d, 8).meal, reminder(DEFAULTS, d, 8).water], ['breakfast', true]);
  assert.equal(reminder(DEFAULTS, d, 13).meal, 'lunch');
  assert.equal(reminder(DEFAULTS, d, 22).meal, null);
  assert.deepEqual(reminder(withDays({ [d]: { ...total(90), water: 8 } }), d, 19), { meal: null, water: false });
});

test('backups are checked on the way in', () => {
  const s = withDays({ '2027-01-11': total(90) });
  assert.deepEqual(parseState(JSON.stringify(s))?.days['2027-01-11'].total, { protein: 90 });
  assert.equal(parseState('nope'), null);
  assert.equal(parseState('{"version":1}'), null);
  const bad = parseState(JSON.stringify({ ...DEFAULTS, days: { x: {}, '2027-01-12': { meals: { lunch: [{ id: 1 }] } } } }));
  assert.deepEqual(Object.keys(bad!.days), ['2027-01-12']);
  assert.deepEqual(bad!.days['2027-01-12'].meals.lunch, []);
});

test('favorites are named entries, most used first', () => {
  const day = (names: string[]): Day => {
    const d = emptyDay(100);
    d.meals.lunch = names.map((name) => ({ id: name, name, protein: 10 }));
    return d;
  };
  const s = withDays({ '2027-01-11': day(['Soup', 'Salad', '']), '2027-01-12': day(['salad']) });
  assert.deepEqual(favorites(s, 5).map((e) => e.name), ['salad', 'Soup']);
});

test('the daily line changes overnight and works before December 2026 too', () => {
  assert.notEqual(dailyQuip('2027-01-11'), dailyQuip('2027-01-12'));
  assert.ok(dailyQuip('2026-01-01'));
  assert.match(progressLine('2027-01-11', 'close', 99.5, 100), /^1 g to go/);
});
