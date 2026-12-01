'use client';

import { idleMs, trackedPath, trafficSource, visitIdSchema, type TrafficSource } from './traffic';

const choiceKey = 'kk_traffic_choice';
const visitKey = 'kk_traffic_visit';
export const trafficChoiceEvent = 'kk:traffic-choice';
type Choice = 'allow' | 'deny';
let memoryChoice: Choice | null = null;
let entrySource: TrafficSource | undefined;

function privacySignal() {
  const nav = navigator as Navigator & { globalPrivacyControl?: boolean };
  return nav.globalPrivacyControl === true || nav.doNotTrack === '1';
}

export function getTrafficChoice(): Choice | null {
  if (privacySignal()) return 'deny';
  try {
    const value = localStorage.getItem(choiceKey);
    return value === 'allow' || value === 'deny' ? value : null;
  } catch { return memoryChoice; }
}

export function clearTrafficVisit() {
  try { sessionStorage.removeItem(visitKey); } catch { /* Storage may be disabled. */ }
}

export function chooseTraffic(choice: Choice) {
  memoryChoice = choice;
  try {
    localStorage.setItem(choiceKey, choice);
  } catch { /* Tracking never depends on being able to write a preference. */ }
  if (choice === 'deny') clearTrafficVisit();
  window.dispatchEvent(new Event(trafficChoiceEvent));
}

export function rememberTrafficEntry() {
  entrySource ??= trafficSource(location.search, document.referrer, location.origin);
}

function currentVisit() {
  if (getTrafficChoice() !== 'allow') return undefined;
  try {
    const saved = JSON.parse(sessionStorage.getItem(visitKey) ?? 'null');
    if (saved && visitIdSchema.safeParse(saved.id).success && typeof saved.last === 'number' && Date.now() - saved.last < idleMs)
      return { id: saved.id as string, source: saved.source as TrafficSource };
  } catch { /* Storage may be disabled. */ }
  return undefined;
}

export function recordTraffic(kind: 'view' | 'add', path: string) {
  if (!trackedPath(path) || getTrafficChoice() !== 'allow' || !crypto.randomUUID) return;
  rememberTrafficEntry();
  let visit = currentVisit();
  if (!visit) {
    visit = { id: crypto.randomUUID(), source: entrySource ?? 'direct' };
    entrySource = 'direct';
  }
  try { sessionStorage.setItem(visitKey, JSON.stringify({ ...visit, last: Date.now() })); }
  catch { return; }
  const body = JSON.stringify({ id: crypto.randomUUID(), visitId: visit.id, kind, path, source: visit.source });
  void fetch('/api/traffic', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body, keepalive: true }).catch(() => undefined);
}

export function checkoutTrafficVisitId() {
  return currentVisit()?.id;
}
