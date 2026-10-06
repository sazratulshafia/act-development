'use client'

import Image from 'next/image'
import Link from 'next/link'

import type { Project } from '@/data/mockData'
import { crore, STATUS_LABEL, usdFromCrore } from '@/lib/format'

import { ArrowLink } from './ui'
import { useVisit } from './Visit'

/** A building as a drawing sheet: image, name, and a spec table. */
export function BuildingCard({
  project: p,
  currency = 'BDT',
  sizes = '(max-width: 900px) 100vw, 56vw',
  compact = false,
}: {
  project: Project
  currency?: 'BDT' | 'USD'
  sizes?: string
  compact?: boolean
}) {
  const visit = useVisit()
  const price = currency === 'USD' ? usdFromCrore(p.startingPriceBdt) : crore(p.startingPriceBdt)
  const rows: [string, string][] = [
    ['Location', p.locationName],
    ['Plot', `${p.landAreaKatha.toFixed(2)} katha`],
    ['Storeys', p.buildingStoried.replace(/\s*Storied/i, '')],
    ['Homes', `${p.totalUnits} · ${p.unitsPerFloor} per floor`],
    ['Sizes', p.sizeRangeSft],
    ['From', price],
  ]

  return (
    <article className="bcard" data-project={p.slug}>
      <Link href={`/projects/${p.slug}`} className="bcard__frame" data-cursor="View" data-reveal="clip" aria-label={`${p.title}, ${p.locationName}`}>
        <span className="bcard__badge tech">
          <span className={`status${p.status === 'ready' ? ' status--ready' : ''}`}>
            {STATUS_LABEL[p.status]}
            {p.status === 'ongoing' ? ` · ${p.currentConstructionProgress}%` : ''}
          </span>
        </span>
        <span className="bcard__inner" data-parallax="0.07">
          <Image src={p.heroImage} alt="" fill sizes={sizes} />
        </span>
      </Link>
      <div className="bcard__head">
        <h3 className={compact ? 'd-3' : 'd-2'}>{p.title}</h3>
        <span className="tech mute">{p.locationName}</span>
      </div>
      {!compact ? <p className="t-body mute">{p.tagline}.</p> : null}
      <dl className="specs">
        {(compact ? rows.filter(([k]) => k !== 'Plot' && k !== 'Homes') : rows).map(([k, v]) => (
          <div key={k} className="specs__row">
            <dt className="tech">{k}</dt>
            <dd>{v}</dd>
          </div>
        ))}
      </dl>
      <div className="bcard__foot">
        <ArrowLink href={`/projects/${p.slug}`}>View the building</ArrowLink>
        <ArrowLink onClick={() => visit.open(p.slug)}>Book a visit</ArrowLink>
      </div>
    </article>
  )
}
