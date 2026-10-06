'use client'

import { gsap } from 'gsap'
import { Fragment, useEffect, useRef } from 'react'

import { prefersReducedMotion } from '@/components/motion'
import { Button, Datum } from '@/components/ui'
import { LOCATIONS_DATA, PROJECTS_DATA } from '@/data/mockData'

type Seg = string | { text: string; note: string }

const homes = PROJECTS_DATA.reduce((n, p) => n + p.totalUnits, 0)
const areas = Array.from(
  new Set(PROJECTS_DATA.map((p) => LOCATIONS_DATA.find((l) => l.id === p.locationId)?.name.split(' ')[0] ?? '')),
).filter(Boolean)

const SEGMENTS: Seg[] = [
  'We build',
  { text: 'a few buildings at a time,', note: `${PROJECTS_DATA.length} buildings · ${homes} homes` },
  'in',
  { text: 'the neighbourhoods people stay in,', note: areas.join(' · ') },
  'with',
  { text: 'our own engineers on site', note: 'No structural work subcontracted' },
  'from the first pile to',
  { text: 'the day you get the keys.', note: '10-year structural cover after handover' },
]

const words = (s: string) => s.split(' ').filter(Boolean)

/** A statement annotated like a drawing: each claim gets a dimension string and its figure. */
export function Statement() {
  const root = useRef<HTMLElement>(null)

  useEffect(() => {
    const el = root.current
    if (!el || prefersReducedMotion()) return
    const ctx = gsap.context(() => {
      const all = gsap.utils.toArray<HTMLElement>('.statement__text .w')
      const tl = gsap.timeline({
        scrollTrigger: { trigger: '.statement__text', start: 'top 80%', end: 'bottom 50%', scrub: true },
      })
      tl.fromTo(all, { opacity: 0.14 }, { opacity: 1, stagger: 0.1, duration: 0.5, ease: 'none' }, 0)
      gsap.utils.toArray<HTMLElement>('.anno').forEach((a) => {
        const ws = Array.from(a.querySelectorAll('.w'))
        const first = all.indexOf(ws[0] as HTMLElement)
        const last = all.indexOf(ws[ws.length - 1] as HTMLElement)
        tl.fromTo(
          a.querySelector('.anno__dim'),
          { scaleX: 0 },
          { scaleX: 1, duration: (last - first) * 0.1 + 0.5, ease: 'power2.inOut' },
          first * 0.1,
        ).fromTo(a.querySelector('.anno__note'), { opacity: 0, y: -6 }, { opacity: 1, y: 0, duration: 0.4 }, last * 0.1 + 0.2)
      })
    }, el)
    return () => ctx.revert()
  }, [])

  return (
    <section
      ref={root}
      id="our-way"
      className="sec sec--plaster after-hero"
      data-theme="light"
      data-level="01"
      data-level-name="Our way"
      aria-label="How we build"
    >
      <div className="wrap">
        <Datum level="01" label="Our way" />
        <div className="statement">
          <p className="statement__text">
            {SEGMENTS.map((s, i) =>
              typeof s === 'string' ? (
                <Fragment key={i}>
                  {words(s).map((w, j) => (
                    <Fragment key={j}>
                      <span className="w">{w}</span>{' '}
                    </Fragment>
                  ))}
                </Fragment>
              ) : (
                <Fragment key={i}>
                  <span className="anno">
                    {words(s.text).map((w, j, arr) => (
                      <Fragment key={j}>
                        <span className="w">{w}</span>
                        {j < arr.length - 1 ? ' ' : null}
                      </Fragment>
                    ))}
                    <span className="anno__dim" aria-hidden />
                    <span className="anno__note tech">{s.note}</span>
                  </span>{' '}
                </Fragment>
              ),
            )}
          </p>
          <ul className="statement__notes tech" aria-hidden>
            {SEGMENTS.filter((s): s is Exclude<Seg, string> => typeof s !== 'string').map((s) => (
              <li key={s.note}>— {s.note}</li>
            ))}
          </ul>

          <div className="statement__foot">
            <p className="t-body" data-reveal="fade">
              ACT Development builds homes in Dhaka. We buy land or develop it with the families who own it, design with our
              architects and build with our own site teams, so the same people answer for the building from start to finish.
            </p>
            <Button href="/about" variant="line">
              How we work
            </Button>
          </div>
        </div>
      </div>
    </section>
  )
}
