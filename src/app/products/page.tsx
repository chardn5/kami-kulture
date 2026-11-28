// /src/app/products/page.tsx
import { getCatalogProducts } from '@/lib/catalog';
import ProductsClient from './ProductsClient';

export const metadata = {
  title: 'Shop',
  description: 'Browse Kami Kulture designs and merch.',
};

export const dynamic = 'force-dynamic';

export default async function ProductsPage() {
  const products = await getCatalogProducts();
  return <ProductsClient initialProducts={products} />;
}
