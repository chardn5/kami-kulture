// /src/app/products/ProductsClient.tsx
"use client";

import { useMemo, useState } from "react";
import ProductCard from "@/components/ProductCard";
import { Search } from "lucide-react";
import type { CatalogProduct } from "@/lib/catalog";

const sizeOrder = ["S", "M", "L", "XL", "2XL", "3XL", "4XL", "5XL"];

type SortKey =
  | "newest"
  | "price-asc"
  | "price-desc"
  | "alpha-asc"
  | "alpha-desc";

const sortLabels: Record<SortKey, string> = {
  newest: "Newest",
  "price-asc": "Price: low to high",
  "price-desc": "Price: high to low",
  "alpha-asc": "Name: A-Z",
  "alpha-desc": "Name: Z-A",
};

export default function ProductsClient({ initialProducts }: { initialProducts: CatalogProduct[] }) {
  const [query, setQuery] = useState("");
  const [size, setSize] = useState("");
  const [sort, setSort] = useState<SortKey>("newest");

  const availableSizes = useMemo(() => {
    const sizes = new Set(initialProducts.flatMap(p => (p.variants ?? [])
      .flatMap(v => v.isAvailable && v.size ? [v.size] : [])));
    return [...sizeOrder.filter(s => sizes.delete(s)), ...Array.from(sizes).sort()];
  }, [initialProducts]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();

    const list = initialProducts.filter((p) => {
      if (size && !p.variants?.some(v => v.size === size && v.isAvailable)) return false;
      const hay = `${p.title} ${p.description ?? ""}`.toLowerCase();
      return hay.includes(q);
    });
    return list.sort((a, b) => {
      switch (sort) {
        case "price-asc":
          return a.price - b.price;
        case "price-desc":
          return b.price - a.price;
        case "alpha-asc":
          return a.title.localeCompare(b.title);
        case "alpha-desc":
          return b.title.localeCompare(a.title);
        case "newest":
        default: {
          const da = a.createdAt ? new Date(a.createdAt).getTime() : 0;
          const db = b.createdAt ? new Date(b.createdAt).getTime() : 0;
          if (db !== da) return db - da;
          return a.title.localeCompare(b.title);
        }
      }
    });

  }, [initialProducts, query, size, sort]);

  const hasFilters =
    query.trim() !== "" || size !== "" || sort !== "newest";

  return (
    <div className="kk-paper">
    <div className="kk-container kk-catalog">
      <header className="kk-catalog-header">
        <div>
          <h1>Anime graphic tees</h1>
          <p>Original Kami Kulture designs, printed to order.</p>
        </div>
        <label className="block w-full md:w-72">
          <span className="mb-2 block text-xs font-bold uppercase">
            Search designs
          </span>
          <div className="relative">
          <Search size={16} className="pointer-events-none absolute left-3 top-3.5 text-white/60" aria-hidden="true" />
          <input type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Title or description"
            className="h-11 w-full pl-9 pr-3 text-sm"
          />
          </div>
        </label>
      </header>

      <div className="kk-catalog-tools">
        {availableSizes.length > 0 && (
          <label className="flex items-center gap-3 text-sm font-bold">
            Size
            <select value={size} onChange={e => setSize(e.target.value)} className="h-10 px-3 text-sm font-normal">
              <option value="">All sizes</option>
              {availableSizes.map(s => <option key={s} value={s}>{s}</option>)}
            </select>
          </label>
        )}

        <div className="flex flex-wrap items-center gap-3">
          <span role="status" className="kk-paper-muted mr-auto text-sm">
            {filtered.length} design{filtered.length === 1 ? "" : "s"}
          </span>
          <label
            htmlFor="sort"
            className="text-xs font-black uppercase text-[#f6f5f7]/58"
          >
            Sort
          </label>
          <select
            id="sort"
            value={sort}
            onChange={(e) => setSort(e.target.value as SortKey)}
            className="h-10 px-3 text-sm"
          >
            {Object.entries(sortLabels).map(([value, label]) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </select>
        </div>
      </div>

      {filtered.length > 0 ? (
        <div className="kk-product-grid" aria-label="Designs">
          {filtered.map((p) => (
            <ProductCard
              key={p.slug}
              product={p}
            />
          ))}
        </div>
      ) : (
        <EmptyState
          hasFilters={hasFilters}
          onClear={() => {
            setQuery("");
            setSize("");
            setSort("newest");
          }}
        />
      )}
    </div>
    </div>
  );
}

function EmptyState({
  hasFilters,
  onClear,
}: {
  hasFilters: boolean;
  onClear: () => void;
}) {
  return (
    <div className="py-12 text-center">
      <h2 className="text-lg font-black">No products found</h2>
      <p className="kk-paper-muted mt-2 text-sm">
        Try a different search or clear the active filters.
      </p>
      {hasFilters ? (
        <button
          onClick={onClear}
          className="kk-button mt-5"
        >
          Reset filters
        </button>
      ) : null}
    </div>
  );
}
