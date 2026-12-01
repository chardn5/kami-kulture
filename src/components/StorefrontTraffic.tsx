'use client';

import { useEffect, useRef, useState } from 'react';
import { usePathname } from 'next/navigation';
import Link from 'next/link';
import { chooseTraffic, clearTrafficVisit, getTrafficChoice, recordTraffic, rememberTrafficEntry, trafficChoiceEvent } from '@/lib/trafficClient';
import { trackedPath } from '@/lib/traffic';

export function TrafficPreferences() {
  const [choice, setChoice] = useState<ReturnType<typeof getTrafficChoice>>();
  useEffect(() => {
    const sync = () => setChoice(getTrafficChoice());
    sync();
    window.addEventListener(trafficChoiceEvent, sync);
    window.addEventListener('storage', sync);
    return () => {
      window.removeEventListener(trafficChoiceEvent, sync);
      window.removeEventListener('storage', sync);
    };
  }, []);
  if (choice === undefined) return null;
  return <div>
    <p>Optional storefront analytics is {choice === 'allow' ? 'on' : 'off'} in this browser.</p>
    <div className="mt-2 flex flex-wrap gap-3">
      <button type="button" aria-pressed={choice === 'allow'} className="kk-focus kk-paper-link underline" onClick={() => chooseTraffic('allow')}>Allow analytics</button>
      <button type="button" aria-pressed={choice === 'deny'} className="kk-focus kk-paper-link underline" onClick={() => chooseTraffic('deny')}>Turn off analytics</button>
    </div>
  </div>;
}

export default function StorefrontTraffic() {
  const path = usePathname();
  const lastView = useRef<string | null>(null);
  const [ask, setAsk] = useState(false);
  useEffect(() => {
    const sync = () => {
      const choice = getTrafficChoice();
      setAsk(choice === null);
      if (choice === 'deny') clearTrafficVisit();
      if (!trackedPath(path) || choice !== 'allow') {
        lastView.current = null;
        return;
      }
      if (lastView.current !== path) {
        lastView.current = path;
        recordTraffic('view', path);
      }
    };
    if (trackedPath(path)) rememberTrafficEntry();
    sync();
    window.addEventListener(trafficChoiceEvent, sync);
    window.addEventListener('storage', sync);
    return () => {
      window.removeEventListener(trafficChoiceEvent, sync);
      window.removeEventListener('storage', sync);
    };
  }, [path]);
  if (!ask || !trackedPath(path) || path === '/checkout') return null;
  return <aside aria-label="Analytics preferences" className="fixed inset-x-3 bottom-3 z-30 mx-auto flex max-w-xl flex-wrap items-center justify-between gap-3 rounded-lg border border-[#d8dbd6] bg-white p-3 text-sm text-[#181b19] shadow-lg sm:bottom-5 sm:px-4">
    <p>Allow optional storefront analytics? <Link className="kk-focus font-semibold underline" href="/privacy">Privacy</Link></p>
    <div className="flex flex-wrap gap-2">
      <button type="button" className="kk-focus min-h-10 rounded border border-[#d8dbd6] px-3 font-semibold" onClick={() => chooseTraffic('deny')}>No thanks</button>
      <button type="button" className="kk-focus min-h-10 rounded bg-[#273ab7] px-3 font-semibold text-white" onClick={() => chooseTraffic('allow')}>Allow</button>
    </div>
  </aside>;
}
