import type { Metadata } from 'next'

import { PageHero } from '@/components/PageHero'
import { PROJECTS_DATA } from '@/data/mockData'

import ProjectsClient from './ProjectsClient'

export const metadata: Metadata = {
  title: 'Residences',
  description:
    'Apartments and penthouses by ACT Development in Gulshan 2, Baridhara, Uttara and Bashundhara: sizes, prices, progress and handover dates.',
  alternates: { canonical: '/projects' },
}

const one = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v)

export default async function ProjectsPage({ searchParams }: PageProps<'/projects'>) {
  const sp = await searchParams
  const homes = PROJECTS_DATA.reduce((n, p) => n + p.totalUnits, 0)
  return (
    <>
      <PageHero
        label="Residences"
        title="Residences"
        mega
        theme="light"
        lead={`${PROJECTS_DATA.length} buildings, ${homes} homes. Filter by enclave or status, and compare sizes and prices side by side.`}
      />
      <ProjectsClient initial={{ status: one(sp.status), location: one(sp.location), q: one(sp.q) }} />
    </>
  )
}
