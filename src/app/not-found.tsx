import Link from 'next/link'

import { NAV } from '@/lib/site'

export default function NotFound() {
  return (
    <section className="nf" data-theme="dark">
      <div>
        <p className="tech mute">Error 404</p>
        <h1 className="d-mega" style={{ marginTop: 24 }}>
          No floor here
        </h1>
        <p className="t-lead" style={{ margin: '28px auto 0' }}>
          This page doesn&rsquo;t exist, or it moved. Pick a floor.
        </p>
        <nav className="nf__buttons" aria-label="Pages">
          {[{ href: '/', label: 'Home' }, ...NAV, { href: '/contact', label: 'Contact' }].map((l, i) => (
            <Link key={l.href} href={l.href} className="chip" style={{ height: 44 }}>
              <span className="tech" style={{ color: 'var(--signal)' }}>
                {i === 0 ? 'G' : String(i).padStart(2, '0')}
              </span>
              {l.label}
            </Link>
          ))}
        </nav>
      </div>
    </section>
  )
}
