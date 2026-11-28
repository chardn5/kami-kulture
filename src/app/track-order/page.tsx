'use client';

import { Suspense, useCallback, useEffect, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import Link from 'next/link';
import Input from '@/components/ui/Input';
import { getOrderStatusMeta, ORDER_TRACKING_STEPS } from '@/lib/orderStatus';
import { hasPaymentTestItem, PAYMENT_TEST_DESCRIPTION } from '@/lib/paymentTest';

type LookupItem = {
  title: string;
  qty: number;
  unitPrice?: string | null;
  size?: string | null;
  color?: string | null;
  sku?: string | null;
};

type LookupOk = {
  found: true;
  status?: string;
  amountTotal?: string | null;
  amountSubtotal?: string | null;
  amountShipping?: string | null;
  amountTax?: string | null;
  currency?: string;
  createdAt?: string;
  fulfilledAt?: string | null;
  printifyStatus?: string | null;
  trackingCarrier?: string | null;
  trackingNumber?: string | null;
  trackingUrl?: string | null;
  shippedAt?: string | null;
  deliveredAt?: string | null;
  items?: LookupItem[];
  shipping?: { city?: string | null; state?: string | null; country?: string | null };
};
type LookupMiss = { found: false };
type LookupResult = LookupOk | LookupMiss | null;

function formatMoney(value?: string | null, currency = 'USD') {
  const amount = Number(value ?? 0);
  return new Intl.NumberFormat('en-US', { style: 'currency', currency }).format(
    Number.isFinite(amount) ? amount : 0
  );
}

function formatDate(value?: string) {
  if (!value) return '';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '';
  return new Intl.DateTimeFormat('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  }).format(date);
}

function TrackOrderInner() {
  const search = useSearchParams();
  const initialOrderID = search.get('orderID') || search.get('order') || '';
  const initialEmail = search.get('email') || '';

  const [orderID, setOrderID] = useState(initialOrderID);
  const [email, setEmail] = useState(initialEmail);
  const [result, setResult] = useState<LookupResult>(null);
  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const [autoSubmitted, setAutoSubmitted] = useState(false);

  useEffect(() => {
    if (initialOrderID) setOrderID(initialOrderID);
    if (initialEmail) {
      setEmail(initialEmail);
      return;
    }
    const stored = typeof window !== 'undefined' ? sessionStorage.getItem('kk_email') || '' : '';
    if (stored) setEmail(stored);
  }, [initialEmail, initialOrderID]);

  const lookup = useCallback(async (nextOrderID = orderID, nextEmail = email) => {
    setLoading(true);
    setResult(null);
    setErr(null);
    try {
      const res = await fetch('/api/orders/lookup', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ orderID: nextOrderID, email: nextEmail }),
      });

      if (res.status === 429) {
        setErr('Too many attempts. Please try again in a minute.');
        return;
      }
      if (!res.ok) {
        setErr('Lookup failed. Please check your details and try again.');
        return;
      }

      const json = (await res.json()) as LookupOk | LookupMiss;
      setResult(json);
      if (json.found && typeof window !== 'undefined') {
        sessionStorage.setItem('kk_email', nextEmail);
      }
    } catch {
      setErr('Network error. Please try again.');
    } finally {
      setLoading(false);
    }
  }, [email, orderID]);

  useEffect(() => {
    if (autoSubmitted || !orderID || !email) return;
    setAutoSubmitted(true);
    void lookup(orderID, email);
  }, [autoSubmitted, email, lookup, orderID]);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setAutoSubmitted(true);
    await lookup(orderID, email);
  }

  const found = result?.found ? result : null;
  const currency = found?.currency || 'USD';
  const items = found?.items?.length ? found.items : [];
  const paymentTest = hasPaymentTestItem(items);
  const placedAt = formatDate(found?.createdAt);
  const shippedAt = formatDate(found?.shippedAt ?? found?.fulfilledAt ?? undefined);
  const deliveredAt = formatDate(found?.deliveredAt ?? undefined);
  const shipTo = found?.shipping
    ? [found.shipping.city, found.shipping.state, found.shipping.country].filter(Boolean).join(', ')
    : '';
  const statusMeta = getOrderStatusMeta(found?.status);

  return (
    <div className="kk-paper">
    <div className="kk-container kk-support">
      <header className="kk-support-heading">
        <h1>Track order</h1>
        <p>Check production, carrier tracking, and delivery status.</p>
      </header>
      <section className="mt-7 grid gap-6 lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)] lg:items-start">
        <div>
          <form onSubmit={onSubmit} className="kk-tracking-form space-y-4">
            <Input
              label="Order ID"
              placeholder="KK-YYMMDD-ABCDE"
              value={orderID}
              onChange={(e) => setOrderID(e.target.value.trim())}
              required
            />
            <Input
              type="email"
              label="Email used at checkout"
              placeholder="name@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value.trim())}
              required
            />
            <button
              className="kk-focus kk-button w-full disabled:opacity-50 sm:w-auto"
              disabled={loading || !orderID || !email}
              type="submit"
            >
              {loading ? 'Checking...' : 'Check status'}
            </button>
          </form>

          {err ? <p role="alert" className="mt-4 text-sm text-[#a52924]">{err}</p> : null}
        </div>

        <div className="kk-tracking-result min-w-0" aria-live="polite">
          {!result && !loading ? (
            <div>
              <h2 className="text-xl font-black">Where’s my order ID?</h2>
              <p className="kk-paper-muted mt-2 text-sm leading-6">
                It’s in your Kami Kulture receipt. Open the tracking link in that email to fill in your order details automatically.
              </p>
            </div>
          ) : loading ? (
            <div className="py-8">
              <h2 className="text-xl font-black">Checking order...</h2>
              <p className="mt-2 text-sm kk-paper-muted">This usually takes a second.</p>
            </div>
          ) : found ? (
            <>
              <div className="flex flex-col gap-3 border-b border-[var(--kk-paper-rule)] pb-4 sm:flex-row sm:items-start sm:justify-between">
                <div>
                  <p className="text-xs font-black uppercase kk-paper-muted">Current status</p>
                  <h2 className="mt-1 text-2xl font-black">{statusMeta.label}</h2>
                  <p className="mt-1 max-w-md text-sm leading-6 kk-paper-muted">
                    {paymentTest ? PAYMENT_TEST_DESCRIPTION : statusMeta.customerDescription}
                  </p>
                  {placedAt ? <p className="mt-1 text-sm kk-paper-muted">Placed {placedAt}</p> : null}
                  {shippedAt ? <p className="mt-1 text-sm kk-paper-muted">Shipped {shippedAt}</p> : null}
                  {deliveredAt ? <p className="mt-1 text-sm kk-paper-muted">Delivered {deliveredAt}</p> : null}
                  {shipTo ? <p className="mt-1 text-sm kk-paper-muted">Ship to {shipTo}</p> : null}
                  {found.printifyStatus ? (
                    <p className="mt-1 text-sm kk-paper-muted">
                      Fulfillment status: {found.printifyStatus.replace(/[-_]+/g, ' ')}
                    </p>
                  ) : null}
                </div>
                <div className={`rounded-md px-3 py-2 text-sm font-black ${statusMeta.badgeClass}`}>
                  {formatMoney(found.amountTotal, currency)}
                </div>
              </div>

              {!paymentTest && <div className="mt-5 grid grid-cols-2 gap-4 xl:grid-cols-4">
                {ORDER_TRACKING_STEPS.map((step, index) => {
                  const isActive = !statusMeta.isProblem && statusMeta.phase >= step.phase;
                  return (
                    <div
                      key={step.title}
                      className={`border-l-2 pl-3 ${
                        isActive ? 'border-[var(--kk-blue)]' : 'border-[var(--kk-paper-rule)]'
                      }`}
                    >
                      <p className="text-xs font-black uppercase kk-paper-muted">Step {index + 1}</p>
                      <p className={isActive ? 'mt-1 font-semibold text-inherit' : 'mt-1 font-semibold kk-paper-muted'}>
                        {step.title}
                      </p>
                      <p className="mt-1 text-xs leading-5 kk-paper-muted">{step.body}</p>
                    </div>
                  );
                })}
              </div>}

              {(found.trackingNumber || found.trackingUrl) ? (
                <div className="mt-5 rounded-lg border border-[var(--kk-blue)]/30 bg-white p-4">
                  <p className="text-xs font-black uppercase kk-paper-link">Carrier tracking</p>
                  <p className="mt-2 break-all text-lg font-black text-inherit">
                    {[found.trackingCarrier?.toUpperCase(), found.trackingNumber].filter(Boolean).join(' ') || 'Tracking available'}
                  </p>
                  {found.trackingUrl ? (
                    <a
                      href={found.trackingUrl}
                      className="kk-focus kk-button mt-3"
                      rel="noopener noreferrer"
                      target="_blank"
                    >
                      Open carrier tracking
                    </a>
                  ) : null}
                </div>
              ) : null}

              {items.length > 0 ? (
                <div className="mt-5">
                  <h3 className="text-sm font-black uppercase kk-paper-muted">Items</h3>
                  <ul className="mt-2 divide-y divide-[var(--kk-paper-rule)]">
                    {items.map((item, index) => (
                      <li key={`${item.sku ?? item.title}-${index}`} className="flex gap-4 py-3">
                        <div className="min-w-0 flex-1">
                          <p className="font-semibold text-inherit">{item.title}</p>
                          <p className="mt-1 text-sm kk-paper-muted">
                            {[item.color, item.size].filter(Boolean).join(' / ') || 'Standard'} / Qty {item.qty}
                          </p>
                        </div>
                        <p className="shrink-0 text-sm font-semibold text-inherit">
                          {formatMoney(item.unitPrice, currency)}
                        </p>
                      </li>
                    ))}
                  </ul>
                </div>
              ) : null}

              <div className="mt-5 space-y-2 border-t border-[var(--kk-paper-rule)] pt-4 text-sm">
                <div className="flex justify-between gap-4 kk-paper-muted">
                  <span>Subtotal</span>
                  <span>{formatMoney(found.amountSubtotal ?? found.amountTotal, currency)}</span>
                </div>
                <div className="flex justify-between gap-4 kk-paper-muted">
                  <span>Shipping</span>
                  <span>{formatMoney(found.amountShipping, currency)}</span>
                </div>
                <div className="flex justify-between gap-4 kk-paper-muted">
                  <span>Tax</span>
                  <span>{formatMoney(found.amountTax, currency)}</span>
                </div>
                <div className="flex justify-between gap-4 pt-2 text-lg font-black text-inherit">
                  <span>Total</span>
                  <span>{formatMoney(found.amountTotal, currency)}</span>
                </div>
              </div>
            </>
          ) : (
            <div className="py-8">
              <h2 className="text-xl font-black">No match found</h2>
              <p className="mt-2 text-sm leading-6 kk-paper-muted">
                Check the order ID and use the exact email from checkout. If it still fails, reply
                to your receipt or contact support.
              </p>
              <a
                href="mailto:orders@kamikulture.com"
                className="kk-focus mt-5 inline-flex h-11 items-center justify-center rounded-md border border-[var(--kk-paper-rule)] px-4 text-sm font-semibold hover:bg-white"
              >
                Contact support
              </a>
            </div>
          )}
        </div>
      </section>

      <div className="mt-8 flex flex-col gap-3 sm:flex-row">
        <Link
          href="/products"
          className="kk-focus inline-flex h-11 items-center justify-center rounded-md border border-[var(--kk-paper-rule)] px-4 text-sm font-semibold hover:bg-white"
        >
          Browse more designs
        </Link>
        <a
          href="mailto:orders@kamikulture.com"
          className="kk-focus inline-flex h-11 items-center justify-center rounded-md border border-[var(--kk-paper-rule)] px-4 text-sm font-semibold hover:bg-white"
        >
          Contact support
        </a>
      </div>
    </div>
    </div>
  );
}

export default function TrackOrderPage() {
  return (
    <Suspense fallback={<div className="kk-container max-w-5xl py-14 text-center">Loading...</div>}>
      <TrackOrderInner />
    </Suspense>
  );
}
