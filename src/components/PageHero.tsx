import Image from 'next/image'
import type { ReactNode } from 'react'

import { Datum } from './ui'

/** Inner-page opener: level marker, a big title, a short lead, optional full-bleed image. */
export function PageHero({
  label,
  title,
  lead,
  children,
  image,
  alt = '',
  mega = false,
  theme = 'dark',
}: {
  label: string
  title: ReactNode
  lead?: string
  children?: ReactNode
  image?: string
  alt?: string
  mega?: boolean
  theme?: 'dark' | 'light'
}) {
  return (
    <section className={`phero${theme === 'light' ? ' phero--light' : ''}`} data-theme={theme} data-level="G" data-level-name={label}>
      <div className="wrap">
        <Datum level="G" label={label} />
        <div className="grid phero__grid">
          <h1 className={`${mega ? 'd-mega' : 'd-1'} phero__title`} data-reveal="lines">
            {title}
          </h1>
          {lead || children ? (
            <div className="phero__aside">
              {lead ? (
                <p className="t-lead" data-reveal="fade">
                  {lead}
                </p>
              ) : null}
              {children}
            </div>
          ) : null}
        </div>
      </div>
      {image ? (
        <div className="phero__media" data-reveal="clip">
          <div className="parallax" data-parallax="0.1">
            <Image src={image} alt={alt} fill sizes="100vw" loading="eager" />
          </div>
        </div>
      ) : null}
    </section>
  )
}
