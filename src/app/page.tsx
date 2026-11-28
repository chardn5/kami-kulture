import Link from "next/link";
import Image from "next/image";
import { ArrowDown, ArrowRight, Ruler, Shirt, Truck } from "lucide-react";
import ProductCard from "@/components/ProductCard";
import { getCatalogProducts } from "@/lib/catalog";

export const dynamic = "force-dynamic";

const cover = "/images/products/over9000/Person 1 (1).png";
const guides = [
  { title: "Size guide", href: "/size-guide", icon: Ruler },
  { title: "Shipping & returns", href: "/shipping-returns", icon: Truck },
  { title: "Track your order", href: "/track-order", icon: Shirt },
];

export default async function HomePage() {
  const products = await getCatalogProducts();
  const featured = products.slice(0, 4);

  return (
    <>
      <section className="kk-cover">
        <Image src={cover} alt="" fill priority sizes="100vw" className="kk-cover-image" />
        <div className="kk-container kk-cover-content">
          <h1>Kami<br />Kulture<span>.</span></h1>
          <p>Original anime-inspired graphic tees.</p>
          <Link href={featured.length ? "#the-collection" : "/products"} className="kk-button gap-3">
            Explore the collection <ArrowDown size={16} aria-hidden="true" />
          </Link>
        </div>
        <Link href="/products/powerover9000" className="kk-cover-credit kk-focus">
          Power Level Over 9000 <ArrowRight size={16} aria-hidden="true" />
        </Link>
      </section>

      {featured.length > 0 && (
        <section id="the-collection" className="kk-paper scroll-mt-16">
          <div className="kk-container py-10 sm:py-14">
          <div className="kk-section-heading">
            <h2>The graphic tee collection</h2>
            <Link href="/products" className="kk-text-link">Shop all designs <ArrowRight size={16} aria-hidden="true" /></Link>
          </div>
          <div className="kk-product-grid">
            {featured.map((product) => <ProductCard key={product.slug} product={product} heading="h3" />)}
          </div>
          </div>
        </section>
      )}

      <section aria-label="Shopping help" className="kk-help-band">
        <div className="kk-container grid divide-y divide-white/15 sm:grid-cols-3 sm:divide-x sm:divide-y-0">
          {guides.map(({ title, href, icon: Icon }) => (
            <Link key={href} href={href} className="kk-focus flex min-h-16 items-center gap-3 px-3 py-4 font-bold hover:text-[#ff775f]">
              <Icon size={19} aria-hidden="true" /> {title} <ArrowRight className="ml-auto" size={16} aria-hidden="true" />
            </Link>
          ))}
        </div>
      </section>
    </>
  );
}
