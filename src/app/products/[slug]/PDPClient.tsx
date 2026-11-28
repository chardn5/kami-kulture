"use client";

import { useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  Check,
  Ruler,
  ShoppingBag,
  Truck,
  X,
} from "lucide-react";
import { formatPrice } from "@/lib/format";
import { productThumbnail } from '@/lib/productThumbnail';
import { useCart } from "@/lib/cartStore";
import type { CatalogProduct } from "@/lib/catalog";
import { getGarment } from "@/data/garments";
import SizeChart from "@/components/SizeChart";

const swatches: Record<string, string> = {
  graphite: "#50504c",
  ivory: "#e9e3c9",
  "china blue": "#556b8d",
  white: "#f4f2e9",
  "light pink": "#efb6c7",
  "heather red": "#b74b55",
};

const sorryPhotos: Record<string, string[]> = {
  white: ["Front.png"],
  "light pink": ["Front (1).png"],
  "heather red": ["Front (2).png", "Duo.png"],
};

export default function PDPClient({
  product,
  recs,
}: {
  product: CatalogProduct;
  recs: CatalogProduct[];
}) {
  const available = product.variants?.filter((v) => v.isAvailable) ?? [];
  const first = available[0];
  const [color, setColor] = useState(first?.color ?? product.colors?.[0] ?? "");
  const [size, setSize] = useState(first?.size ?? product.sizes?.[0] ?? "");
  const [gallery, setGallery] = useState({ color, index: 0 });
  const [added, setAdded] = useState(false);
  const add = useCart((s) => s.add);
  const sizeDialog = useRef<HTMLDialogElement>(null);
  const variant = product.variants?.find(
    (v) => v.color === color && v.size === size,
  );
  const colorVariant = product.variants?.find(
    (v) => v.color === color && v.images?.length,
  );
  // Printify no longer serves these legacy variant mockups.
  const localPhotos = product.slug === "sorryimlate" ? sorryPhotos[color.toLowerCase()] : undefined;
  const sourceImages = localPhotos?.map(file => `/images/products/sorryimlate/${encodeURIComponent(file)}`)
    ?? (colorVariant?.images?.length ? colorVariant.images : product.images);
  const front = productThumbnail(product.slug, sourceImages);
  const images = sourceImages.length ? [...new Set([front, ...sourceImages])].slice(0, 8) : [];
  const mainIndex =
    gallery.color === color && gallery.index < images.length
      ? gallery.index
      : 0;
  const garment = getGarment(product.slug, product.garmentKey);

  function chooseColor(next: string) {
    setColor(next);
    setGallery({ color: next, index: 0 });
    setAdded(false);
    if (
      !product.variants?.some(
        (v) => v.color === next && v.size === size && v.isAvailable,
      )
    ) {
      setSize(
        product.variants?.find((v) => v.color === next && v.isAvailable)
          ?.size ?? "",
      );
    }
  }
  function addItem() {
    if (!variant?.isAvailable || !variant.sku || !variant.variantId) return;
    add({
      sku: variant.sku,
      title: product.title,
      qty: 1,
      price: variant.price ?? product.price,
      color,
      size,
      image: images[0],
      printifyProductId: variant.printifyProductId,
      printifyVariantId: variant.variantId,
    });
    setAdded(true);
  }

  return (
    <div className="kk-paper">
    <div className="kk-container kk-detail">
      <Link
        href="/products"
        className="kk-focus kk-paper-link mb-5 inline-flex items-center gap-2 text-sm font-semibold"
      >
        <ArrowLeft size={15} /> All designs
      </Link>
      <div className="kk-detail-grid">
        <header className="kk-detail-title">
          <h1>{product.title}</h1>
          <p className="kk-detail-price">
            {formatPrice(variant?.price ?? product.price)} <span>USD</span>
          </p>
        </header>
        <section className="kk-detail-gallery min-w-0" aria-label="Product gallery">
          <div className="kk-detail-photo relative overflow-hidden">
            {images[mainIndex] && (
              <Image
                src={images[mainIndex]}
                unoptimized={images[mainIndex].startsWith('https://images-api.printify.com/')}
                alt={`${product.title} in ${color}, view ${mainIndex + 1}`}
                fill
                priority
                sizes="(min-width:1024px) 55vw, 100vw"
                className={localPhotos && mainIndex === 0 ? "kk-detail-front object-contain" : "object-contain"}
              />
            )}
          </div>
          {images.length > 1 && (
            <div className="kk-detail-thumbnails" aria-label="Image views">
              {images.map((src, i) => (
                <button
                  key={src}
                  type="button"
                  aria-label={`View image ${i + 1}`}
                  aria-pressed={i === mainIndex}
                  onClick={() => setGallery({ color, index: i })}
                  className="kk-focus kk-detail-view relative aspect-square overflow-hidden"
                >
                  <Image
                    src={src}
                    unoptimized={src.startsWith('https://images-api.printify.com/')}
                    alt=""
                    fill
                    sizes="90px"
                    className="object-contain"
                  />
                </button>
              ))}
            </div>
          )}
        </section>
        <section className="kk-detail-buy min-w-0" aria-label="Choose your shirt">
          <div>
            <p className="mb-3 text-sm font-bold">
              Color{" "}
              <span className="ml-2 font-normal text-[#f6f5f7]/60">
                {color}
              </span>
            </p>
            <div className="flex flex-wrap gap-2">
              {product.colors?.map((c) => (
                <button
                  key={c}
                  type="button"
                  aria-pressed={c === color}
                  onClick={() => chooseColor(c)}
                  className="kk-focus kk-choice inline-flex min-h-11 items-center gap-2 px-3 text-sm"
                >
                  <span
                    className="h-4 w-4 rounded-full border border-white/20"
                    style={{ background: swatches[c.toLowerCase()] ?? "#777" }}
                  />
                  {c}
                </button>
              ))}
            </div>
            <div className="mb-3 mt-6 flex items-center justify-between">
              <p className="text-sm font-bold">
                Size{" "}
                <span className="ml-2 font-normal text-[#f6f5f7]/60">
                  {size}
                </span>
              </p>
              <button
                type="button"
                onClick={() => sizeDialog.current?.showModal()}
                className="kk-focus inline-flex items-center gap-1.5 text-sm text-[#8ae1e7] underline underline-offset-4"
              >
                <Ruler size={15} /> Size guide
              </button>
            </div>
            <div className="grid grid-cols-4 gap-2 sm:grid-cols-5">
              {product.sizes?.map((s) => {
                const enabled = product.variants?.some(
                  (v) => v.color === color && v.size === s && v.isAvailable,
                );
                return (
                  <button
                    key={s}
                    type="button"
                    disabled={!enabled}
                    aria-pressed={s === size}
                    title={!enabled ? `${s} unavailable in ${color}` : s}
                    onClick={() => {
                      setSize(s);
                      setAdded(false);
                    }}
                    className="kk-focus kk-choice h-11 text-sm font-bold disabled:cursor-not-allowed disabled:opacity-40 disabled:line-through"
                  >
                    {s}
                  </button>
                );
              })}
            </div>
            <button
              type="button"
              disabled={!variant?.isAvailable}
              onClick={addItem}
              className="kk-button mt-6 w-full gap-2 disabled:cursor-not-allowed disabled:opacity-40"
            >
              {added ? <Check size={18} /> : <ShoppingBag size={18} />}
              {!variant?.isAvailable
                ? "Currently unavailable"
                : added
                  ? "Added to your cart"
                  : "Add to cart"}
            </button>
            {added && (
              <Link
                href="/checkout"
                className="kk-focus mt-3 inline-flex w-full items-center justify-center gap-2 py-2 text-sm font-bold text-[#8ae1e7]"
              >
                Continue to checkout <ArrowRight size={16} />
              </Link>
            )}
            {!available.length && (
              <p role="status" className="mt-3 text-sm text-[#f6f5f7]/60">
                We are confirming availability with our production partner.{" "}
                <Link className="underline" href="/contact">
                  Contact us
                </Link>{" "}
                for help.
              </p>
            )}
            <p className="mt-4 flex items-center gap-2 text-xs text-[#f6f5f7]/65">
              <Truck size={16} /> Made to order. Production usually takes 3-7
              business days.
            </p>
            <Link
              href="/shipping-returns"
              className="kk-focus mt-2 inline-block text-xs text-[#8ae1e7] underline underline-offset-4"
            >
              Shipping calculated for your address at checkout
            </Link>
          </div>
          <div className="kk-detail-notes mt-6">
            {product.description && <p className="kk-paper-muted pb-4 text-sm leading-6">{product.description}</p>}
            <details className="py-4" open>
              <summary className="kk-focus cursor-pointer text-sm font-bold">
                The shirt
              </summary>
              <p className="mt-3 text-sm leading-6 text-[#f6f5f7]/65">
                {garment?.description}
              </p>
              <dl className="mt-3 space-y-2 text-xs">
                <div className="flex justify-between gap-4">
                  <dt className="text-[#f6f5f7]/50">Garment</dt>
                  <dd>{garment?.name ?? product.garment}</dd>
                </div>
                <div className="flex justify-between gap-4">
                  <dt className="text-[#f6f5f7]/50">Fabric</dt>
                  <dd className="text-right">{garment?.fabric}</dd>
                </div>
                <div className="flex justify-between gap-4">
                  <dt className="text-[#f6f5f7]/50">Weight</dt>
                  <dd>{garment?.weight}</dd>
                </div>
              </dl>
              <p className="mt-3 text-xs leading-5 text-[#f6f5f7]/50">
                {garment?.notes}
              </p>
            </details>
            <details className="py-4">
              <summary className="kk-focus cursor-pointer text-sm font-bold">
                Care & keeping
              </summary>
              <p className="mt-3 text-sm leading-6 text-[#f6f5f7]/65">
                Wash inside out in cold water with similar colors. Tumble dry
                low. Do not iron directly on the print. Follow the care label on
                your shirt.
              </p>
            </details>
            <details className="py-4">
              <summary className="kk-focus cursor-pointer text-sm font-bold">
                Delivery & returns
              </summary>
              <p className="mt-3 text-sm leading-6 text-[#f6f5f7]/65">
                Each shirt is printed after ordering. Delivery time is
                production plus carrier transit. Report damaged, misprinted, or
                incorrect items within 30 days of delivery. Check your size
                before ordering; preference and size exchanges are reviewed case
                by case.
              </p>
              <Link
                href="/shipping-returns"
                className="kk-focus mt-3 inline-block text-sm text-[#8ae1e7] underline"
              >
                Full shipping & returns policy
              </Link>
            </details>
          </div>
        </section>
      </div>
      <dialog
        ref={sizeDialog}
        aria-labelledby="size-title"
        className="kk-dialog w-[calc(100%_-_2rem)] max-w-xl rounded-lg border border-white/20 bg-[#1a1a20] p-5 text-[#f6f5f7] sm:p-7"
        onClick={(e) => {
          if (e.target === e.currentTarget) {
            const r = e.currentTarget.getBoundingClientRect();
            if (
              e.clientX < r.left ||
              e.clientX > r.right ||
              e.clientY < r.top ||
              e.clientY > r.bottom
            )
              sizeDialog.current?.close();
          }
        }}
      >
        <div className="mb-5 flex items-center justify-between gap-4">
          <h2 id="size-title" className="text-xl font-black">
            Find your fit
          </h2>
          <button
            type="button"
            aria-label="Close size guide"
            title="Close size guide"
            className="kk-icon"
            onClick={() => sizeDialog.current?.close()}
          >
            <X size={20} />
          </button>
        </div>
        <SizeChart slug={product.slug} garmentKey={product.garmentKey} />
        <Link
          href="/size-guide"
          className="kk-focus mt-4 inline-block text-sm text-[#8ae1e7] underline"
        >
          How to measure your shirt
        </Link>
      </dialog>
      {!!recs.length && (
        <section className="mt-16 border-t border-white/15 pt-8">
          <h2 className="text-2xl font-black">More graphic tees</h2>
          <div className="mt-5 grid gap-6 sm:grid-cols-2">
            {recs.map((p) => {
              const thumbnail = productThumbnail(p.slug, p.images);
              return (
              <Link
                key={p.slug}
                href={`/products/${p.slug}`}
                className="kk-focus flex items-center gap-5"
              >
                <div className="relative aspect-square w-28 shrink-0 overflow-hidden rounded bg-white/5">
                  <Image
                    src={thumbnail}
                    unoptimized
                    alt={p.title}
                    fill
                    sizes="112px"
                    className="object-contain"
                  />
                </div>
                <div>
                  <h2 className="font-bold">{p.title}</h2>
                  <p className="mt-2 text-sm text-[#f6f5f7]/65">
                    {formatPrice(p.price)}
                  </p>
                  <span className="mt-3 inline-flex items-center gap-2 text-sm text-[#8ae1e7]">
                    View design <ArrowRight size={15} />
                  </span>
                </div>
              </Link>
              );
            })}
          </div>
        </section>
      )}
    </div>
    </div>
  );
}
