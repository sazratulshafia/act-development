'use client'

import { useState } from 'react'

import { Field, FormDone, FormFoot, useInquiry } from '@/components/Field'
import { PlotEstimator, ROADS } from '@/components/PlotEstimator'
import { Datum } from '@/components/ui'
import { lines, validPhone } from '@/lib/inquiry'
import { SITE } from '@/lib/site'

const REASONS = [
  {
    title: 'A written split',
    body: 'Every square foot is counted in the agreement, parking included. The usual split is half the building for your family.',
  },
  {
    title: 'A date, with a penalty',
    body: 'Your handover date is in the contract, with a daily penalty we pay if we are late.',
  },
  {
    title: 'Our own engineers',
    body: 'No structural work is subcontracted. Concrete is crush-tested batch by batch and the test reports are yours to keep.',
  },
  {
    title: 'Approvals handled',
    body: 'Soil tests, RAJUK approval, fire and civil-aviation clearances: we prepare and follow every file.',
  },
]

const STEPS = [
  ['Tell us about the plot', 'Location, size, road width and who holds the title. A phone call is enough to start.'],
  ['Site visit and title check', 'Our engineer visits the land and our lawyers review the documents with you.'],
  ['Feasibility study', 'A written report: what can be built, how it splits, and the timeline.'],
  ['Agreement', 'A joint-venture agreement with the split, the handover date and the penalty clause.'],
  ['Approvals', 'We file for RAJUK approval and the other clearances, and keep you updated on each.'],
  ['Construction', 'Monthly progress reports and test results. Visit the site whenever you like.'],
  ['Handover', 'Your family receives its floors, with ten years of structural cover.'],
]

const AREAS = ['Gulshan', 'Banani', 'Baridhara', 'Uttara', 'Bashundhara R/A', 'Dhanmondi', 'Somewhere else in Dhaka']

/** `katha` and `road` arrive from the home-page estimator via the URL (read on the server). */
export default function LandownersClient({ katha, road }: { katha?: string; road?: string }) {
  const initK = Number(katha)
  const initR = Number(road)
  const [plot, setPlot] = useState({
    katha: initK >= 3 && initK <= 20 ? initK : 7.5,
    road: ROADS.some((r) => r.ft === initR) ? initR : 30,
  })

  const form = useInquiry((f) => {
    const v = (k: string) => String(f.get(k) ?? '').trim()
    const errors: Record<string, string> = {}
    if (v('fullName').length < 2) errors.fullName = 'Enter your name'
    if (!validPhone(v('phone'))) errors.phone = 'Enter a phone number we can call'
    if (!(Number(v('katha')) > 0)) errors.katha = 'Enter the land size in katha'
    return {
      errors,
      payload: {
        inquiryType: 'landowner_proposal',
        fullName: v('fullName'),
        phone: v('phone'),
        email: v('email'),
        landLocation: v('area'),
        landSizeKatha: v('katha'),
        roadWidthFeet: v('road'),
        message: lines({ 'Plot shape': v('shape'), Ownership: v('owners'), Notes: v('notes') }),
      },
    }
  })

  return (
    <>
      <section className="sec sec--plaster" data-theme="light" data-level="01" data-level-name="Why ACT">
        <div className="wrap">
          <Datum level="01" label="Why ACT" />
          <div className="shead">
            <h2 className="d-1 shead__title" data-reveal="lines">
              What you can hold us to
            </h2>
            <p className="t-body shead__aside mute" data-reveal="fade">
              Land is usually a family&rsquo;s largest asset. These are the terms we put in writing.
            </p>
          </div>
          <div className="cols" style={{ ['--n' as string]: 4 }}>
            {REASONS.map((r, i) => (
              <div key={r.title} className="cell" data-reveal="fade" data-delay={i * 0.06}>
                <h3 className="d-3">{r.title}</h3>
                <p>{r.body}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="sec sec--concrete" data-theme="light" data-level="02" data-level-name="Estimate">
        <div className="wrap">
          <Datum level="02" label="Estimate" />
          <div className="shead">
            <h2 className="d-1 shead__title" data-reveal="lines">
              Sketch your plot
            </h2>
            <p className="t-body shead__aside mute" data-reveal="fade">
              Land size and the road in front decide most of what can be built. Your numbers carry into the form below.
            </p>
          </div>
          <PlotEstimator initial={plot} onChange={setPlot} idPrefix="lo" />
        </div>
      </section>

      <section className="sec sec--stone" data-theme="dark" data-level="03" data-level-name="Process">
        <div className="wrap">
          <Datum level="03" label="Process" />
          <div className="grid split">
            <div className="split__l split__l--sticky">
              <h2 className="d-1" data-reveal="lines">
                From plot to keys
              </h2>
              <p className="t-body mute" data-reveal="fade">
                Seven steps, the same for every family. You see every document before you sign it.
              </p>
            </div>
            <ol className="split__r steps">
              {STEPS.map(([t, d]) => (
                <li key={t} className="step">
                  <h3>{t}</h3>
                  <p>{d}</p>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </section>

      <section id="proposal" className="sec sec--plaster" data-theme="light" data-level="04" data-level-name="Your plot">
        <div className="wrap">
          <Datum level="04" label="Your plot" />
          <div className="grid visit">
            <div className="visit__copy">
              <h2 className="d-1" data-reveal="lines">
                Tell us about your land
              </h2>
              <p className="t-body mute" data-reveal="fade">
                In confidence. A director will call you within one working day to arrange a site visit.
              </p>
              <div className="visit__direct">
                <span className="tech mute">Or call us</span>
                <a className="visit__phone" href={SITE.phone.href}>
                  {SITE.phone.display}
                </a>
              </div>
            </div>
            <div className="visit__form">
              {form.status.s === 'done' ? (
                <FormDone
                  title="Thank you. We'll be in touch."
                  body="A director will call you within one working day."
                  reference={form.status.ref}
                  onAgain={form.reset}
                  againLabel="Submit another plot"
                />
              ) : (
                <form className="form" noValidate onSubmit={form.onSubmit}>
                  <Field id="lo-name" label="Name" error={form.errors.fullName}>
                    <input id="lo-name" name="fullName" className="field__input" autoComplete="name" placeholder="Your name" aria-invalid={!!form.errors.fullName} />
                  </Field>
                  <Field id="lo-phone" label="Phone or WhatsApp" error={form.errors.phone}>
                    <input id="lo-phone" name="phone" type="tel" inputMode="tel" className="field__input" autoComplete="tel" placeholder="01XXX-XXXXXX" aria-invalid={!!form.errors.phone} />
                  </Field>
                  <Field id="lo-email" label="Email, optional">
                    <input id="lo-email" name="email" type="email" className="field__input" autoComplete="email" placeholder="you@example.com" />
                  </Field>
                  <Field id="lo-area" label="Where is the land">
                    <select id="lo-area" name="area" className="field__input" defaultValue="Gulshan">
                      {AREAS.map((a) => (
                        <option key={a}>{a}</option>
                      ))}
                    </select>
                  </Field>
                  <Field id="lo-katha" label="Land size, katha" error={form.errors.katha}>
                    <input
                      id="lo-katha"
                      name="katha"
                      type="number"
                      step="0.1"
                      min="1"
                      inputMode="decimal"
                      className="field__input"
                      value={plot.katha}
                      onChange={(e) => setPlot((s) => ({ ...s, katha: Number(e.target.value) }))}
                      aria-invalid={!!form.errors.katha}
                    />
                  </Field>
                  <Field id="lo-road" label="Road in front">
                    <select
                      id="lo-road"
                      name="road"
                      className="field__input"
                      value={String(plot.road)}
                      onChange={(e) => setPlot((s) => ({ ...s, road: Number(e.target.value) }))}
                    >
                      {ROADS.map((r) => (
                        <option key={r.ft} value={r.ft}>
                          {r.label}
                        </option>
                      ))}
                    </select>
                  </Field>
                  <Field id="lo-shape" label="Plot">
                    <select id="lo-shape" name="shape" className="field__input" defaultValue="One side open">
                      <option>One side open</option>
                      <option>Corner, two sides open</option>
                      <option>Three sides open</option>
                    </select>
                  </Field>
                  <Field id="lo-owners" label="Ownership">
                    <select id="lo-owners" name="owners" className="field__input" defaultValue="Single owner">
                      <option>Single owner</option>
                      <option>Several heirs</option>
                      <option>Company or trust</option>
                    </select>
                  </Field>
                  <Field id="lo-notes" label="Anything we should know, optional" full>
                    <textarea id="lo-notes" name="notes" className="field__input" rows={3} placeholder="Existing building, timeline, questions" />
                  </Field>
                  <FormFoot status={form.status} label="Request a feasibility study" />
                </form>
              )}
            </div>
          </div>
        </div>
      </section>
    </>
  )
}
