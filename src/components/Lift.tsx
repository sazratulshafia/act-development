'use client'

import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { usePathname } from 'next/navigation'
import { useEffect, useRef, useState } from 'react'

import { prefersReducedMotion } from './motion'
import { useLenis } from './SmoothScroll'

gsap.registerPlugin(ScrollTrigger)

type Level = { code: string; name: string; el: HTMLElement }

/**
 * A lift's floor display for the page: sections marked
 * `data-level="03" data-level-name="Residences"` become floors. The arrow
 * follows the scroll direction; the panel jumps between floors.
 */
export function Lift() {
  const pathname = usePathname()
  const lenis = useLenis()
  const root = useRef<HTMLDivElement>(null)
  const num = useRef<HTMLSpanElement>(null)
  const [levels, setLevels] = useState<Level[]>([])
  const [active, setActive] = useState(0)
  const [dir, setDir] = useState<'up' | 'down'>('down')
  const [open, setOpen] = useState(false)
  const [off, setOff] = useState(true) // hidden on the first screen

  // Collect floors once the route has rendered.
  useEffect(() => {
    const raf = requestAnimationFrame(() => {
      const found = Array.from(document.querySelectorAll<HTMLElement>('[data-level]')).map((el) => ({
        code: el.dataset.level ?? '',
        name: el.dataset.levelName ?? '',
        el,
      }))
      setLevels(found)
      setActive(0)
      setOpen(false)
    })
    return () => cancelAnimationFrame(raf)
  }, [pathname])

  useEffect(() => {
    if (!levels.length) return
    const triggers = levels.map((l, i) =>
      ScrollTrigger.create({
        trigger: l.el,
        start: 'top 55%',
        end: 'bottom 55%',
        onToggle: (self) => self.isActive && setActive(i),
      }),
    )
    let last = window.scrollY
    const onScroll = () => {
      const y = window.scrollY
      if (Math.abs(y - last) > 2) setDir(y > last ? 'down' : 'up')
      setOff(y < window.innerHeight * 0.6)
      last = y
    }
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => {
      triggers.forEach((t) => t.kill())
      window.removeEventListener('scroll', onScroll)
    }
  }, [levels])

  // Roll the floor number like a mechanical indicator.
  useEffect(() => {
    if (!num.current || prefersReducedMotion()) return
    gsap.fromTo(num.current, { yPercent: dir === 'down' ? 100 : -100 }, { yPercent: 0, duration: 0.5, ease: 'expo.out' })
  }, [active, dir])

  useEffect(() => {
    if (!open) return
    const onDown = (e: PointerEvent) => !root.current?.contains(e.target as Node) && setOpen(false)
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false)
    window.addEventListener('pointerdown', onDown)
    window.addEventListener('keydown', onKey)
    return () => {
      window.removeEventListener('pointerdown', onDown)
      window.removeEventListener('keydown', onKey)
    }
  }, [open])

  const go = (l: Level) => {
    setOpen(false)
    if (lenis) lenis.scrollTo(l.el, { offset: 0, duration: 1.6 })
    else l.el.scrollIntoView({ behavior: prefersReducedMotion() ? 'auto' : 'smooth' })
  }

  if (levels.length < 3) return null
  const cur = levels[active]

  return (
    <div ref={root} className={`lift${open ? ' is-open' : ''}${off && !open ? ' is-off' : ''}`} data-dir={dir}>
      <div className="lift__panel" id="lift-panel" aria-hidden={!open}>
        <div className="lift__head tech">
          <span>Floors</span>
          <span>{levels.length}</span>
        </div>
        <div className="lift__grid">
          {levels.map((l, i) => (
            <button
              key={l.code + l.name}
              type="button"
              className="lift__btn"
              aria-current={i === active}
              tabIndex={open ? 0 : -1}
              onClick={() => go(l)}
            >
              <span className="lift__dot">{l.code}</span>
              <span>{l.name}</span>
            </button>
          ))}
        </div>
      </div>
      <button
        type="button"
        className="lift__display"
        aria-expanded={open}
        aria-controls="lift-panel"
        aria-label={`Section ${cur.code}, ${cur.name}. Open floor list`}
        onClick={() => setOpen((v) => !v)}
      >
        <span className="lift__arrow" aria-hidden />
        <span className="lift__num" aria-hidden>
          <span ref={num}>{cur.code}</span>
        </span>
        <span className="lift__reveal">
          <span className="lift__name">{cur.name}</span>
        </span>
      </button>
    </div>
  )
}
