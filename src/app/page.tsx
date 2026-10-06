import { Abroad } from '@/components/home/Abroad'
import { Enclaves } from '@/components/home/Enclaves'
import { Hero } from '@/components/home/Hero'
import { Payments } from '@/components/home/Payments'
import { Plot } from '@/components/home/Plot'
import { Residences } from '@/components/home/Residences'
import { Statement } from '@/components/home/Statement'
import { Structure } from '@/components/home/Structure'
import { VisitSection } from '@/components/home/VisitSection'
import { PROJECTS_DATA } from '@/data/mockData'

/**
 * Home, read like an elevation from the ground up: arrival, how we work, the
 * residences, your land, the structure, where, from abroad, payments, visit.
 */
export default function HomePage() {
  // The hero render is the Uttara tower (ACT's own brochure image).
  const uttara = PROJECTS_DATA.find((p) => p.slug === 'act-heights-uttara') ?? PROJECTS_DATA[0]

  return (
    <>
      <Hero project={uttara} />
      <Statement />
      <Residences />
      <Plot />
      <Structure />
      <Enclaves />
      <Abroad />
      <Payments />
      <VisitSection />
    </>
  )
}
