'use client'

import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { SplitText } from 'gsap/SplitText'
import { usePathname } from 'next/navigation'
import { useEffect } from 'react'

gsap.registerPlugin(ScrollTrigger, SplitText)

export const prefersReducedMotion = () =>
  typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches

/**
 * One pass per route for shared entrances; sections only declare intent:
 *   data-reveal="lines"  text rises line by line from a mask
 *   data-reveal="fade"   soft rise + fade (data-delay optional)
 *   data-reveal="clip"   media opens from the bottom edge, like a slab being poured
 *   data-reveal="datum"  section level marker: rule draws left to right
 *   data-parallax="0.1"  inner media drifts against the scroll
 *   data-count="4500"    number counts up once (keeps its own formatting)
 */
export function Reveals() {
  const pathname = usePathname()

  useEffect(() => {
    if (prefersReducedMotion()) return
    let ctx: gsap.Context | undefined
    let cancelled = false

    const run = () => {
      if (cancelled) return
      ctx = gsap.context(() => {
        gsap.utils.toArray<HTMLElement>('[data-reveal="lines"]').forEach((el) => {
          SplitText.create(el, {
            type: 'lines',
            mask: 'lines',
            linesClass: 'line',
            autoSplit: true,
            onSplit: (self) =>
              gsap.from(self.lines, {
                yPercent: 112,
                duration: 1.3,
                ease: 'expo.out',
                stagger: 0.08,
                delay: Number(el.dataset.delay ?? 0),
                scrollTrigger: { trigger: el, start: 'top 90%', once: true },
              }),
          })
        })

        gsap.utils.toArray<HTMLElement>('[data-reveal="fade"]').forEach((el) => {
          gsap.from(el, {
            y: 26,
            opacity: 0,
            duration: 1.2,
            ease: 'expo.out',
            delay: Number(el.dataset.delay ?? 0),
            scrollTrigger: { trigger: el, start: 'top 92%', once: true },
          })
        })

        gsap.utils.toArray<HTMLElement>('[data-reveal="clip"]').forEach((el) => {
          gsap.fromTo(
            el,
            { clipPath: 'inset(100% 0% 0% 0%)' },
            {
              clipPath: 'inset(0% 0% 0% 0%)',
              duration: 1.6,
              ease: 'expo.inOut',
              scrollTrigger: { trigger: el, start: 'top 88%', once: true },
            },
          )
        })

        gsap.utils.toArray<HTMLElement>('[data-reveal="datum"]').forEach((el) => {
          const tl = gsap.timeline({ scrollTrigger: { trigger: el, start: 'top 92%', once: true } })
          tl.from(el.querySelector('.datum__rule'), { scaleX: 0, duration: 1.5, ease: 'expo.inOut' }, 0).from(
            el.querySelectorAll('.datum__mark, .datum__level, .datum__label'),
            { opacity: 0, y: 8, duration: 0.9, ease: 'expo.out', stagger: 0.08 },
            0.2,
          )
        })

        gsap.utils.toArray<HTMLElement>('[data-parallax]').forEach((el) => {
          const amount = Number(el.dataset.parallax) || 0.1
          gsap.fromTo(
            el,
            { yPercent: -amount * 100 },
            {
              yPercent: amount * 100,
              ease: 'none',
              scrollTrigger: { trigger: el.parentElement, start: 'top bottom', end: 'bottom top', scrub: true },
            },
          )
        })

        gsap.utils.toArray<HTMLElement>('[data-count]').forEach((el) => {
          const target = Number(el.dataset.count)
          const decimals = Number(el.dataset.decimals ?? 0)
          const fmt = (v: number) =>
            v.toLocaleString('en-US', { minimumFractionDigits: decimals, maximumFractionDigits: decimals })
          const v = { n: 0 }
          el.textContent = fmt(0)
          gsap.to(v, {
            n: target,
            duration: 2.2,
            ease: 'expo.out',
            onUpdate: () => {
              el.textContent = fmt(v.n)
            },
            scrollTrigger: { trigger: el, start: 'top 90%', once: true },
          })
        })
      })
      ScrollTrigger.refresh()
    }

    // Wait for fonts (line breaks) and the new route's DOM.
    const raf = requestAnimationFrame(() => document.fonts.ready.then(run))
    return () => {
      cancelled = true
      cancelAnimationFrame(raf)
      ctx?.revert()
    }
  }, [pathname])

  return null
}
