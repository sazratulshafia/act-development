import Link from 'next/link'

import type { Project } from '@/data/mockData'
import { levelsAboveGround, STATUS_LABEL } from '@/lib/format'

/** A building drawn as its storeys, filled up to today's progress; the storey on the go blinks red. */
export function ProgressTower({ project: p, href = `/projects/${p.slug}` }: { project: Project; href?: string }) {
  const levels = levelsAboveGround(p.buildingStoried)
  const done = Math.floor((levels * p.currentConstructionProgress) / 100)
  const latest = p.constructionUpdates[0]

  return (
    <Link href={href} className="tower" aria-label={`${p.title}: ${p.currentConstructionProgress}% built. ${latest?.milestoneTitle ?? ''}`}>
      <div className="tower__top">
        <span className="tower__pct">{p.currentConstructionProgress}%</span>
        <span className={`tech status${p.status === 'ready' ? ' status--ready' : ''}`}>{STATUS_LABEL[p.status]}</span>
      </div>
      <div className="tower__stack" aria-hidden>
        {Array.from({ length: levels }, (_, i) => (
          <span key={i} className={`tower__floor${i < done ? ' is-done' : ''}${i === done && done < levels ? ' is-now' : ''}`} />
        ))}
      </div>
      <div>
        <p className="tower__name">{p.title}</p>
        <p className="tech mute" style={{ marginTop: 6 }}>
          {p.locationName} · {levels} levels
        </p>
      </div>
      {latest ? (
        <p className="tower__note">
          {latest.updateDate}: {latest.milestoneTitle}
        </p>
      ) : null}
    </Link>
  )
}
