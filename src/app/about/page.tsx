import type { Metadata } from 'next'

import { PageHero } from '@/components/PageHero'
import { Button, Datum } from '@/components/ui'
import { PROJECTS_DATA } from '@/data/mockData'
import { SITE } from '@/lib/site'

export const metadata: Metadata = {
  title: 'About',
  description:
    'ACT Development builds a few homes at a time in Dhaka, with its own engineers on site from the first pile to handover.',
  alternates: { canonical: '/about' },
}

const PRINCIPLES = [
  {
    title: 'Designed for the fault line',
    body: 'Every frame is designed to the seismic requirements of the Bangladesh National Building Code and checked by an independent structural engineer.',
  },
  {
    title: 'Nothing structural subcontracted',
    body: 'Our own site engineers supervise every pour, every column and every slab. The people who build it answer for it.',
  },
  {
    title: 'Dates in the contract',
    body: 'Buyer and landowner agreements carry a handover date and a penalty if we miss it.',
  },
  {
    title: 'Cheaper to live in',
    body: 'Rainwater harvesting, planted roofs that keep the top floor cool, and air-conditioning sized for the rooms it serves.',
  },
]

export default function AboutPage() {
  const homes = PROJECTS_DATA.reduce((n, p) => n + p.totalUnits, 0)
  return (
    <>
      <PageHero
        label="About"
        title={SITE.tagline}
        lead="ACT Development builds homes in Dhaka. A few buildings at a time, so the same engineers stay with each one from the first pile to the keys."
        image="/images/projects/act-heights-elevation.jpg"
        alt="Front elevation of ACT's Uttara building, a render"
      />

      <section className="sec sec--plaster" data-theme="light" data-level="01" data-level-name="Our way">
        <div className="wrap">
          <Datum level="01" label="Our way" />
          <div className="grid split">
            <div className="split__l">
              <h2 className="d-1" data-reveal="lines">
                Fewer buildings, built closer
              </h2>
            </div>
            <div className="split__r" style={{ display: 'flex', flexDirection: 'column', gap: 22 }}>
              <p className="t-lead" data-reveal="fade">
                We limit how many buildings we take on each year. It keeps our directors, engineers and site teams close to every
                foundation pour.
              </p>
              <p className="t-body mute" data-reveal="fade">
                Today that means {PROJECTS_DATA.length} buildings and {homes} homes in Gulshan, Baridhara, Uttara and Bashundhara.
                Some stand on land we bought; most on land we develop with the families who own it, who keep half of what we
                build.
              </p>
              <p className="t-body mute" data-reveal="fade">
                Our tagline, the signature foundation for the future, is a promise about the part of a building nobody sees: the
                soil test, the piles, the steel and the concrete.
              </p>
            </div>
          </div>
        </div>
      </section>

      <section className="sec formwork" data-theme="dark" data-level="02" data-level-name="Principles">
        <div className="wrap">
          <Datum level="02" label="Principles" />
          <div className="shead">
            <h2 className="d-1 shead__title" data-reveal="lines">
              Four things we will not trade
            </h2>
          </div>
          <div className="cols" style={{ ['--n' as string]: 4 }}>
            {PRINCIPLES.map((p, i) => (
              <div key={p.title} className="cell" data-reveal="fade" data-delay={i * 0.06}>
                <h3 className="d-3">{p.title}</h3>
                <p>{p.body}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="sec sec--concrete" data-theme="light" data-level="03" data-level-name="Next step">
        <div className="wrap">
          <Datum level="03" label="Next step" />
          <div className="shead" style={{ marginBottom: 0 }}>
            <h2 className="d-1 shead__title" data-reveal="lines">
              Walk a site with us
            </h2>
            <div className="shead__aside">
              <p className="t-body mute">See the concrete, the steel and the floor you are interested in, with one of our engineers.</p>
              <Button href="/contact">Arrange a visit</Button>
            </div>
          </div>
        </div>
      </section>
    </>
  )
}
