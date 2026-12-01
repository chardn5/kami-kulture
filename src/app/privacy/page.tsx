import { TrafficPreferences } from '@/components/StorefrontTraffic';

export const metadata = {
  title: "Privacy Policy",
  description: "How Kami Kulture collects and uses information.",
};

const lastUpdated = "November 30, 2026";

export default function PrivacyPage() {
  return (
    <div className="kk-container max-w-3xl py-12 text-[#f6f5f7]">
      <p className="text-sm font-black uppercase text-[#ff4f5f]">Store policy</p>
      <h1 className="mt-2 text-3xl font-black">Privacy Policy</h1>
      <p className="mt-2 text-sm text-[#f6f5f7]/58">Last updated: {lastUpdated}</p>

      <div className="mt-6 space-y-6 rounded-lg border border-[#f6f5f7]/12 bg-[#1a1a20] p-6 text-sm leading-7 text-[#f6f5f7]/72">
        <p>
          We collect only the information needed to process orders and provide support.
          This typically includes your name, email, shipping address, and payment details
          handled securely by our payment processor (PayPal). We do not store full card data.
        </p>
        <h2 className="text-lg font-black text-[#f6f5f7]">Data Use</h2>
        <ul className="list-disc space-y-1 pl-5">
          <li>Order processing and customer support</li>
          <li>Fraud prevention and security</li>
          <li>Optional first-party storefront analytics</li>
        </ul>
        <p>When optional analytics is available and you allow it, we use a random visit ID to count store pages, cart actions, and whether a visit led to a paid order. We record broad referral categories, not full referrer URLs. We do not include names, email addresses, delivery addresses, or payment details in analytics. We remove visit records older than 90 days during daily cleanup.</p>
        {process.env.TRAFFIC_ENABLED === 'true' && <TrafficPreferences />}
        <h2 className="text-lg font-black text-[#f6f5f7]">Third Parties</h2>
        <p>
          Payments are processed by PayPal. Transaction details may be shared with PayPal to
          prevent fraud and complete your purchase.
        </p>
        <p>We share your delivery address, contact information, and selected items with Printify and its production and delivery partners to calculate shipping, print your products, and deliver your order. Our hosting and database providers process order data to operate this store, and our email provider delivers transactional messages.</p>
        <h2 className="text-lg font-black text-[#f6f5f7]">Browser Storage</h2>
        <p>Your browser stores your cart so it can be restored when you return. Admin sessions use authentication cookies. Clearing browser storage removes your saved cart. Shipping details entered during checkout are sent to our server and fulfillment partner when calculating a delivery quote.</p>
        <h2 className="text-lg font-black text-[#f6f5f7]">Order Records</h2>
        <p>Order records include the items, delivery details, payment references, and status history needed for fulfillment, support, fraud prevention, and record keeping. Access is limited to the people and service providers needed to operate the store.</p>
        <h2 className="text-lg font-black text-[#f6f5f7]">Your Rights</h2>
        <p>
          You may request deletion or export of your data. Contact us at{" "}
          <a href="mailto:support@kamikulture.com" className="text-[#8ae1e7]">support@kamikulture.com</a>.
        </p>
      </div>
    </div>
  );
}
