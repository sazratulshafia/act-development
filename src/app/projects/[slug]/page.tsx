import type { Metadata } from 'next'
import { notFound } from 'next/navigation'

import { LOCATIONS_DATA, PROJECTS_DATA } from '@/data/mockData'
import { SITE } from '@/lib/site'

import ProjectDetailClient from './ProjectDetailClient'

export function generateStaticParams() {
  return PROJECTS_DATA.map((p) => ({ slug: p.slug }))
}

export async function generateMetadata({ params }: PageProps<'/projects/[slug]'>): Promise<Metadata> {
  const { slug } = await params
  const p = PROJECTS_DATA.find((x) => x.slug === slug)
  if (!p) return { title: 'Building not found' }
  return {
    title: `${p.title}, ${p.locationName}`,
    description: `${p.tagline}. ${p.sizeRangeSft} homes on a ${p.landAreaKatha} katha plot in ${p.locationName}, Dhaka.`,
    alternates: { canonical: `/projects/${p.slug}` },
    openGraph: {
      title: `${p.title}, ${p.locationName} | ${SITE.name}`,
      description: p.description,
      images: [{ url: p.heroImage, alt: `${p.title}, ${p.locationName}` }],
      type: 'article',
    },
  }
}

export default async function ProjectPage({ params }: PageProps<'/projects/[slug]'>) {
  const { slug } = await params
  const p = PROJECTS_DATA.find((x) => x.slug === slug)
  if (!p) notFound()
  const loc = LOCATIONS_DATA.find((l) => l.id === p.locationId)

  const schema = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Home', item: SITE.url },
          { '@type': 'ListItem', position: 2, name: 'Residences', item: `${SITE.url}/projects` },
          { '@type': 'ListItem', position: 3, name: p.title, item: `${SITE.url}/projects/${p.slug}` },
        ],
      },
      {
        '@type': 'ApartmentComplex',
        name: p.title,
        description: p.description,
        url: `${SITE.url}/projects/${p.slug}`,
        image: `${SITE.url}${p.heroImage}`,
        address: { '@type': 'PostalAddress', streetAddress: p.address, addressLocality: 'Dhaka', addressCountry: 'BD' },
        ...(loc ? { geo: { '@type': 'GeoCoordinates', latitude: loc.latitude, longitude: loc.longitude } } : {}),
        numberOfAccommodationUnits: p.totalUnits,
        amenityFeature: p.amenities.map((a) => ({ '@type': 'LocationFeatureSpecification', name: a.name, value: true })),
      },
    ],
  }

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }} />
      <ProjectDetailClient project={p} />
    </>
  )
}
