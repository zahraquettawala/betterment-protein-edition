'use client';

import { useState } from 'react';
import { Q1_START } from '@/lib/logic';
import { DEFAULTS, updateSettings } from '@/lib/store';
import { parseAmount } from './NumberForm';
import Stepper from './Stepper';

export default function Welcome({ today }: { today: string }) {
  const [name, setName] = useState(DEFAULTS.settings.name);
  const [goalText, setGoalText] = useState('');
  const [daysPerWeek, setDays] = useState(DEFAULTS.settings.daysPerWeek);
  const goal = parseAmount(goalText, 400);
  const ok = goal !== null && goal >= 10;

  return (
    <main className="mx-auto flex min-h-dvh max-w-md flex-col justify-center px-5 py-10">
      <p className="eyebrow">Betterment Protein Edition</p>
      <h1 className="serif mt-2 text-4xl leading-tight">Made for you, {DEFAULTS.settings.name}.</h1>
      <p className="mt-2 text-[15px] soft">
        A simple place to track your protein{today < '2027-04-01' ? `, ${today < Q1_START ? 'starting January 1' : 'all through Q1'}` : ''}.
      </p>
      <form
        className="card mt-7 p-5"
        onSubmit={(e) => {
          e.preventDefault();
          if (ok) updateSettings({ name: name.trim(), goal: Math.round(goal), daysPerWeek, welcomed: true });
        }}
      >
        <label className="block text-[15px] font-semibold">
          Your name
          <input className="field mt-1.5 font-normal" value={name} maxLength={30} autoComplete="off" onChange={(e) => setName(e.target.value)} />
        </label>
        <label className="mt-4 block text-[15px] font-semibold">
          Daily protein goal (g)
          <input className="field mt-1.5 font-normal" inputMode="numeric" value={goalText} autoComplete="off" onChange={(e) => setGoalText(e.target.value)} placeholder="Enter your goal" aria-describedby="goal-hint" />
        </label>
        <p id="goal-hint" className="mt-1.5 text-[13px] muted">
          {goalText && !ok ? 'Enter a number from 10 to 400.' : 'You can change this anytime in Settings.'}
        </p>
        <div className="mt-2">
          <Stepper label="Goal days a week" hint="No need to be perfect every day" value={daysPerWeek} min={1} max={7} onChange={setDays} />
        </div>
        <button className="btn btn-main mt-3 w-full" disabled={!ok}>Get started</button>
      </form>
    </main>
  );
}
