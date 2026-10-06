'use client'

import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { useEffect, useMemo, useRef, useState } from 'react'

import { BuildingCard } from '@/components/BuildingCard'
import { prefersReducedMotion } from '@/components/motion'
import { ArrowLink, Datum } from '@/components/ui'
import { PROJECTS_DATA, type Project } from '@/data/mockData'

gsap.registerPlugin(ScrollTrigger)

const FILTERS: { value: 'all' | Project['status']; label: string }[] = [
  { value: 'all', label: 'All' },
  { value: 'ongoing', label: 'Under construction' },
  { value: 'ready', label: 'Ready' },
]

const pad = (n: number) => String(n).padStart(2, '0')

/** Sticky index on the left ("In view 02 / 04"), the buildings scroll past on the right. */
export function Residences() {
  const root = useRef<HTMLElement>(null)
  const counter = useRef<HTMLSpanElement>(null)
  const [filter, setFilter] = useState<(typeof FILTERS)[number]['value']>('all')
  const [inView, setInView] = useState(0)
  const list = useMemo(() => PROJECTS_DATA.filter((p) => filter === 'all' || p.status === filter), [filter])
  const homes = PROJECTS_DATA.reduce((n, p) => n + p.totalUnits, 0)

  useEffect(() => {
    const el = root.current
    if (!el) return
    const cards = el.querySelectorAll<HTMLElement>('.bcard')
    const triggers = Array.from(cards).map((c, i) =>
      ScrollTrigger.create({
        trigger: c,
        start: 'top 60%',
        end: 'bottom 60%',
        onToggle: (self) => self.isActive && setInView(i),
      }),
    )
    ScrollTrigger.refresh()
    return () => triggers.forEach((t) => t.kill())
  }, [list])

  useEffect(() => {
    if (!counter.current || prefersReducedMotion()) return
    gsap.fromTo(counter.current, { yPercent: 100 }, { yPercent: 0, duration: 0.7, ease: 'expo.out' })
  }, [inView])

  const choose = (v: typeof filter) => {
    setInView(0)
    setFilter(v)
  }

  return (
    <section ref={root} id="residences" className="sec sec--plaster" data-theme="light" data-level="02" data-level-name="Residences">
      <div className="wrap">
        <Datum level="02" label="Residences" />
        <div className="grid res">
          <div className="res__side">
            <h2 className="d-1" data-reveal="lines">
              The residences
            </h2>
            <p className="t-body mute" data-reveal="fade">
              {PROJECTS_DATA.length} buildings and {homes} homes across Dhaka. Each one is drawn, engineered and built by the
              same team.
            </p>
            <div className="chips" role="group" aria-label="Filter by status">
              {FILTERS.map((f) => (
                <button key={f.value} type="button" className="chip" aria-pressed={filter === f.value} onClick={() => choose(f.value)}>
                  {f.label}
                  <span className="chip__count">
                    {f.value === 'all' ? PROJECTS_DATA.length : PROJECTS_DATA.filter((p) => p.status === f.value).length}
                  </span>
                </button>
              ))}
            </div>
            <div className="res__count" aria-hidden>
              <span className="num">
                <span className="res__count-num">
                  <span ref={counter}>{pad(Math.min(inView + 1, list.length))}</span>
                </span>
              </span>
              <span className="tech mute" style={{ paddingBottom: 6 }}>
                In view / {pad(list.length)}
              </span>
            </div>
            <ArrowLink href="/projects">Compare all residences</ArrowLink>
          </div>

          <div className="res__list">
            {list.map((p) => (
              <BuildingCard key={p.slug} project={p} />
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}
