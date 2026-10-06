'use client'

import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { SplitText } from 'gsap/SplitText'
import Image from 'next/image'
import { useEffect, useRef } from 'react'

import { prefersReducedMotion } from '@/components/motion'
import { ArrowLink, Button } from '@/components/ui'
import { useVisit } from '@/components/Visit'
import type { Project } from '@/data/mockData'
import { STATUS_LABEL } from '@/lib/format'

gsap.registerPlugin(ScrollTrigger, SplitText)

/* The frontal render of the Uttara tower (ACT's own brochure), measured in image pixels. */
const IMG = { w: 1648, h: 2060 }
const SLICE = { x1: 514, y1: 58, x2: 1152, y2: 1962 } // crown to pavement
const TOWER_CX = 833
const FOCUS_Y = 900 // where the camera rests once the frame opens
const LEVELS = [
  { id: 'GL', y: 1935 },
  { id: 'L01', y: 1622 },
  { id: 'L02', y: 1410 },
  { id: 'L03', y: 1200 },
  { id: 'L04', y: 990 },
  { id: 'L05', y: 778 },
  { id: 'L06', y: 568 },
  { id: 'Roof', y: 356 },
]
/** Pour lines: each step reveals one storey, ground first, crown last. */
const POURS = [SLICE.y2, 1622, 1410, 1200, 990, 778, 568, 356, SLICE.y1]

const lerp = (a: number, b: number, t: number) => a + (b - a) * t
const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v))
const pourAt = (c: number) => {
  const i = Math.min(Math.floor(c), POURS.length - 2)
  return lerp(POURS[i], POURS[i + 1], clamp(c - i, 0, 1))
}

/**
 * The drawing becomes the building: datum lines draw in, the tower is poured
 * storey by storey between them, then the frame opens into the full render as
 * you scroll and the next section slides over it.
 */
export function Hero({ project }: { project: Project }) {
  const root = useRef<HTMLElement>(null)
  const visit = useVisit()

  useEffect(() => {
    const el = root.current
    if (!el) return
    const stage = el.querySelector<HTMLElement>('.hero__stage')!
    const media = el.querySelector<HTMLElement>('.hero__media')!
    const zoom = el.querySelector<HTMLElement>('.hero__zoom')!
    const svg = el.querySelector<SVGSVGElement>('.hero__draw')!
    const outline = svg.querySelector('path')!
    const datums = Array.from(el.querySelectorAll<HTMLElement>('.hero__datum'))
    const lvls = datums.map((d) => d.querySelector<HTMLElement>('.hero__lvl')!)
    const reduce = prefersReducedMotion()

    const state = { cast: 0, p: 0 }
    let W = 0
    let H = 0
    let s1 = 1
    let sc0 = 1
    let tx0 = 0
    let ty0 = 0
    let tx1 = 0
    let ty1 = 0

    const measure = () => {
      W = stage.clientWidth
      H = stage.clientHeight
      const mobile = W < 760
      s1 = Math.max(W / IMG.w, H / IMG.h) // open: cover the stage
      const s0 = (H * (mobile ? 0.44 : 0.78)) / (SLICE.y2 - SLICE.y1) // closed: tower fits the height
      sc0 = s0 / s1
      tx0 = W / 2 - ((SLICE.x1 + SLICE.x2) / 2) * s0
      ty0 = H * (mobile ? 0.1 : 0.115) - SLICE.y1 * s0
      tx1 = clamp(W / 2 - TOWER_CX * s1, W - IMG.w * s1, 0)
      ty1 = clamp(H * 0.5 - FOCUS_Y * s1, H - IMG.h * s1, 0)
      media.style.width = `${IMG.w * s1}px`
      media.style.height = `${IMG.h * s1}px`
      svg.setAttribute('viewBox', `0 0 ${W} ${H}`)
    }

    const render = () => {
      const e = state.p
      const sc = lerp(sc0, 1, e)
      const tx = lerp(tx0, tx1, e)
      const ty = lerp(ty0, ty1, e)
      const S = s1 * sc // stage px per image px
      media.style.transform = `translate3d(${tx}px, ${ty}px, 0) scale(${sc})`
      const top = lerp(pourAt(state.cast), 0, e) * s1
      const right = lerp(IMG.w - SLICE.x2, 0, e) * s1
      const bottom = lerp(IMG.h - SLICE.y2, 0, e) * s1
      const left = lerp(SLICE.x1, 0, e) * s1
      media.style.clipPath = `inset(${top}px ${right}px ${bottom}px ${left}px)`
      const labelX = tx + SLICE.x2 * S + 16
      datums.forEach((d, i) => {
        d.style.transform = `translate3d(0, ${ty + LEVELS[i].y * S}px, 0)`
        lvls[i].style.left = `${labelX}px`
      })
      const x1 = tx + SLICE.x1 * S
      const x2 = tx + SLICE.x2 * S
      const y1 = ty + SLICE.y1 * S
      const y2 = ty + SLICE.y2 * S
      outline.setAttribute('d', `M${x1} ${y2}V${y1}H${x2}V${y2}Z`)
    }

    measure()
    render()
    media.style.visibility = 'visible'

    const intro = el.querySelectorAll<HTMLElement>('[data-hero-in]')
    const onRefresh = () => {
      measure()
      render()
    }
    ScrollTrigger.addEventListener('refreshInit', onRefresh)

    if (reduce) {
      state.cast = POURS.length - 1
      render()
      datums.forEach((d) => d.classList.add('is-cast'))
      gsap.set(outline, { strokeDashoffset: 0 })
      gsap.set(intro, { opacity: 1, y: 0 })
      gsap.set('.hero__title', { visibility: 'visible' })
      return () => ScrollTrigger.removeEventListener('refreshInit', onRefresh)
    }

    const ctx = gsap.context(() => {
      const rules = datums.map((d) => d.querySelector('.hero__rule'))
      const tl = gsap.timeline({ delay: 0.15 })
      tl.to(rules, { scaleX: 1, duration: 1.3, ease: 'expo.inOut', stagger: 0.07 }, 0)
        .to(lvls, { opacity: 1, duration: 0.6, ease: 'power2.out', stagger: 0.07 }, 0.45)
        .to(outline, { strokeDashoffset: 0, duration: 1.5, ease: 'expo.inOut' }, 0.35)
      // One pour per storey.
      for (let i = 0; i < POURS.length - 1; i++) {
        tl.to(
          state,
          {
            cast: i + 1,
            duration: 0.26,
            ease: 'power3.out',
            onUpdate: render,
            onComplete: () => datums[i]?.classList.add('is-cast'),
          },
          1.35 + i * 0.19,
        )
      }
      tl.fromTo(zoom, { scale: 1.12 }, { scale: 1, duration: 2.6, ease: 'expo.out' }, 1.35).to(
        intro,
        { opacity: 1, y: 0, duration: 1.2, ease: 'expo.out', stagger: 0.08 },
        1.9,
      )
      const nav = document.querySelector('.nav')
      if (nav) tl.fromTo(nav, { yPercent: -120 }, { yPercent: 0, duration: 1.2, ease: 'expo.out', clearProps: 'transform' }, 2)

      SplitText.create(el.querySelector('.hero__title'), {
        type: 'lines',
        mask: 'lines',
        autoSplit: true,
        onSplit: (self) => {
          gsap.set(self.elements, { visibility: 'visible' })
          return gsap.from(self.lines, { yPercent: 112, duration: 1.4, ease: 'expo.out', stagger: 0.09, delay: 2 })
        },
      })

      // Scroll: the frame opens to the full render.
      gsap
        .timeline({
          scrollTrigger: {
            trigger: el,
            start: 'top top',
            end: () => `+=${window.innerHeight}`,
            scrub: 0.6,
            invalidateOnRefresh: true,
          },
          defaults: { ease: 'none' },
        })
        .to(state, { p: 1, duration: 1, ease: 'power2.inOut', onUpdate: render }, 0)
        .to(['.hero__datums', svg], { opacity: 0, duration: 0.35 }, 0)
        .to('.hero__copy', { y: -70, opacity: 0, duration: 0.45 }, 0)
        .to('.hero__aside', { y: -50, opacity: 0, duration: 0.4 }, 0)
        .to('.hero__foot', { opacity: 0, duration: 0.25 }, 0)
        .to('.hero__shade', { opacity: 0.55, duration: 1 }, 0)

      // Then the next section slides over the held frame.
      gsap
        .timeline({ scrollTrigger: { trigger: el, start: 'top -100%', end: 'top -200%', scrub: true } })
        .to(zoom, { scale: 1.08, ease: 'none' }, 0)
        .to('.hero__shade', { opacity: 0.9, ease: 'none' }, 0)
    }, el)

    return () => {
      ScrollTrigger.removeEventListener('refreshInit', onRefresh)
      ctx.revert()
    }
  }, [])

  return (
    <section ref={root} className="hero" data-theme="dark" data-level="G" data-level-name="Arrival" aria-labelledby="hero-title">
      <div className="hero__stage">
        <div className="hero__datums" aria-hidden>
          {LEVELS.map((l) => (
            <div key={l.id} className="hero__datum">
              <span className="hero__rule" />
              <span className="hero__lvl tech">{l.id}</span>
            </div>
          ))}
        </div>

        <div className="hero__media">
          <div className="hero__zoom">
            <Image
              src="/images/projects/act-heights-elevation.jpg"
              alt={`${project.title}, ${project.locationName}: front elevation render`}
              fill
              loading="eager"
              fetchPriority="high"
              sizes="(max-width: 760px) 175vw, 100vw"
            />
          </div>
        </div>
        <div className="hero__shade" />
        <svg className="hero__draw" aria-hidden>
          <path className="hero__outline" pathLength={1} />
        </svg>

        <div className="hero__copy">
          <p className="tech hero__kicker" data-hero-in>
            ACT Development · Dhaka
          </p>
          <h1 id="hero-title" className="d-1 hero__title">
            The signature foundation for the future
          </h1>
          <p className="t-lead hero__lead" data-hero-in>
            Homes in Gulshan, Baridhara, Uttara and Bashundhara, built by our own engineers from the first pile to the
            handover.
          </p>
          <div className="hero__ctas" data-hero-in>
            <Button href="#residences" down>
              See the residences
            </Button>
            <ArrowLink onClick={() => visit.open(project.slug)}>Book a visit</ArrowLink>
          </div>
        </div>

        <aside className="hero__aside" aria-label="The building in view">
          <p className="tech mute" data-hero-in>
            In view
          </p>
          <p className="d-3" data-hero-in>
            {project.title}
          </p>
          <p className="tech" data-hero-in>
            {project.address.split(',').slice(0, 2).join(',')}
          </p>
          <div data-hero-in>
            <div className="meter" role="img" aria-label={`${project.currentConstructionProgress}% built`}>
              <span style={{ ['--v' as string]: project.currentConstructionProgress / 100 }} />
            </div>
            <p className="tech" style={{ marginTop: 10 }}>
              {STATUS_LABEL[project.status]} · {project.currentConstructionProgress}%
            </p>
          </div>
          <div data-hero-in>
            <ArrowLink href={`/projects/${project.slug}`}>View the building</ArrowLink>
          </div>
        </aside>

        <div className="hero__foot">
          <span className="tech" data-hero-in>
            23.8672° N · 90.3984° E
          </span>
          <span className="tech" data-hero-in>
            Render · artist&rsquo;s impression
          </span>
          <a href="#our-way" className="hero__cue tech" data-hero-in>
            Scroll <i aria-hidden />
          </a>
        </div>
      </div>
    </section>
  )
}
