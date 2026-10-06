'use client'

import { useState } from 'react'

import { ProgressTower } from '@/components/ProgressTower'
import { ArrowLink, Datum } from '@/components/ui'
import { PROJECTS_DATA } from '@/data/mockData'
import { STATUS_LABEL } from '@/lib/format'

const CHECKS = [
  {
    title: 'Soil first',
    body: 'Every plot gets a sub-soil investigation before the foundation is designed.',
  },
  {
    title: 'Concrete, batch by batch',
    body: 'Cylinders from each pour are crush-tested. Nothing below the specified strength stays in the frame.',
  },
  {
    title: 'Steel, tested',
    body: 'Reinforcing bars are tension-tested against their grade before they are fixed.',
  },
  {
    title: 'Reports you keep',
    body: 'Test results are shared with buyers and landowners as the building goes up.',
  },
]

export default function ConstructionTrackerClient() {
  const [slug, setSlug] = useState(PROJECTS_DATA[0].slug)
  const p = PROJECTS_DATA.find((x) => x.slug === slug) ?? PROJECTS_DATA[0]

  return (
    <>
      <section className="sec formwork" data-theme="dark" data-level="01" data-level-name="All buildings">
        <div className="wrap">
          <Datum level="01" label="All buildings" />
          <div className="towers">
            {PROJECTS_DATA.map((x) => (
              <ProgressTower key={x.slug} project={x} />
            ))}
          </div>
        </div>
      </section>

      <section className="sec sec--plaster" data-theme="light" data-level="02" data-level-name="Updates">
        <div className="wrap">
          <Datum level="02" label="Updates" />
          <div className="units__tabs" role="tablist" aria-label="Building">
            {PROJECTS_DATA.map((x) => (
              <button key={x.slug} type="button" role="tab" className="chip" aria-selected={x.slug === slug} onClick={() => setSlug(x.slug)}>
                {x.title}
              </button>
            ))}
          </div>
          <div className="grid split" role="tabpanel">
            <div className="split__l split__l--sticky">
              <h2 className="d-1">{p.title}</h2>
              <p className="fig__num">
                <span>{p.currentConstructionProgress}</span>
                <span className="fig__unit">% built</span>
              </p>
              <div className="meter">
                <span style={{ ['--v' as string]: p.currentConstructionProgress / 100 }} />
              </div>
              <p className="tech">
                <span className={`status${p.status === 'ready' ? ' status--ready' : ''}`}>{STATUS_LABEL[p.status]}</span>
              </p>
              <p className="t-body mute">
                {p.locationName}. Approval {p.rajukApprovalNo}. Handover: {p.expectedHandoverDate}.
              </p>
              <ArrowLink href={`/projects/${p.slug}`}>View the building</ArrowLink>
            </div>
            <ol className="split__r timeline">
              {p.constructionUpdates.map((u) => (
                <li key={u.id} className="tl">
                  <span className="tech mute">{u.updateDate}</span>
                  <div>
                    <h3>{u.milestoneTitle}</h3>
                    <p>{u.notes}</p>
                  </div>
                  <span className="tl__pct">{u.percentageCompleted}%</span>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </section>

      <section className="sec sec--concrete" data-theme="light" data-level="03" data-level-name="Quality">
        <div className="wrap">
          <Datum level="03" label="Quality" />
          <div className="shead">
            <h2 className="d-1 shead__title" data-reveal="lines">
              How we check the work
            </h2>
            <p className="t-body shead__aside mute" data-reveal="fade">
              Our engineers test materials before they go in, not after. Ask for the reports for any building.
            </p>
          </div>
          <div className="cols" style={{ ['--n' as string]: 4 }}>
            {CHECKS.map((c, i) => (
              <div key={c.title} className="cell" data-reveal="fade" data-delay={i * 0.06}>
                <h3 className="d-3">{c.title}</h3>
                <p>{c.body}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </>
  )
}
