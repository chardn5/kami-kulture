import assert from 'node:assert/strict';
import { test } from 'node:test';
import { randomUUID } from 'node:crypto';
import { reportPeriod, trafficEvent, trafficSource } from '../src/lib/traffic';

test('analytics keeps only allowlisted paths, sources and fields', () => {
  const valid = { id: randomUUID(), visitId: randomUUID(), kind: 'view', path: '/products/training-arc-mode', source: 'google' };
  assert.ok(trafficEvent.safeParse(valid).success);
  for (const unsafe of [
    { ...valid, path: '/admin' }, { ...valid, path: '/payment-test' },
    { ...valid, path: '/products/shirt?email=buyer@example.com' },
    { ...valid, source: 'buyer@example.com' }, { ...valid, email: 'buyer@example.com' },
    { ...valid, path: '/checkout', kind: 'add' },
  ]) assert.equal(trafficEvent.safeParse(unsafe).success, false);
});

test('entry attribution classifies known tags and never saves raw URLs', () => {
  const base = 'https://www.kamikulture.com';
  assert.equal(trafficSource('?utm_source=Instagram', 'https://google.com/', base), 'instagram');
  assert.equal(trafficSource('', 'https://www.google.com.ph/search?q=private', base), 'google');
  assert.equal(trafficSource('', 'https://l.facebook.com/somewhere', base), 'facebook');
  assert.equal(trafficSource('', 'https://google.com.example.com/', base), 'other');
  assert.equal(trafficSource('', 'https://kamikulture.com/products', base), 'direct');
  assert.equal(trafficSource('', '', base), 'direct');
});

test('7 and 30 day reports change calendar days at midnight in Manila', () => {
  const before = reportPeriod(7, new Date('2026-11-30T15:59:59Z'));
  const after = reportPeriod(30, new Date('2026-11-30T16:00:00Z'));
  assert.equal(before.keys.length, 7);
  assert.equal(after.keys.length, 30);
  assert.equal(before.keys.at(-1), '2026-11-30');
  assert.equal(after.keys.at(-1), '2026-12-01');
  assert.equal(after.end.toISOString(), '2026-12-01T16:00:00.000Z');
});
