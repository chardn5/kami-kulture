import { getCatalogProducts } from "@/lib/catalog";
import { shoppingFeed } from "@/lib/shoppingFeed";
import { STOREFRONT_ORIGIN } from "@/lib/storefrontOrigin";

export const dynamic = "force-dynamic";

export async function GET() {
  const xml = shoppingFeed(await getCatalogProducts(), STOREFRONT_ORIGIN);
  if (!xml) return new Response("Shopping feed temporarily unavailable", { status: 503 });
  return new Response(xml, {
    headers: { "Content-Type": "application/rss+xml; charset=utf-8" },
  });
}
