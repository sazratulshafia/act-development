import type { MetadataRoute } from 'next'

import { PROJECTS_DATA } from '@/data/mockData'
import { SITE } from '@/lib/site'

export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date()
  const pages: [string, number][] = [
    ['', 1],
    ['/projects', 0.9],
    ['/landowners', 0.8],
    ['/nrb', 0.8],
    ['/construction-tracker', 0.7],
    ['/about', 0.6],
    ['/contact', 0.6],
  ]
  return [
    ...pages.map(([path, priority]) => ({ url: `${SITE.url}${path}`, lastModified: now, priority })),
    ...PROJECTS_DATA.map((p) => ({ url: `${SITE.url}/projects/${p.slug}`, lastModified: now, priority: 0.85 })),
  ]
}
