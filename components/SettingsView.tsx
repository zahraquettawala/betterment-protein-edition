'use client';

import { useState } from 'react';
import { parseState, update, updateSettings } from '@/lib/store';
import type { AppState } from '@/lib/types';
import { parseAmount } from './NumberForm';
import Stepper from './Stepper';

function Toggle({ label, hint, checked, onChange }: { label: string; hint: string; checked: boolean; onChange: (v: boolean) => void }) {
  return (
    <label className="row flex items-center gap-3 py-3">
      <span className="flex-1">
        <span className="block text-[15px] font-semibold">{label}</span>
        <span className="block text-[13px] muted">{hint}</span>
      </span>
      <input type="checkbox" role="switch" className="switch" checked={checked} onChange={(e) => onChange(e.target.checked)} />
    </label>
  );
}

export default function SettingsView({ state, today }: { state: AppState; today: string }) {
  const s = state.settings;
  const [name, setName] = useState(s.name);
  const [goal, setGoal] = useState(String(s.goal));
  const [message, setMessage] = useState('');
  const [pending, setPending] = useState<AppState | null>(null);
  const g = parseAmount(goal, 400);
  const goalOk = g !== null && g >= 10;
  const changed = goalOk && (Math.round(g) !== s.goal || name.trim() !== s.name);

  const backup = async () => {
    const file = new File([JSON.stringify(state)], `protein-backup-${today}.json`, { type: 'application/json' });
    try {
      // Phones get the share sheet, so she can save it to Files or send it to herself.
      if (navigator.canShare?.({ files: [file] })) {
        await navigator.share({ files: [file] });
      } else {
        const a = document.createElement('a');
        a.href = URL.createObjectURL(file);
        a.download = file.name;
        a.click();
        setTimeout(() => URL.revokeObjectURL(a.href), 10000);
      }
      setMessage('Backup ready.');
    } catch (e) {
      if ((e as Error).name !== 'AbortError') setMessage("The backup didn't work. Please try again.");
    }
  };

  return (
    <div className="space-y-4">
      <h1 className="serif text-3xl">Settings</h1>

      <form
        className="card p-4"
        onSubmit={(e) => {
          e.preventDefault();
          if (changed) updateSettings({ goal: Math.round(g), name: name.trim() });
        }}
      >
        <div className="flex gap-3">
          <label className="flex-1 min-w-0 text-[15px] font-semibold">
            Name
            <input className="field mt-1.5 font-normal" value={name} maxLength={30} onChange={(e) => setName(e.target.value)} />
          </label>
          <label className="flex-1 min-w-0 text-[15px] font-semibold">
            Daily goal (g)
            <input className="field mt-1.5 font-normal" inputMode="numeric" value={goal} onChange={(e) => setGoal(e.target.value)} />
          </label>
        </div>
        <p className="mt-2 text-[13px] muted">{goalOk ? 'A new goal starts today. Past days keep the goal they had.' : 'Enter a goal from 10 to 400.'}</p>
        <button className="btn btn-main mt-3 w-full" disabled={!changed}>{changed || !goalOk ? 'Save' : 'Saved'}</button>
      </form>

      <section className="card px-4">
        <Stepper label="Goal days a week" value={s.daysPerWeek} min={1} max={7} onChange={(daysPerWeek) => updateSettings({ daysPerWeek })} />
        <Stepper label="Glasses of water a day" value={s.waterGoal} min={1} max={16} onChange={(waterGoal) => updateSettings({ waterGoal })} />
        <Toggle label="Weekly weight check-in" hint="Always optional, on the Week tab" checked={s.weightCheckIn} onChange={(weightCheckIn) => updateSettings({ weightCheckIn })} />
        {s.weightCheckIn && (
          <Toggle label="Use kilograms" hint="Pounds when this is off" checked={s.weightUnit === 'kg'} onChange={(kg) => updateSettings({ weightUnit: kg ? 'kg' : 'lb' })} />
        )}
        <Toggle label="Show calories" hint="Hidden unless you want them" checked={s.showCalories} onChange={(showCalories) => updateSettings({ showCalories })} />
      </section>

      <section className="card p-4">
        <h2 className="text-[15px] font-semibold">Your data</h2>
        <p className="mt-1 text-[13px] muted">Everything stays on this phone, and nobody else can see it. Save a backup now and then in case you change phones.</p>
        {pending ? (
          <div className="mt-3">
            <p className="text-sm">
              Replace what&apos;s here with the backup? It has {Object.keys(pending.days).length} days, and this phone has {Object.keys(state.days).length}.
            </p>
            <div className="mt-3 flex gap-2">
              <button className="btn btn-main flex-1" onClick={() => { update(() => pending); setName(pending.settings.name); setGoal(String(pending.settings.goal)); setPending(null); setMessage('Backup restored.'); }}>Replace</button>
              <button className="btn btn-line flex-1" onClick={() => setPending(null)}>Cancel</button>
            </div>
          </div>
        ) : (
          <div className="mt-3 flex gap-2">
            <button className="btn btn-line flex-1" onClick={backup}>Back up</button>
            <label className="btn btn-line flex flex-1 cursor-pointer items-center justify-center focus-within:outline-2">
              Restore
              <input
                type="file"
                accept="application/json,.json"
                className="sr-only"
                onChange={async (e) => {
                  const file = e.target.files?.[0];
                  e.target.value = '';
                  if (!file) return;
                  const parsed = parseState(await file.text());
                  if (parsed) setPending(parsed);
                  setMessage(parsed ? '' : "That file isn't a backup from this app.");
                }}
              />
            </label>
          </div>
        )}
        <p className="mt-2 text-[13px] soft" role="status">{message}</p>
      </section>
    </div>
  );
}
