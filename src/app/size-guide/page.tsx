import SizeChart from '@/components/SizeChart';
import Link from 'next/link';

export const metadata = { title: 'Size Guide', description: 'Garment-specific size charts in inches and centimeters for Kami Kulture tees.' };

const charts = [
  { slug: 'powerover9000', model: 'Comfort Colors 1717', example: 'Power Level Over 9000' },
  { slug: 'sorryimlate', model: 'Gildan 5000', example: "Sorry I'm Late" },
];

export default function SizeGuidePage() {
  return (
    <div className="kk-paper">
      <div className="kk-container kk-support">
        <header className="kk-support-heading">
          <h1>Size guide</h1>
          <p>Compare a tee you already like with the chart for your garment. You can find the garment model on the product page.</p>
        </header>

        <nav aria-label="Garment size charts" className="kk-support-links">
          {charts.map(({ slug, model }) => <a key={slug} href={`#${slug}`} className="kk-focus kk-paper-link">{model}</a>)}
        </nav>

        <section className="kk-support-section">
          <h2>How to measure</h2>
          <ol className="grid gap-4 sm:grid-cols-3">
            <li><strong>1. Lay it flat</strong><p>Smooth out the shirt without stretching it.</p></li>
            <li><strong>2. Measure width</strong><p>Measure across the chest from underarm to underarm.</p></li>
            <li><strong>3. Measure length</strong><p>Measure from the high shoulder near the collar to the bottom hem.</p></li>
          </ol>
        </section>

        <div className="grid gap-8 md:grid-cols-2">
          {charts.map(({ slug, model, example }) => (
            <section key={slug} id={slug} aria-label={model} className="kk-support-section scroll-mt-24">
              <SizeChart slug={slug} standalone />
              <Link href={`/products/${slug}`} className="kk-focus kk-paper-link mt-4 inline-block text-sm underline">{example}</Link>
            </section>
          ))}
        </div>
        <p className="kk-paper-muted mt-6 text-sm">Size and color availability varies by design. <Link href="/contact" className="kk-paper-link underline">Ask us about fit</Link> before ordering.</p>
      </div>
    </div>
  );
}
