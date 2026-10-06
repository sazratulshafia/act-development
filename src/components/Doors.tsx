'use client'

import { gsap } from 'gsap'
import { usePathname, useRouter } from 'next/navigation'
import { useEffect, useRef } from 'react'

import { floorName } from '@/lib/site'

import { LogoMark } from './Logo'
import { prefersReducedMotion } from './motion'

/**
 * Route changes ride the lift: doors close on an internal link click, the
 * floor sign names the destination, and they open once the page has landed.
 * Same-page links, new tabs, modified clicks and reduced motion skip it.
 */
export function Doors() {
  const router = useRouter()
  const pathname = usePathname()
  const root = useRef<HTMLDivElement>(null)
  const label = useRef<HTMLSpanElement>(null)
  const closed = useRef(false)
  const openRef = useRef<() => void>(() => {})

  useEffect(() => {
    const el = root.current
    if (!el) return
    const leaves = el.querySelectorAll<HTMLElement>('.doors__leaf')
    const sign = el.querySelector<HTMLElement>('.doors__sign')
    gsap.set(leaves[0], { xPercent: -101 })
    gsap.set(leaves[1], { xPercent: 101 })
    let fallback: ReturnType<typeof setTimeout> | undefined

    const open = () => {
      clearTimeout(fallback)
      if (!closed.current) return
      gsap
        .timeline({
          onComplete: () => {
            closed.current = false
            el.classList.remove('is-active')
          },
        })
        .to(sign, { opacity: 0, duration: 0.25 })
        .to(leaves[0], { xPercent: -101, duration: 0.95, ease: 'expo.inOut' }, 0.12)
        .to(leaves[1], { xPercent: 101, duration: 0.95, ease: 'expo.inOut' }, 0.12)
    }
    openRef.current = open

    const onClick = (e: MouseEvent) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return
      const a = (e.target as Element | null)?.closest?.('a[href]') as HTMLAnchorElement | null
      if (!a || a.target === '_blank' || a.hasAttribute('download') || 'noDoors' in a.dataset) return
      const url = new URL(a.href, window.location.href)
      if (url.origin !== window.location.origin || url.pathname === window.location.pathname) return
      if (prefersReducedMotion() || closed.current) return

      e.preventDefault()
      e.stopPropagation()
      closed.current = true
      if (label.current) label.current.textContent = floorName(url.pathname)
      el.classList.add('is-active')
      gsap
        .timeline({ onComplete: () => router.push(url.pathname + url.search + url.hash) })
        .to(leaves, { xPercent: 0, duration: 0.6, ease: 'expo.inOut' })
        .to(sign, { opacity: 1, duration: 0.3 }, 0.38)
      fallback = setTimeout(open, 6000)
    }

    window.addEventListener('click', onClick, true)
    return () => {
      clearTimeout(fallback)
      window.removeEventListener('click', onClick, true)
    }
  }, [router])

  // The new page is in: let a frame paint behind the doors, then open them.
  useEffect(() => {
    if (!closed.current) return
    const raf = requestAnimationFrame(() => requestAnimationFrame(() => openRef.current()))
    return () => cancelAnimationFrame(raf)
  }, [pathname])

  return (
    <div ref={root} className="doors" aria-hidden>
      <div className="doors__leaf doors__leaf--l" />
      <div className="doors__leaf doors__leaf--r" />
      <div className="doors__sign">
        <LogoMark className="doors__mark" />
        <span className="tech">
          ▲ <span ref={label}>ACT</span>
        </span>
      </div>
    </div>
  )
}
