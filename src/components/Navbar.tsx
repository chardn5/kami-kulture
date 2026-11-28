"use client";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useMemo, useState } from "react";
import { useCart, useHydrateCart } from "@/lib/cartStore";
import CartDrawer from "@/components/CartDrawer";
import { Menu, ShoppingBag, X } from "lucide-react";

const links = [
  { href: "/products", label: "Shop" },
  { href: "/size-guide", label: "Size Guide" },
  { href: "/shipping-returns", label: "Shipping" },
  { href: "/track-order", label: "Track Order" },
];

export default function Navbar() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false); // mobile menu
  const [cartOpen, setCartOpen] = useState(false); // cart drawer

  useHydrateCart();
  const items = useCart((s) => s.items);
  const hasHydrated = useCart((s) => s.hasHydrated);
  const count = useMemo(() => {
    if (!hasHydrated) return 0;
    return items.reduce((n, i) => n + i.qty, 0);
  }, [hasHydrated, items]);

  if (pathname?.startsWith('/admin')) return null;

  return (
    <>
      <header className="sticky top-0 z-40 border-b border-[#f6f5f7]/10 bg-[#101014]">
        <div className="kk-container flex h-16 items-center justify-between gap-2">
          {/* Brand */}
          <Link
            href="/"
            className="kk-focus flex items-center gap-3 rounded-md"
          >
            <Image
              src="/logo.png"
              alt=""
              width={38}
              height={38}
              className="rounded-md"
              priority
            />
            <span className="flex flex-col leading-none">
              <span className="text-sm font-black uppercase text-[#f6f5f7]">
                Kami Kulture
              </span>
            </span>
          </Link>

          {/* Desktop nav */}
          <nav aria-label="Main navigation" className="hidden items-center gap-1 text-sm md:flex">
            {links.map((l) => {
              const active =
                l.href !== "/"
                  ? pathname?.startsWith(l.href)
                  : pathname === "/";
              return (
                <Link
                  key={l.href}
                  href={l.href}
                  aria-current={active ? "page" : undefined}
                  className={`kk-focus rounded-md px-3 py-2 transition ${
                    active
                      ? "bg-[#f6f5f7] text-black"
                      : "text-[#f6f5f7]/78 hover:bg-[#f6f5f7]/8 hover:text-[#f6f5f7]"
                  }`}
                >
                  {l.label}
                </Link>
              );
            })}
          </nav>

          {/* Right controls */}
          <div className="flex items-center gap-2">
            {/* Cart button (desktop & mobile) */}
            <button
              onClick={() => setCartOpen(true)}
              className="kk-focus relative inline-flex h-10 items-center gap-2 rounded-md border border-[#f6f5f7]/18 bg-[#f6f5f7]/6 px-3 text-sm font-semibold text-[#f6f5f7] transition hover:bg-[#f6f5f7]/12"
              aria-label="Open cart"
            >
              {/* bag icon */}
              <ShoppingBag size={18} aria-hidden="true" />
              <span className="hidden sm:inline">Cart</span>
              {count > 0 && (
                <span className="ml-1 inline-flex min-w-5 items-center justify-center rounded-full bg-[#ff775f] px-1.5 text-[10px] font-black leading-5 text-black">
                  {count}
                </span>
              )}
            </button>

            {/* Mobile toggle */}
            <button
              className="kk-focus inline-flex h-10 items-center gap-2 rounded-md border border-[#f6f5f7]/18 px-3 text-sm font-semibold md:hidden"
              onClick={() => setOpen((v) => !v)}
              aria-expanded={open}
              aria-controls="mobile-menu"
              aria-label={open ? "Close menu" : "Open menu"}
              title={open ? "Close menu" : "Open menu"}
            >
              {open ? <X size={20} /> : <Menu size={20} />}
            </button>
          </div>
        </div>

        {/* Mobile menu */}
        {open && (
          <nav
            id="mobile-menu"
            aria-label="Main navigation"
            className="border-t border-[#f6f5f7]/10 bg-[#101014] md:hidden"
          >
            <div className="kk-container flex flex-col gap-2 py-3 text-sm">
              {links.map((l) => {
                const active =
                  l.href !== "/"
                    ? pathname?.startsWith(l.href)
                    : pathname === "/";
                return (
                  <Link
                    key={l.href}
                    href={l.href}
                    aria-current={active ? "page" : undefined}
                    onClick={() => setOpen(false)}
                    className={`kk-focus rounded-md px-3 py-2 ${
                      active ? "bg-[#f6f5f7] text-black" : "text-[#f6f5f7]/82"
                    }`}
                  >
                    {l.label}
                  </Link>
                );
              })}
            </div>
          </nav>
        )}
      </header>

      {/* Slide-over cart */}
      <CartDrawer open={cartOpen} onClose={() => setCartOpen(false)} />
    </>
  );
}
