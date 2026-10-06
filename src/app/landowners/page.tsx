import type { Metadata } from 'next'

import { PageHero } from '@/components/PageHero'
import { SITE } from '@/lib/site'

import LandownersClient from './LandownersClient'

export const metadata: Metadata = {
  title: 'For landowners',
  description:
    'Develop your plot with ACT Development: a written split, a contractual handover date with a daily penalty, our own engineers and every approval handled.',
  alternates: { canonical: '/landowners' },
}

const schema = {
  '@context': 'https://schema.org',
  '@type': 'Service',
  name: 'Joint-venture development for landowners',
  provider: { '@id': `${SITE.url}/#organization` },
  areaServed: 'Dhaka',
  url: `${SITE.url}/landowners`,
}

const one = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v)

export default async function LandownersPage({ searchParams }: PageProps<'/landowners'>) {
  const sp = await searchParams
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }} />
      <PageHero
        label="For landowners"
        title="Build on your land, keep half the building"
        lead="We design it, get it approved, build it with our own engineers and hand your family its floors on a date written into the contract."
        image="/images/projects/act-uttara.jpg"
        alt="ACT's Uttara building, a render"
      />
      <LandownersClient katha={one(sp.katha)} road={one(sp.road)} />
    </>
  )
}
