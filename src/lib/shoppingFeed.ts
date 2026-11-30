import type { CatalogProduct } from "./catalog";
import { getVariantImages } from "./productVariant";

// Sorry I'm Late is excluded while its legacy Printify product returns 404.
export const shoppingPilot = ["training-arc-mode", "powerover9000"] as const;

// One-item U.S. Standard estimate for the two Printify Choice pilot designs.
// Checkout continues to quote the actual address and basket through Printify.
const usShipping = "<g:shipping><g:country>US</g:country><g:service>Standard</g:service><g:price>5.35 USD</g:price></g:shipping>";

function escapeXml(value: string) {
  return value.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&apos;" })[c]!);
}

export function shoppingFeed(products: CatalogProduct[], origin: string) {
  const groups = shoppingPilot.map((slug) => {
    const product = products.find((entry) => entry.slug === slug);
    if (!product?.description) return [];
    const { title, description } = product;
    const seen = new Set<string>();
    return (product.variants ?? []).flatMap((variant) => {
      const { sku, size, color, price } = variant;
      if (!variant.isAvailable || !sku || !size || !color || price === undefined || !Number.isFinite(price) || price <= 0 || seen.has(sku)) return [];
      const [image] = getVariantImages(product, color, variant);
      if (!image) return [];
      const imageLink = new URL(image, origin);
      // Printify disallows crawling of its mockup CDN; submit only hosted images.
      if (imageLink.origin !== new URL(origin).origin) return [];
      seen.add(sku);
      const link = new URL(`/products/${slug}`, origin);
      link.searchParams.set("variant", sku);
      const attributes = {
        id: sku,
        item_group_id: slug,
        item_group_title: title,
        title: `${title} T-Shirt - ${color} / ${size}`,
        description,
        link: link.toString(),
        image_link: imageLink.toString(),
        availability: "in_stock",
        price: `${price.toFixed(2)} USD`,
        condition: "new",
        brand: "Kami Kulture",
        color,
        size,
        size_system: "US",
        age_group: "adult",
        gender: "unisex",
        excluded_destination: "Shopping_ads",
      };
      const fields = Object.entries(attributes).map(([key, value]) => `<g:${key}>${escapeXml(value)}</g:${key}>`);
      return [`<item>${fields.join("")}${usShipping}</item>`];
    });
  });

  // A failed catalog read must not replace a previously fetched feed with an empty one.
  if (!groups.some((items) => items.length)) return null;
  return `<?xml version="1.0" encoding="UTF-8"?>\n<rss version="2.0" xmlns:g="http://base.google.com/ns/1.0"><channel>\n<title>Kami Kulture</title><link>${escapeXml(origin)}</link><description>Kami Kulture free listings pilot</description>\n${groups.flat().join("\n")}\n</channel></rss>`;
}
