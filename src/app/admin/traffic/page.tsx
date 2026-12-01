import Link from 'next/link';
import { ChartNoAxesColumnIncreasing } from 'lucide-react';
import { requireAdminPageAccess } from '@/lib/adminPageAuth';
import { readTrafficReport } from '@/lib/trafficReport';

const count = new Intl.NumberFormat('en-US');
const date = new Intl.DateTimeFormat('en-US', { month: 'short', day: 'numeric', timeZone: 'UTC' });
const label = (day: string) => date.format(new Date(`${day}T00:00:00Z`));
const sourceNames: Record<string, string> = {
  google: 'Google', instagram: 'Instagram', tiktok: 'TikTok', facebook: 'Facebook', other: 'Other referrals', direct: 'Direct / unknown',
};

export default async function TrafficPage({ searchParams }: { searchParams: Promise<{ days?: string }> }) {
  await requireAdminPageAccess('/admin/traffic');
  const days = (await searchParams).days === '30' ? 30 : 7;
  const enabled = process.env.TRAFFIC_ENABLED === 'true';
  const report = enabled ? await readTrafficReport(days).catch(() => null) : null;
  const conversion = report?.visits ? `${(100 * report.paidVisits / report.visits).toFixed(1)}%` : '--';
  const max = Math.max(1, ...report?.daily.map(day => day.visits) ?? []);
  return <section className="mx-auto max-w-7xl px-4 py-7 sm:px-6">
    <header className="flex flex-wrap items-end justify-between gap-4">
      <div><p className="flex items-center gap-2 text-xs font-bold uppercase text-[#35d7f2]"><ChartNoAxesColumnIncreasing size={15} /> Store analytics</p><h1 className="mt-1 text-3xl font-black">Traffic</h1></div>
      <nav aria-label="Report period" className="flex gap-1 rounded-md border border-white/15 p-1">
        {([7, 30] as const).map(n => <Link className={`kk-focus rounded px-3 py-2 text-sm font-semibold ${n === days ? 'bg-[#d6ff57] text-black' : 'text-white/70 hover:bg-white/10'}`} href={`/admin/traffic?days=${n}`} key={n} aria-current={n === days ? 'page' : undefined}>{n} days</Link>)}
      </nav>
    </header>
    {report ? <>
      <p className="mt-4 text-sm text-white/65">{label(report.daily[0].day)} to {label(report.daily[days - 1].day)} (Manila time) · Opted-in visits</p>
      <dl className="mt-5 grid grid-cols-2 gap-5 border-y border-white/15 py-5 sm:grid-cols-3 lg:grid-cols-6">
        {[
          ['Visits', report.visits], ['Page views', report.views], ['Visits with cart adds', report.cartVisits],
          ['Visits that started payment', report.checkouts], ['Paid orders', report.orders], ['Visit conversion', conversion],
        ].map(([name, value]) => <div key={name}><dt className="text-sm text-white/65">{name}</dt><dd className="mt-2 text-2xl font-bold tabular-nums">{typeof value === 'number' ? count.format(value) : value}</dd></div>)}
      </dl>
      <section className="mt-7 border-b border-white/15 pb-5">
        <h2 className="text-lg font-bold">Visits by day</h2>
        {report.visits ? <>
          <div aria-hidden="true" className="mt-4 grid h-36 items-end gap-1 border-b border-white/15" style={{ gridTemplateColumns: `repeat(${days}, minmax(0, 1fr))` }}>
            {report.daily.map(day => <div key={day.day} className="h-full content-end" title={`${label(day.day)}: ${count.format(day.visits)}`}><div className="w-full rounded-t-sm bg-[#35d7f2]" style={{ height: `${day.visits / max * 100}%` }} /></div>)}
          </div>
          <details className="mt-3 text-sm"><summary className="kk-focus cursor-pointer text-white/70">Daily totals</summary><dl className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-4 lg:grid-cols-6">{report.daily.map(day => <div className="flex justify-between gap-2 border-b border-white/10 py-1" key={day.day}><dt>{label(day.day)}</dt><dd className="tabular-nums">{count.format(day.visits)}</dd></div>)}</dl></details>
        </> : <p className="mt-3 text-sm text-white/65">No visits recorded in this period.</p>}
      </section>
      <div className="mt-7 grid gap-8 lg:grid-cols-2">
        <section className="min-w-0">
          <h2 className="text-lg font-bold">Traffic sources</h2>
          {report.sources.length ? <table className="mt-3 w-full text-left text-sm">
            <thead className="border-b border-white/15 text-white/65"><tr><th className="py-2">Source</th><th className="text-right">Visits</th><th className="text-right">Paid orders</th></tr></thead>
            <tbody className="divide-y divide-white/10">{report.sources.map(row => <tr key={row.source}><th scope="row" className="py-2 font-medium">{sourceNames[row.source] ?? 'Other referrals'}</th><td className="text-right tabular-nums">{count.format(row.visits)}</td><td className="text-right tabular-nums">{count.format(row.orders)}</td></tr>)}</tbody>
          </table> : <p className="mt-3 text-sm text-white/65">No referral data yet.</p>}
        </section>
        <section className="min-w-0">
          <h2 className="text-lg font-bold">Top products</h2>
          {report.products.length ? <table className="mt-3 w-full text-left text-sm">
            <thead className="border-b border-white/15 text-white/65"><tr><th className="py-2">Product</th><th className="px-1 text-right">Views</th><th className="text-right">Cart adds</th></tr></thead>
            <tbody className="divide-y divide-white/10">{report.products.map(row => <tr key={row.path}><th scope="row" className="py-2 font-medium"><Link href={row.path} className="kk-focus break-words capitalize hover:underline">{row.path.replace('/products/', '').replaceAll('-', ' ')}</Link></th><td className="px-1 text-right tabular-nums">{count.format(row.views)}</td><td className="text-right tabular-nums">{count.format(row.adds)}</td></tr>)}</tbody>
          </table> : <p className="mt-3 text-sm text-white/65">No product activity yet.</p>}
        </section>
      </div>
      <p className="mt-7 text-xs text-white/55">Activity is grouped by when the visit began. Paid orders exclude tests, owner offers, cancellations, and refunds.</p>
    </> : <p className="mt-6 border-y border-white/15 py-5 text-sm text-white/75" role="status">{enabled ? 'Traffic data is temporarily unavailable.' : 'Traffic collection is off.'}</p>}
  </section>;
}
