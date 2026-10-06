'use client'

import { X } from 'lucide-react'
import Image from 'next/image'
import Link from 'next/link'
import { useEffect, useState } from 'react'

import { Field, FormDone, FormFoot, useInquiry } from '@/components/Field'
import { useLenis } from '@/components/SmoothScroll'
import { ArrowLink, Button, Datum } from '@/components/ui'
import { useVisit } from '@/components/Visit'
import { LOCATIONS_DATA, PROJECTS_DATA, type Project } from '@/data/mockData'
import { crore, levelsAboveGround, sft, STATUS_LABEL, usdFromCrore } from '@/lib/format'
import { lines, validPhone } from '@/lib/inquiry'

export default function ProjectDetailClient({ project: p }: { project: Project }) {
  const visit = useVisit()
  const lenis = useLenis()
  const [unit, setUnit] = useState(p.floorplans[0]?.id)
  const [lightbox, setLightbox] = useState<string | null>(null)
  const [brochure, setBrochure] = useState(false)
  const loc = LOCATIONS_DATA.find((l) => l.id === p.locationId)
  const idx = PROJECTS_DATA.findIndex((x) => x.slug === p.slug)
  const next = PROJECTS_DATA[(idx + 1) % PROJECTS_DATA.length]
  const fp = p.floorplans.find((f) => f.id === unit) ?? p.floorplans[0]

  // Overlays stop the smooth scroller and close on Escape.
  const overlay = Boolean(lightbox) || brochure
  useEffect(() => {
    if (!overlay) return
    lenis?.stop()
    const esc = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return
      setLightbox(null)
      setBrochure(false)
    }
    window.addEventListener('keydown', esc)
    return () => {
      lenis?.start()
      window.removeEventListener('keydown', esc)
    }
  }, [overlay, lenis])

  const facts: [string, string][] = [
    ['Plot', `${p.landAreaKatha.toFixed(2)} katha`],
    ['Storeys', p.buildingStoried.replace(/\s*Storied/i, '')],
    ['Homes', `${p.totalUnits} · ${p.unitsPerFloor} per floor`],
    ['Sizes', p.sizeRangeSft],
    ['Handover', p.expectedHandoverDate],
    ['From', crore(p.startingPriceBdt)],
  ]

  return (
    <>
      {/* G — the building */}
      <section className="pd-hero" data-theme="dark" data-level="G" data-level-name={p.title}>
        <div className="pd-hero__img" data-parallax="0.06">
          <Image src={p.heroImage} alt={`${p.title}, ${p.locationName}: render`} fill sizes="100vw" loading="eager" fetchPriority="high" />
        </div>
        <div className="pd-hero__veil" />
        <div className="pd-hero__copy">
          <div className="wrap">
            <div className="grid pd-hero__grid">
              <div className="pd-hero__title">
                <p className="tech" style={{ marginBottom: 18 }}>
                  <Link href="/projects" className="ulink">
                    Residences
                  </Link>{' '}
                  / {p.locationName}
                </p>
                <h1 className="d-mega" data-reveal="lines">
                  {p.title}
                </h1>
              </div>
              <div className="pd-hero__meta">
                <p className="t-lead" data-reveal="fade">
                  {p.tagline}.
                </p>
                <div style={{ width: '100%' }}>
                  <div className="meter" role="img" aria-label={`${p.currentConstructionProgress}% built`}>
                    <span style={{ ['--v' as string]: p.currentConstructionProgress / 100 }} />
                  </div>
                  <p className="tech" style={{ marginTop: 10 }}>
                    <span className={`status${p.status === 'ready' ? ' status--ready' : ''}`}>
                      {STATUS_LABEL[p.status]} · {p.currentConstructionProgress}%
                    </span>
                  </p>
                </div>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '14px 24px', alignItems: 'center' }}>
                  <Button onClick={() => visit.open(p.slug)}>Book a visit</Button>
                  <ArrowLink onClick={() => setBrochure(true)}>Get the brochure</ArrowLink>
                </div>
              </div>
            </div>
            <dl className="pd-strip">
              {facts.map(([k, v]) => (
                <div key={k}>
                  <dt className="tech" style={{ color: 'var(--muted-d)' }}>
                    {k}
                  </dt>
                  <dd>{v}</dd>
                </div>
              ))}
            </dl>
          </div>
        </div>
      </section>

      {/* 01 — overview */}
      <section className="sec sec--plaster" data-theme="light" data-level="01" data-level-name="Overview">
        <div className="wrap">
          <Datum level="01" label="Overview" />
          <div className="grid split">
            <div className="split__l">
              <h2 className="d-2" data-reveal="lines">
                {p.tagline}
              </h2>
              <p className="t-body" data-reveal="fade">
                {p.description}
              </p>
            </div>
            <div className="split__r">
              <dl className="specs">
                {[
                  ['Address', p.address],
                  ['Enclave', p.locationName],
                  ['Plot', `${p.landAreaKatha.toFixed(2)} katha (${sft(p.landAreaKatha * 720)} sft)`],
                  ['Storeys', p.buildingStoried],
                  ['Levels above ground', String(levelsAboveGround(p.buildingStoried))],
                  ['Homes', `${p.totalUnits}, ${p.unitsPerFloor} per floor`],
                  ['Bedrooms', p.bedroomRange],
                  ['Approval', p.rajukApprovalNo],
                  ['Handover', p.expectedHandoverDate],
                  ['Starting price', `${crore(p.startingPriceBdt)} · about ${usdFromCrore(p.startingPriceBdt)}`],
                ].map(([k, v]) => (
                  <div key={k} className="specs__row">
                    <dt className="tech">{k}</dt>
                    <dd>{v}</dd>
                  </div>
                ))}
              </dl>
            </div>
          </div>
        </div>
      </section>

      {/* 02 — homes */}
      {fp ? (
        <section className="sec sec--concrete" data-theme="light" data-level="02" data-level-name="Homes">
          <div className="wrap">
            <Datum level="02" label="Homes" />
            <div className="shead">
              <h2 className="d-1 shead__title" data-reveal="lines">
                The homes
              </h2>
              <p className="t-body shead__aside mute" data-reveal="fade">
                {p.floorplans.length > 1 ? `${p.floorplans.length} layouts.` : 'One layout.'} Ask for the full plans with the
                brochure.
              </p>
            </div>
            {p.floorplans.length > 1 ? (
              <div className="units__tabs" role="tablist" aria-label="Layouts">
                {p.floorplans.map((f) => (
                  <button key={f.id} type="button" role="tab" className="chip" aria-selected={f.id === fp.id} onClick={() => setUnit(f.id)}>
                    {f.unitTitle}
                  </button>
                ))}
              </div>
            ) : null}
            <div className="unit" role="tabpanel">
              <div className="unit__size">
                <p className="tech mute">{fp.unitTitle}</p>
                <p className="num">
                  {sft(fp.sizeSft)} <span className="tech mute">sft</span>
                </p>
                <p className="tech">
                  <span className={`status${fp.isAvailable ? '' : ' status--ready'}`}>
                    {fp.isAvailable ? 'Available' : 'Sold out'}
                  </span>
                </p>
              </div>
              <div>
                <div className="unit__rooms">
                  {[
                    ['Bedrooms', fp.bedrooms],
                    ['Bathrooms', fp.bathrooms],
                    ['Balconies', fp.balconies],
                  ].map(([k, v]) => (
                    <div key={k}>
                      <span className="num">{v}</span>
                      <span className="tech mute">{k}</span>
                    </div>
                  ))}
                </div>
                <div className="unit__meta">
                  <p className="t-body">{fp.facing}.</p>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '14px 24px', alignItems: 'center' }}>
                    <Button size="sm" onClick={() => setBrochure(true)}>
                      Request this plan
                    </Button>
                    <ArrowLink onClick={() => visit.open(p.slug)}>See it on site</ArrowLink>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>
      ) : null}

      {/* 03 — amenities + gallery */}
      <section className="sec sec--plaster" data-theme="light" data-level="03" data-level-name="Inside">
        <div className="wrap">
          <Datum level="03" label="Inside" />
          <div className="grid split">
            <div className="split__l">
              <h2 className="d-1" data-reveal="lines">
                What comes with it
              </h2>
            </div>
            <div className="split__r">
              <ul className="amen">
                {p.amenities.map((a, i) => (
                  <li key={a.id}>
                    <span className="tech mute">{String(i + 1).padStart(2, '0')}</span>
                    <span>{a.name}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
          <div className="gallery" style={{ marginTop: 'clamp(64px, 8vw, 120px)' }} data-lenis-prevent-wheel>
            {p.galleryImages.map((src, i) => (
              <button key={src + i} type="button" className="gallery__item" data-cursor="Open" onClick={() => setLightbox(src)} aria-label={`Open image ${i + 1}`}>
                <Image src={src} alt="" fill sizes="(max-width: 760px) 80vw, 42vw" />
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* 04 — progress */}
      <section className="sec formwork" data-theme="dark" data-level="04" data-level-name="Progress">
        <div className="wrap">
          <Datum level="04" label="Progress" />
          <div className="grid split">
            <div className="split__l split__l--sticky">
              <p className="fig__num">
                <span>{p.currentConstructionProgress}</span>
                <span className="fig__unit">% built</span>
              </p>
              <div className="meter">
                <span style={{ ['--v' as string]: p.currentConstructionProgress / 100 }} />
              </div>
              <p className="t-body mute">
                {p.status === 'ready' ? 'Complete and ready to move in.' : `Expected handover: ${p.expectedHandoverDate}.`}
              </p>
              <ArrowLink href="/construction-tracker">All construction updates</ArrowLink>
            </div>
            <div className="split__r">
              <ol className="timeline">
                {p.constructionUpdates.map((u) => (
                  <li key={u.id} className="tl">
                    <span className="tech mute">{u.updateDate}</span>
                    <div>
                      <h3>{u.milestoneTitle}</h3>
                      <p>{u.notes}</p>
                    </div>
                    <span className="tl__pct">{u.percentageCompleted}%</span>
                  </li>
                ))}
              </ol>
            </div>
          </div>
        </div>
      </section>

      {/* 05 — location */}
      <section className="sec sec--plaster" data-theme="light" data-level="05" data-level-name="Location">
        <div className="wrap">
          <Datum level="05" label="Location" />
          <div className="grid split">
            <div className="split__l">
              <h2 className="d-1" data-reveal="lines">
                {loc?.name ?? p.locationName}
              </h2>
              <p className="t-body mute" data-reveal="fade">
                {loc?.description}
              </p>
            </div>
            <div className="split__r">
              <dl className="specs">
                <div className="specs__row">
                  <dt className="tech">Address</dt>
                  <dd>{p.address}</dd>
                </div>
                {loc ? (
                  <div className="specs__row">
                    <dt className="tech">Coordinates</dt>
                    <dd>
                      {loc.latitude.toFixed(4)}° N, {loc.longitude.toFixed(4)}° E
                    </dd>
                  </div>
                ) : null}
              </dl>
              {loc ? (
                <div style={{ marginTop: 28 }}>
                  <ArrowLink href={`https://www.google.com/maps?q=${loc.latitude},${loc.longitude}`} target="_blank" rel="noopener noreferrer">
                    Open in Google Maps
                  </ArrowLink>
                </div>
              ) : null}
            </div>
          </div>
        </div>
      </section>

      {/* R — next building */}
      <Link href={`/projects/${next.slug}`} className="next" data-theme="dark" data-cursor="Next">
        <span className="next__img">
          <Image src={next.heroImage} alt="" fill sizes="100vw" />
        </span>
        <span className="wrap next__copy" style={{ display: 'block' }}>
          <span className="tech" style={{ display: 'block', marginBottom: 18 }}>
            Next building · {next.locationName}
          </span>
          <span className="d-mega" style={{ display: 'block' }}>
            {next.title}
          </span>
        </span>
      </Link>

      {lightbox ? (
        <div className="lightbox" role="dialog" aria-modal="true" aria-label="Image" onClick={() => setLightbox(null)}>
          <div className="lightbox__img">
            <Image src={lightbox} alt="" fill sizes="100vw" />
          </div>
          <button type="button" className="modal__close" style={{ color: 'var(--plaster)', borderColor: 'var(--line-d-strong)' }} aria-label="Close" onClick={() => setLightbox(null)}>
            <X strokeWidth={1.25} />
          </button>
        </div>
      ) : null}

      <div className={`modal${brochure ? ' is-open' : ''}`} aria-hidden={!brochure} onClick={(e) => e.target === e.currentTarget && setBrochure(false)} data-lenis-prevent>
        <div className="modal__panel" role="dialog" aria-modal="true" aria-labelledby="brochure-title" data-theme="light">
          <button type="button" className="modal__close" onClick={() => setBrochure(false)} aria-label="Close" tabIndex={brochure ? 0 : -1}>
            <X strokeWidth={1.25} />
          </button>
          <div className="modal__head">
            <p className="tech mute">{p.title}</p>
            <h2 id="brochure-title" className="d-2">
              Get the brochure
            </h2>
            <p className="t-body mute">Floor plans, specifications and the payment schedule. We send it on WhatsApp or email.</p>
          </div>
          {brochure ? <BrochureForm project={p} /> : null}
        </div>
      </div>
    </>
  )
}

function BrochureForm({ project }: { project: Project }) {
  const form = useInquiry((f) => {
    const v = (k: string) => String(f.get(k) ?? '').trim()
    const errors: Record<string, string> = {}
    if (v('fullName').length < 2) errors.fullName = 'Enter your name'
    if (!validPhone(v('phone'))) errors.phone = 'Enter a phone or WhatsApp number'
    return {
      errors,
      payload: {
        inquiryType: 'brochure_download',
        fullName: v('fullName'),
        phone: v('phone'),
        email: v('email'),
        projectId: project.slug,
        message: lines({ Brochure: project.title }),
      },
    }
  })

  if (form.status.s === 'done')
    return (
      <FormDone
        title="On its way."
        body="We will send the brochure within a working day."
        reference={form.status.ref}
        onAgain={form.reset}
        againLabel="Send another"
      />
    )

  return (
    <form className="form" noValidate onSubmit={form.onSubmit}>
      <Field id="br-name" label="Name" error={form.errors.fullName}>
        <input id="br-name" name="fullName" className="field__input" autoComplete="name" placeholder="Your name" aria-invalid={!!form.errors.fullName} />
      </Field>
      <Field id="br-phone" label="Phone or WhatsApp" error={form.errors.phone}>
        <input id="br-phone" name="phone" type="tel" inputMode="tel" className="field__input" autoComplete="tel" placeholder="01XXX-XXXXXX" aria-invalid={!!form.errors.phone} />
      </Field>
      <Field id="br-email" label="Email, optional" full>
        <input id="br-email" name="email" type="email" className="field__input" autoComplete="email" placeholder="you@example.com" />
      </Field>
      <FormFoot status={form.status} label="Send me the brochure" />
    </form>
  )
}
