'use client';

import { useEffect } from 'react';

export default function OfflineReady() {
  useEffect(() => {
    if (process.env.NODE_ENV === 'production' && 'serviceWorker' in navigator) {
      navigator.serviceWorker.register('/sw.js').catch(() => {});
    }
    // Ask the browser not to clear her log when storage runs low.
    navigator.storage?.persist?.().catch(() => {});
  }, []);
  return null;
}
