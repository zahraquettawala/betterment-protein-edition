'use client';

import { useState } from 'react';
import { useAppState, useNow, useSaveFailed } from '@/lib/store';
import DayView from './DayView';
import QuarterView from './QuarterView';
import SettingsView from './SettingsView';
import WeekView from './WeekView';
import Welcome from './Welcome';

const TABS = [
  { id: 'day', label: 'Today' },
  { id: 'week', label: 'Week' },
  { id: 'quarter', label: 'Q1' },
  { id: 'settings', label: 'Settings' },
] as const;
type Tab = (typeof TABS)[number]['id'];

export default function App() {
  const state = useAppState();
  const now = useNow();
  const saveFailed = useSaveFailed();
  const [nav, setNav] = useState<{ tab: Tab; date: string; openedOn: string } | null>(null);

  if (!state || !now) return null;
  const { today, hour } = now;
  if (!state.settings.welcomed) return <Welcome today={today} />;

  // Navigation only lasts for the day it happened on, so each new day opens on Today.
  const { tab, date } = nav && nav.openedOn === today ? nav : { tab: 'day' as Tab, date: today };
  const go = (nextTab: Tab, nextDate = today) => {
    setNav({ tab: nextTab, date: nextDate, openedOn: today });
    window.scrollTo(0, 0);
  };
  const openDay = (d: string) => go('day', d);

  return (
    <div className="mx-auto max-w-md min-h-dvh" style={{ paddingBottom: 'calc(88px + env(safe-area-inset-bottom))', paddingTop: 'env(safe-area-inset-top)' }}>
      {saveFailed && (
        <p role="alert" className="mx-4 mt-4 card px-4 py-3 text-sm">
          This phone couldn&apos;t save your last change. Free up some storage, or turn off private browsing, then try again.
        </p>
      )}
      <main className="px-4 pt-6">
        {tab === 'day' && <DayView key={date} state={state} date={date} today={today} hour={hour} onDate={openDay} />}
        {tab === 'week' && <WeekView key={today} state={state} today={today} onDay={openDay} />}
        {tab === 'quarter' && <QuarterView state={state} today={today} onDay={openDay} />}
        {tab === 'settings' && <SettingsView state={state} today={today} />}
      </main>
      <nav className="fixed inset-x-0 bottom-0" style={{ background: 'var(--surface)', borderTop: '1px solid var(--border)', paddingBottom: 'env(safe-area-inset-bottom)' }}>
        <div className="mx-auto max-w-md grid grid-cols-4">
          {TABS.map((t) => (
            <button
              key={t.id}
              onClick={() => go(t.id)}
              aria-current={tab === t.id ? 'page' : undefined}
              className="h-15 text-sm font-semibold"
              style={{ color: tab === t.id ? 'var(--accent-ink)' : 'var(--text-muted)', boxShadow: tab === t.id ? 'inset 0 2px 0 var(--accent-ink)' : 'none' }}
            >
              {t.label}
            </button>
          ))}
        </div>
      </nav>
    </div>
  );
}
