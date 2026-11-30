import type { CatalogProduct, CatalogVariant } from "./catalog";
import { productThumbnail } from "./productThumbnail";

const legacyPhotos: Record<string, string[]> = {
  white: ["Front.png"],
  "light pink": ["Front (1).png"],
  "heather red": ["Front (2).png", "Duo.png"],
};

const hostedFronts: Record<string, string> = {
  "/mockup/6add9c0feee2532ed208bb08/78963/98445/training-arc-mode.jpg": "training-arc-mode/graphite-front.jpg",
  "/mockup/6add9c0feee2532ed208bb08/78993/98445/training-arc-mode.jpg": "training-arc-mode/ivory-front.jpg",
  "/mockup/689e27a7e99e06b0d50247c8/78963/98445/unisex-garment-dyed-t-shirt.jpg": "powerover9000/graphite-front.jpg",
  "/mockup/689e27a7e99e06b0d50247c8/78993/98445/unisex-garment-dyed-t-shirt.jpg": "powerover9000/ivory-front.jpg",
  "/mockup/689e27a7e99e06b0d50247c8/101813/98445/unisex-garment-dyed-t-shirt.jpg": "powerover9000/china-blue-front.jpg",
};

function crawlableFront(src: string) {
  if (!src.startsWith("https://images-api.printify.com/mockup/")) return src;
  const url = new URL(src);
  const file = url.searchParams.get("camera_label") === "front" && hostedFronts[url.pathname];
  return file ? `/images/shopping/${file}` : src;
}

export function getInitialVariant(product: CatalogProduct, sku?: string | string[]) {
  const available = product.variants?.filter((variant) => variant.isAvailable);
  return (typeof sku === "string" ? available?.find((variant) => variant.sku === sku) : undefined)
    ?? available?.[0];
}

export function getVariantImages(product: CatalogProduct, color: string, variant?: CatalogVariant) {
  const local = product.slug === "sorryimlate" ? legacyPhotos[color.toLowerCase()] : undefined;
  const colorVariant = product.variants?.find((item) => item.color === color && item.images?.length);
  const variantImages = local?.map((file) => `/images/products/sorryimlate/${encodeURIComponent(file)}`)
    ?? (variant?.color === color && variant.images?.length ? variant.images : colorVariant?.images);
  const source = variantImages?.length ? variantImages : product.images;
  return source.length ? [...new Set([productThumbnail(product.slug, source), ...source].map(crawlableFront))].slice(0, 8) : [];
}
