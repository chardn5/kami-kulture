import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { formatPrice } from "@/lib/format";
import { productThumbnail } from '@/lib/productThumbnail';

type Product = {
  slug: string;
  title: string;
  price: number;
  images: string[];
  description?: string;
  tags?: string[];
  colors?: string[];
  variants?: Array<{ isAvailable?: boolean }>;
};

export default function ProductCard({ product, heading: Heading = "h2" }: { product: Product; heading?: "h2" | "h3" }) {
  const thumbnail = productThumbnail(product.slug, product.images);
  const unavailable =
    product.variants && !product.variants.some((v) => v.isAvailable);
  return (
    <Link
      href={`/products/${product.slug}`}
      className="kk-focus kk-plate group block min-w-0"
    >
      <div className="kk-plate-image relative aspect-square overflow-hidden bg-white">
        <Image
          src={thumbnail}
          unoptimized
          alt=""
          fill
          sizes="(min-width:1100px) 25vw, (min-width:768px) 33vw, 50vw"
          className="object-contain transition duration-300 group-hover:scale-[1.025]"
        />
        {unavailable && (
          <span className="absolute inset-x-2 top-2 w-fit max-w-[calc(100%-1rem)] rounded bg-black/80 px-2 py-1 text-xs font-semibold text-white">
            Currently unavailable
          </span>
        )}
        <span className="kk-plate-arrow absolute bottom-2 right-2 flex h-8 w-8 items-center justify-center transition">
          <ArrowUpRight size={17} aria-hidden="true" />
        </span>
      </div>
      <div className="kk-plate-caption pb-3 pt-3">
        <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
          <Heading className="break-words text-sm font-bold leading-5 group-hover:underline sm:text-base">{product.title}</Heading>
          <p className="shrink-0 text-sm font-semibold">
            {formatPrice(product.price)}
          </p>
        </div>
        <p className="kk-plate-meta mt-1 text-xs leading-5">
          {product.colors?.length ? `${product.colors.length} ${product.colors.length === 1 ? "color" : "colors"} · ` : ""}
          Unisex fit
        </p>
      </div>
    </Link>
  );
}
