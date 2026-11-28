import Link from 'next/link';

export const metadata = {
  title: "Shipping & Returns",
  description: "Production times, shipping, returns and exchanges.",
};

const lastUpdated = "October 25, 2026";

export default function ShippingReturnsPage() {
  return (
    <div className="kk-paper">
    <div className="kk-container kk-support">
      <header className="kk-support-heading">
        <h1>Shipping &amp; returns</h1>
        <p>Last updated: {lastUpdated}</p>
      </header>
      <nav aria-label="Shipping and returns sections" className="kk-support-links">
        <a href="#production" className="kk-focus kk-paper-link">Production</a>
        <a href="#shipping" className="kk-focus kk-paper-link">Shipping</a>
        <a href="#returns" className="kk-focus kk-paper-link">Returns</a>
        <a href="#changes" className="kk-focus kk-paper-link">Order changes</a>
      </nav>

      <div className="kk-policy">
        <section id="production" className="kk-support-section scroll-mt-24">
        <h2>Production</h2>
        <p>
          Kami Kulture items are <strong>printed on demand</strong>. Most orders need{" "}
          <strong>3-7 business days</strong> for production before the package is handed to
          the carrier.
        </p>

        </section>
        <section id="shipping" className="kk-support-section scroll-mt-24">
        <h2>Shipping</h2>
        <ul className="list-disc space-y-1 pl-5">
          <li>Shipping is calculated for your actual items and delivery address before payment.</li>
          <li>Checkout confirms whether standard delivery is available for your destination. If no rate is available, payment stays disabled.</li>
          <li>All prices and shipping charges are shown in US dollars (USD). Your payment provider may apply currency conversion.</li>
          <li>Tracking is sent when the carrier provides it.</li>
          <li>Transit times vary by destination and carrier.</li>
          <li>Production time and transit time are separate. International orders may take longer due to customs and local delivery.</li>
          <li>Import duties, customs fees, and local taxes charged on arrival are not included in the checkout total and may be payable by the recipient.</li>
        </ul>
        <p>We do not promise a delivery date before a carrier estimate is available. If you need a shirt for a particular event, contact support before ordering. Multiple items may ship separately.</p>

        <Link href="/track-order" className="kk-focus kk-paper-link inline-block underline">Track an order</Link>
        </section>
        <section id="returns" className="kk-support-section scroll-mt-24">
        <h2>Returns &amp; exchanges</h2>
        <p>
          Defective, damaged, misprinted, or incorrect items are eligible for review within{" "}
          <strong>30 days of delivery</strong>. Because each item is made after purchase,
          returns for buyer preference or wrong size are not automatically guaranteed, but
          contact us and we will look for the best available option.
        </p>
        <p>
          Start a request at{" "}
          <a href="mailto:support@kamikulture.com" className="kk-paper-link underline">
            support@kamikulture.com
          </a>{" "}
          with your order ID and clear photos if the item arrived damaged or incorrect.
        </p>

        </section>
        <section id="changes" className="kk-support-section scroll-mt-24">
        <h2>Cancellations &amp; address changes</h2>
        <p>
          If the order has not entered production yet, contact us as soon as possible and we
          will try to update or cancel it. Once production starts, changes may no longer be
          possible.
        </p>
        </section>
      </div>
    </div>
    </div>
  );
}
