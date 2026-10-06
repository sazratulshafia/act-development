'use client'

import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import Lenis from 'lenis'
import { usePathname } from 'next/navigation'
import { createContext, useContext, useEffect, useRef, useState, type ReactNode } from 'react'

/**
 * Lenis driven by GSAP's ticker: one RAF loop for scroll and ScrollTrigger.
 * Off for reduced motion and touch-only devices (native momentum is better).
 * Elements with `data-lenis-prevent` keep native scroll (modals, galleries).
 */

gsap.registerPlugin(ScrollTrigger)

const LenisContext = createContext<Lenis | null>(null)
export const useLenis = () => useContext(LenisContext)

export function SmoothScroll({ children }: { children: ReactNode }) {
  const [lenis, setLenis] = useState<Lenis | null>(null)
  const pathname = usePathname()
  const first = useRef(true)

  useEffect(() => {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const touchOnly = window.matchMedia('(hover: none) and (pointer: coarse)').matches
    if (reduced || touchOnly) return

    const instance = new Lenis({
      lerp: 0.085,
      wheelMultiplier: 1.1,
      smoothWheel: true,
      autoRaf: false,
      anchors: { offset: -24 },
      prevent: (node) => node.hasAttribute?.('data-lenis-prevent'),
    })
    instance.on('scroll', ScrollTrigger.update)
    const tick = (time: number) => instance.raf(time * 1000)
    gsap.ticker.add(tick)
    gsap.ticker.lagSmoothing(0)
    const publish = requestAnimationFrame(() => setLenis(instance))

    return () => {
      cancelAnimationFrame(publish)
      gsap.ticker.remove(tick)
      instance.destroy()
      setLenis(null)
    }
  }, [])

  // New route: start at the top (the lift doors hide the jump).
  useEffect(() => {
    if (first.current) {
      first.current = false
      return
    }
    if (window.location.hash) return
    if (lenis) lenis.scrollTo(0, { immediate: true, force: true })
    else window.scrollTo(0, 0)
    requestAnimationFrame(() => ScrollTrigger.refresh())
  }, [pathname, lenis])

  return <LenisContext.Provider value={lenis}>{children}</LenisContext.Provider>
}
