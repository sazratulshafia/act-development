'use client'

import { Menu, X } from 'lucide-react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useEffect, useRef, useState } from 'react'

import { NAV, SITE } from '@/lib/site'

import { Logo } from './Logo'
import { useLenis } from './SmoothScroll'
import { Button } from './ui'
import { useVisit } from './Visit'

/**
 * Transparent bar whose ink follows the section underneath it (data-theme on
 * sections); hides while reading down, returns on the way up.
 */
export function Nav() {
  const ref = useRef<HTMLElement>(null)
  const [open, setOpen] = useState(false)
  const pathname = usePathname()
  const lenis = useLenis()
  const visit = useVisit()

  useEffect(() => {
    const el = ref.current
    if (!el) return
    let last = window.scrollY
    let raf = 0
    const update = () => {
      raf = 0
      const y = window.scrollY
      // Which section sits under the bar?
      const under = document
        .elementsFromPoint(window.innerWidth / 2, 36)
        .find((n) => !el.contains(n))
        ?.closest<HTMLElement>('[data-theme]')
      el.dataset.tone = under?.dataset.theme === 'light' ? 'light' : 'dark'
      const down = y > last + 3
      const up = y < last - 3
      if (down && y > 140) el.classList.add('is-hidden')
      if (up || y < 140) el.classList.remove('is-hidden')
      last = y
    }
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update)
    }
    update()
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll)
    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onScroll)
    }
  }, [pathname])

  // Close the sheet on navigation (state reset during render, not in an effect).
  const [path, setPath] = useState(pathname)
  if (path !== pathname) {
    setPath(pathname)
    setOpen(false)
  }

  useEffect(() => {
    if (open) lenis?.stop()
    else lenis?.start()
    const esc = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false)
    window.addEventListener('keydown', esc)
    return () => window.removeEventListener('keydown', esc)
  }, [open, lenis])

  const isCurrent = (href: string) => pathname === href || pathname.startsWith(href + '/')

  return (
    <>
      <header ref={ref} className="nav" data-tone="dark">
        <Link href="/" className="nav__logo" aria-label="ACT Development, home">
          <Logo />
        </Link>
        <nav aria-label="Main">
          <ul className="nav__links">
            {NAV.map((l) => (
              <li key={l.href}>
                <Link className="nav__link" href={l.href} aria-current={isCurrent(l.href) ? 'page' : undefined}>
                  {l.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        <div className="nav__right">
          <Button size="sm" onClick={() => visit.open()}>
            Book a visit
          </Button>
          <button
            type="button"
            className="nav__menu"
            aria-expanded={open}
            aria-controls="sheet"
            aria-label={open ? 'Close menu' : 'Open menu'}
            onClick={() => setOpen((v) => !v)}
          >
            {open ? <X strokeWidth={1.25} /> : <Menu strokeWidth={1.25} />}
          </button>
        </div>
      </header>

      <div id="sheet" className={`sheet${open ? ' is-open' : ''}`} aria-hidden={!open} data-theme="dark">
        <ul className="sheet__list">
          {[{ href: '/', label: 'Home' }, ...NAV, { href: '/contact', label: 'Contact' }].map((l, i) => (
            <li key={l.href}>
              <Link
                href={l.href}
                className="sheet__item"
                tabIndex={open ? 0 : -1}
                aria-current={(l.href === '/' ? pathname === '/' : isCurrent(l.href)) ? 'page' : undefined}
              >
                <span className="sheet__btn tech">{i === 0 ? 'G' : String(i).padStart(2, '0')}</span>
                <span className="d-3">{l.label}</span>
              </Link>
            </li>
          ))}
        </ul>
        <div className="sheet__foot tech">
          <a href={SITE.phone.href} tabIndex={open ? 0 : -1}>
            {SITE.phone.display}
          </a>
          <span>{SITE.hours}</span>
        </div>
      </div>
    </>
  )
}
