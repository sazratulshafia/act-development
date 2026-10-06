import type { MetadataRoute } from 'next'

import { SITE } from '@/lib/site'

/** Preview deployments (NEXT_PUBLIC_NOINDEX=1) stay out of search results. */
export default function robots(): MetadataRoute.Robots {
  if (process.env.NEXT_PUBLIC_NOINDEX === '1') return { rules: { userAgent: '*', disallow: '/' } }
  return {
    rules: { userAgent: '*', allow: '/', disallow: ['/api/'] },
    sitemap: `${SITE.url}/sitemap.xml`,
  }
}
