import type { CatalogProduct, CatalogVariant } from "./catalog";
import { productThumbnail } from "./productThumbnail";

const legacyPhotos: Record<string, string[]> = {
  white: ["Front.png"],
  "light pink": ["Front (1).png"],
  "heather red": ["Front (2).png", "Duo.png"],
};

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
  return source.length ? [...new Set([productThumbnail(product.slug, source), ...source])].slice(0, 8) : [];
}
