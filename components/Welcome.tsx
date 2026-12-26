'use client';

import { useState, useSyncExternalStore } from 'react';
import { Q1_START } from '@/lib/logic';
import { DEFAULTS, updateSettings } from '@/lib/store';
import { parseAmount } from './NumberForm';
import Stepper from './Stepper';

// On iPhone the Home Screen app and Safari keep separate data, so she should add the
// app first. True only in an iPhone browser tab, never in the installed app.
const inIphoneTab = () =>
  /iPhone|iPad/.test(navigator.userAgent) && !window.matchMedia('(display-mode: standalone)').matches;

export default function Welcome({ today }: { today: string }) {
  const [name, setName] = useState(DEFAULTS.settings.name);
  const [goalText, setGoalText] = useState('');
  const [daysPerWeek, setDays] = useState(DEFAULTS.settings.daysPerWeek);
  const needsInstall = useSyncExternalStore(() => () => {}, inIphoneTab, () => false);
  const [skipInstall, setSkipInstall] = useState(false);
  const goal = parseAmount(goalText, 400);
  const ok = goal !== null && goal >= 10;

  return (
    <main className="mx-auto flex min-h-dvh max-w-md flex-col justify-center px-5 py-10">
      <p className="eyebrow">Betterment Protein Edition</p>
      <h1 className="serif mt-2 text-3xl leading-tight">You can do anything you set your mind to, {DEFAULTS.settings.name}.</h1>
      <p className="mt-2 text-[15px] soft">
        Your very own protein tracker{today < '2027-04-01' ? `, ${today < Q1_START ? 'starting January 1' : 'all through Q1'}` : ''}.
      </p>
      {needsInstall && !skipInstall ? (
        <section className="card mt-7 p-5">
          <h2 className="text-[17px] font-semibold">First, add it to your Home Screen</h2>
          <ol className="mt-3 list-decimal space-y-2 pl-5 text-[15px]">
            <li>Tap the Share button in Safari. It may be behind the three dots.</li>
            <li>Choose Add to Home Screen, then Add. If you see Open as Web App, leave it on.</li>
            <li>Open Protein from your Home Screen to set your goal.</li>
          </ol>
          <p className="mt-3 text-[13px] muted">What you log in Safari won&apos;t carry over to the Home Screen app.</p>
          <button className="btn-text mt-1" onClick={() => setSkipInstall(true)}>Use it in the browser instead</button>
        </section>
      ) : (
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
      )}
    </main>
  );
}
