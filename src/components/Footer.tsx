'use client'

import { gsap } from 'gsap'
import Link from 'next/link'
import { useEffect, useRef } from 'react'

import { PROJECTS_DATA } from '@/data/mockData'
import { SITE } from '@/lib/site'

import { ActLetters, Logo } from './Logo'
import { prefersReducedMotion } from './motion'
import { Button } from './ui'
import { useVisit } from './Visit'

/** The foundation: contacts on top, the ACT letters set into the ground below. */
export function Footer() {
  const root = useRef<HTMLElement>(null)
  const visit = useVisit()

  useEffect(() => {
    const el = root.current
    if (!el || prefersReducedMotion()) return
    const ctx = gsap.context(() => {
      gsap.from('.foot__word', {
        yPercent: 70,
        duration: 1.8,
        ease: 'expo.out',
        scrollTrigger: { trigger: '.foot__mega', start: 'top 98%', once: true },
      })
    }, el)
    return () => ctx.revert()
  }, [])

  return (
    <footer ref={root} className="foot" data-theme="dark" data-level="R" data-level-name="Contacts">
      <div className="wrap grid foot__grid">
        <div className="foot__lead">
          <Logo className="foot__logo" />
          <p className="t-body mute">{SITE.tagline}. Homes in Gulshan, Baridhara, Uttara and Bashundhara.</p>
          <Button size="sm" onClick={() => visit.open()}>
            Book a visit
          </Button>
        </div>

        <div className="foot__col">
          <h3 className="tech">Residences</h3>
          {PROJECTS_DATA.map((p) => (
            <Link key={p.slug} className="ulink" href={`/projects/${p.slug}`} style={{ alignSelf: 'flex-start' }}>
              {p.title}
            </Link>
          ))}
        </div>
        <div className="foot__col">
          <h3 className="tech">Company</h3>
          <Link href="/about">About ACT</Link>
          <Link href="/construction-tracker">Construction progress</Link>
          <Link href="/landowners">For landowners</Link>
          <Link href="/nrb">Buying from abroad</Link>
          <Link href="/contact">Contact</Link>
        </div>
        <div className="foot__col foot__col--wide">
          <h3 className="tech">Visit the office</h3>
          <address>
            {SITE.address.map((l) => (
              <span key={l}>
                {l}
                <br />
              </span>
            ))}
          </address>
          <span className="mute">{SITE.hours}</span>
        </div>
        <div className="foot__col foot__col--wide">
          <h3 className="tech">Talk to us</h3>
          <a className="ulink" href={SITE.phone.href} style={{ alignSelf: 'flex-start' }}>
            {SITE.phone.display}
          </a>
          <a className="ulink" href={SITE.phone.whatsapp} target="_blank" rel="noopener noreferrer" style={{ alignSelf: 'flex-start' }}>
            WhatsApp
          </a>
          {SITE.email ? (
            <a className="ulink" href={`mailto:${SITE.email}`} style={{ alignSelf: 'flex-start', overflowWrap: 'anywhere' }}>
              {SITE.email}
            </a>
          ) : null}
        </div>

        <div className="foot__rule tech">
          <span>
            © {new Date().getFullYear()} {SITE.name}
          </span>
          <span>Building images are artists&rsquo; impressions</span>
          <span style={{ display: 'flex', gap: 18 }}>
            {SITE.social.map((s) => (
              <a key={s.label} href={s.href} target="_blank" rel="noopener noreferrer">
                {s.label}
              </a>
            ))}
          </span>
        </div>
      </div>

      <div className="foot__mega wrap" aria-hidden>
        <ActLetters className="foot__word" />
      </div>
    </footer>
  )
}
