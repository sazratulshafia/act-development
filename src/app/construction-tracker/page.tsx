import type { Metadata } from 'next'

import { PageHero } from '@/components/PageHero'

import ConstructionTrackerClient from './ConstructionTrackerClient'

export const metadata: Metadata = {
  title: 'Construction progress',
  description: 'Progress on every ACT Development building: storeys cast, latest milestones, handover dates and how we test the work.',
  alternates: { canonical: '/construction-tracker' },
}

export default function ConstructionTrackerPage() {
  return (
    <>
      <PageHero
        label="Progress"
        title="Construction progress"
        lead="Where every building stands this month, storey by storey, with the latest milestone from site."
      />
      <ConstructionTrackerClient />
    </>
  )
}
