// /src/app/products/loading.tsx
export default function ProductsLoading() {
  return (
    <div className="kk-container py-10">
      <div className="mb-6 h-9 w-48 animate-pulse rounded-md bg-[#1a1a20]" />

      <div className="mb-6 grid grid-cols-1 gap-3 md:grid-cols-3">
        <div className="h-10 animate-pulse rounded-md bg-[#1a1a20] ring-1 ring-[#f6f5f7]/10" />
        <div className="h-10 animate-pulse rounded-md bg-[#1a1a20] ring-1 ring-[#f6f5f7]/10" />
        <div className="h-10 animate-pulse rounded-md bg-[#1a1a20] ring-1 ring-[#f6f5f7]/10" />
      </div>

      <ul className="kk-product-grid" aria-label="Loading designs">
        {Array.from({ length: 8 }).map((_, i) => (
          <li key={i} className="border-b border-white/15 pb-3">
            <div className="mb-3 aspect-square rounded-sm bg-[#24242c] animate-pulse" />
            <div className="h-4 w-3/4 rounded-sm bg-[#24242c] animate-pulse" />
            <div className="mt-2 h-3 w-1/3 rounded-sm bg-[#24242c] animate-pulse" />
          </li>
        ))}
      </ul>
    </div>
  );
}
