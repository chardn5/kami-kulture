import type { MetadataRoute } from 'next';

import { STOREFRONT_ORIGIN as SITE_URL } from '@/lib/storefrontOrigin';

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: ['*', 'Googlebot', 'Googlebot-Image', 'Storebot-Google'],
        allow: '/',
        disallow: ['/admin/', '/api/'],
      },
    ],
    sitemap: `${SITE_URL}/sitemap.xml`,
  };
}
