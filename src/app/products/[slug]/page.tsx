// /src/app/products/[slug]/page.tsx
import type { Metadata } from "next";
import {
  getCatalogProduct,
  getCatalogProducts,
  type CatalogProduct,
  type CatalogVariant,
} from "@/lib/catalog";
import { getInitialVariant, getVariantImages } from "@/lib/productVariant";
import { STOREFRONT_ORIGIN as SITE_URL } from "@/lib/storefrontOrigin";
import PDPClient from "./PDPClient";
import { notFound } from "next/navigation";

const DEFAULT_DESC = "Anime-inspired designs printed on demand.";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const product = await getCatalogProduct(slug);

  const title = product ? `${product.title}` : "Product";
  const description = product?.description ?? DEFAULT_DESC;
  const url = new URL(`/products/${slug}`, SITE_URL).toString();
  const ogImages = product?.images?.length
    ? product.images.map((u) => ({ url: u }))
    : [{ url: "/og.png" }];

  return {
    title,
    description,
    alternates: { canonical: url },
    openGraph: {
      title,
      description,
      url,
      // Note: Next Metadata doesn't support 'product' here.
      // Using 'website' is valid and keeps OG tags type-safe.
      type: "website",
      images: ogImages,
      siteName: "Kami Kulture",
    },

    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: product?.images?.length ? [product.images[0]] : ["/og.png"],
    },
  };
}

export default async function ProductPage({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ variant?: string | string[] }>;
}) {
  const { slug } = await params;
  const products = await getCatalogProducts();
  const product = products.find((p) => p.slug === slug);
  if (!product) {
    notFound();
  }

  // simple recs (exclude current)
  const recs = products.filter((p) => p.slug !== product.slug).slice(0, 3);

  const { variant: sku } = await searchParams;
  const variant = getInitialVariant(product, sku);
  const url = new URL(`/products/${slug}`, SITE_URL);
  if (typeof sku === "string" && sku === variant?.sku) url.searchParams.set("variant", sku);

  return (
    <>
      <ProductJsonLd product={product} variant={variant} url={url.toString()} />
      <PDPClient key={variant?.sku ?? slug} product={product} recs={recs} initialSku={variant?.sku} />
    </>
  );
}

/** ---- JSON-LD (server-rendered) ---- */
function ProductJsonLd({
  product,
  variant,
  url,
}: {
  product: CatalogProduct;
  variant?: CatalogVariant;
  url: string;
}) {
  const images = getVariantImages(product, variant?.color ?? product.colors?.[0] ?? "", variant);
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.title,
    description: product.description || undefined,
    image: images.length ? images.map((image) => new URL(image, SITE_URL).toString()) : undefined,
    sku: variant?.sku,
    color: variant?.color,
    size: variant?.size,
    brand: { "@type": "Brand", name: "Kami Kulture" },
    offers: {
      "@type": "Offer",
      url,
      priceCurrency: "USD",
      price: (variant?.price ?? product.price).toFixed(2),
      availability: variant?.isAvailable
        ? "https://schema.org/InStock"
        : "https://schema.org/OutOfStock",
    },
  };

  return (
    <script
      type="application/ld+json"
      suppressHydrationWarning
      dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }}
    />
  );
}
