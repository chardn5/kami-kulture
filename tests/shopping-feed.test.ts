import { strict as assert } from "node:assert";
import { test } from "node:test";
import type { CatalogProduct } from "../src/lib/catalog";
import { getInitialVariant, getVariantImages } from "../src/lib/productVariant";
import { shoppingFeed, shoppingPilot } from "../src/lib/shoppingFeed";

const products: CatalogProduct[] = [...shoppingPilot, "sorryimlate"].map((slug) => ({
  slug, title: "Tee & Co", description: "Graphic <tee>", images: [], price: 34.99,
  variants: [
    { sku: `${slug}-white-s`, color: "White", size: "S", price: 34.99, isAvailable: true, images: ["/front.png"] },
    { sku: `${slug}-light-pink-3xl`, color: "Light Pink", size: "3XL", price: 39.99, isAvailable: true, images: ["/pink.png"] },
    { sku: `${slug}-white-m`, color: "White", size: "M", price: 34.99, isAvailable: false },
  ],
}));

test("selects available variant by SKU and falls back for invalid selections", () => {
  const product = products[2];
  assert.equal(getInitialVariant(product, "sorryimlate-light-pink-3xl")?.price, 39.99);
  assert.equal(getInitialVariant(product, "sorryimlate-white-m")?.size, "S");
  assert.equal(getInitialVariant(product, ["unknown"])?.size, "S");
  assert.equal(getVariantImages(product, "Light Pink")[0], "/images/products/sorryimlate/Front%20(1).png");
});

test("feed includes purchasable variants with matching links, prices and mockups", () => {
  const feed = shoppingFeed(products, "https://example.com")!;
  assert.equal(feed.match(/<item>/g)?.length, 4);
  assert.match(feed, /Tee &amp; Co/);
  assert.match(feed, /Graphic &lt;tee&gt;/);
  assert.match(feed, /variant=training-arc-mode-light-pink-3xl.*?pink\.png.*?39\.99 USD/);
  assert.match(feed, /<g:shipping><g:country>US<\/g:country>.*?<g:price>5\.35 USD<\/g:price>/);
  assert.doesNotMatch(feed, /white-m|sorryimlate/);
  assert.equal(shoppingFeed(products.slice(0, 1), "https://example.com")?.match(/<item>/g)?.length, 2);
  assert.equal(shoppingFeed([], "https://example.com"), null);
});

test("feed uses hosted copies of known mockups and skips blocked external images", () => {
  const source = "https://images-api.printify.com/mockup/6add9c0feee2532ed208bb08/78993/98445/training-arc-mode.jpg?camera_label=front";
  const product: CatalogProduct = {
    ...products[0],
    variants: [
      { ...products[0].variants![0], images: [source] },
      { ...products[0].variants![1], images: ["https://images-api.printify.com/mockup/unrecognized.jpg?camera_label=front"] },
    ],
  };
  const feed = shoppingFeed([product], "https://example.com")!;
  assert.equal(feed.match(/<item>/g)?.length, 1);
  assert.match(feed, /https:\/\/example\.com\/images\/shopping\/training-arc-mode\/ivory-front\.jpg/);
  assert.doesNotMatch(feed, /images-api\.printify\.com/);
});
