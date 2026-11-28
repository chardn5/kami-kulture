import Link from "next/link";

export default function Footer() {
  const year = new Date().getFullYear();
  return (
    <footer className="mt-20 border-t border-[#f6f5f7]/10 bg-[#0b0b0f]">
      <div className="kk-container grid gap-8 py-10 text-sm text-[#f6f5f7]/74 md:grid-cols-[1.3fr_1fr_1fr]">
        <div>
          <p className="text-base font-black uppercase text-[#f6f5f7]">Kami Kulture</p>
          <p className="mt-2 max-w-sm leading-6">
            Original anime-inspired shirt designs, printed on demand and fulfilled through trusted production partners.
          </p>
        </div>

        <div>
          <p className="font-semibold text-[#f6f5f7]">Help</p>
          <div className="mt-3 flex flex-col gap-2">
            <a href="mailto:support@kamikulture.com" className="kk-focus rounded-md hover:text-[#8ae1e7]">
              support@kamikulture.com
            </a>
            <Link href="/track-order" className="kk-focus rounded-md hover:text-[#8ae1e7]">
              Track order
            </Link>
            <Link href="/shipping-returns" className="kk-focus rounded-md hover:text-[#8ae1e7]">
              Shipping and returns
            </Link>
            <Link href="/faq" className="kk-focus rounded-md hover:text-[#8ae1e7]">
              FAQ
            </Link>
            <Link href="/contact" className="kk-focus rounded-md hover:text-[#8ae1e7]">
              Contact
            </Link>
          </div>
        </div>

        <div>
          <p className="font-semibold text-[#f6f5f7]">Store</p>
          <div className="mt-3 flex flex-col gap-2">
            <Link href="/products" className="kk-focus rounded-md hover:text-[#8ae1e7]">
              Shop products
            </Link>
            <Link href="/size-guide" className="kk-focus rounded-md hover:text-[#8ae1e7]">
              Size guide
            </Link>
            <Link href="/privacy" className="kk-focus rounded-md hover:text-[#8ae1e7]">
              Privacy policy
            </Link>
            <Link href="/terms" className="kk-focus rounded-md hover:text-[#8ae1e7]">
              Terms of service
            </Link>
          </div>
        </div>
      </div>

      <div className="border-t border-[#f6f5f7]/10">
        <div className="kk-container flex flex-col gap-3 py-5 text-xs text-[#f6f5f7]/56 sm:flex-row sm:items-center sm:justify-between">
          <p>Copyright {year} Kami Kulture. All rights reserved.</p>
          <p>Secure checkout with PayPal. Printed after purchase.</p>
        </div>
      </div>
    </footer>
  );
}
