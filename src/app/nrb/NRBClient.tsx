'use client'

import Link from 'next/link'
import { useState } from 'react'

import { Field, FormDone, FormFoot, useInquiry } from '@/components/Field'
import { Datum } from '@/components/ui'
import { WorldClock } from '@/components/WorldClock'
import { PROJECTS_DATA } from '@/data/mockData'
import { crore, STATUS_LABEL, usdFromCrore } from '@/lib/format'
import { lines, validPhone } from '@/lib/inquiry'

const ASSURANCES = [
  {
    title: 'Pay through the bank',
    body: 'Instalments go from your account abroad through formal banking channels. We give you the paperwork your bank and Bangladesh Bank need.',
  },
  {
    title: 'Sign through your embassy',
    body: 'Power of attorney is attested at your local Bangladesh embassy or high commission. We draft it and check it before you sign.',
  },
  {
    title: 'See it every month',
    body: 'A video update of your floor and unit each month, and a live walkthrough whenever you ask for one.',
  },
  {
    title: 'Letting, if you want it',
    body: 'After handover we can find tenants and look after the home while you are away.',
  },
]

const STEPS = [
  ['A video call', 'We walk you through the buildings, plans and prices at a time that suits your time zone.'],
  ['Choose a home', 'Live video from site, the floor plan and the payment schedule for the unit you like.'],
  ['Book and sign', 'Pay the booking money through your bank and sign the agreement through your representative or embassy.'],
  ['Pay in instalments', 'Linked to construction progress, through formal banking channels.'],
  ['Watch it rise', 'Monthly video updates and test reports, plus site visits whenever you are in Dhaka.'],
  ['Handover', 'Collect the keys in person or through your representative.'],
]

const COUNTRIES = ['United Kingdom', 'United States', 'Canada', 'United Arab Emirates', 'Saudi Arabia', 'Qatar', 'Australia', 'Singapore', 'Malaysia', 'Italy', 'Another country']
const ZONES = ['UK time', 'US Eastern', 'US Pacific', 'Gulf time', 'Australia Eastern', 'Singapore / Malaysia', 'Central Europe']

export default function NRBClient() {
  const [currency, setCurrency] = useState<'USD' | 'BDT'>('USD')

  const form = useInquiry((f) => {
    const v = (k: string) => String(f.get(k) ?? '').trim()
    const errors: Record<string, string> = {}
    if (v('fullName').length < 2) errors.fullName = 'Enter your name'
    if (!validPhone(v('phone'))) errors.phone = 'Enter your WhatsApp number with the country code'
    if (v('email') && !/^\S+@\S+\.\S+$/.test(v('email'))) errors.email = 'Check the email address'
    return {
      errors,
      payload: {
        inquiryType: 'nrb_consultation',
        fullName: v('fullName'),
        phone: v('phone'),
        email: v('email'),
        isNrb: true,
        countryOfResidence: v('country'),
        projectId: v('project'),
        message: lines({
          'Time zone': v('zone'),
          Building: PROJECTS_DATA.find((p) => p.slug === v('project'))?.title ?? 'Not sure yet',
          'Preferred day': v('day'),
        }),
      },
    }
  })

  return (
    <>
      <section className="sec sec--stone" data-theme="dark" data-level="01" data-level-name="Your time">
        <div className="wrap">
          <Datum level="01" label="Your time" />
          <div className="shead">
            <h2 className="d-1 shead__title" data-reveal="lines">
              Pick a time in your time zone
            </h2>
            <p className="t-body shead__aside mute" data-reveal="fade">
              Our office works Saturday to Thursday, Dhaka time. Book a call below and we will meet you at an hour that suits
              yours.
            </p>
          </div>
          <WorldClock />
        </div>
      </section>

      <section className="sec sec--plaster" data-theme="light" data-level="02" data-level-name="Assurances">
        <div className="wrap">
          <Datum level="02" label="Assurances" />
          <div className="shead">
            <h2 className="d-1 shead__title" data-reveal="lines">
              Buying without being here
            </h2>
          </div>
          <div className="cols" style={{ ['--n' as string]: 4 }}>
            {ASSURANCES.map((a, i) => (
              <div key={a.title} className="cell" data-reveal="fade" data-delay={i * 0.06}>
                <h3 className="d-3">{a.title}</h3>
                <p>{a.body}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="sec sec--concrete" data-theme="light" data-level="03" data-level-name="Process">
        <div className="wrap">
          <Datum level="03" label="Process" />
          <div className="grid split">
            <div className="split__l split__l--sticky">
              <h2 className="d-1" data-reveal="lines">
                Six steps, mostly on video
              </h2>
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

      <section className="sec sec--plaster" data-theme="light" data-level="04" data-level-name="Prices">
        <div className="wrap">
          <Datum level="04" label="Prices" />
          <div className="shead">
            <h2 className="d-1 shead__title" data-reveal="lines">
              Starting prices
            </h2>
            <div className="shead__aside">
              <div className="chips" role="group" aria-label="Currency">
                {(['USD', 'BDT'] as const).map((c) => (
                  <button key={c} type="button" className="chip" aria-pressed={currency === c} onClick={() => setCurrency(c)}>
                    {c === 'USD' ? '$ US dollars' : '৳ Taka'}
                  </button>
                ))}
              </div>
              <p className="t-small mute">Dollar figures are a guide at ৳120 to the dollar.</p>
            </div>
          </div>
          <div className="prices">
            {PROJECTS_DATA.map((p) => (
              <Link key={p.slug} href={`/projects/${p.slug}`} className="prices__row">
                <span className="d-3">{p.title}</span>
                <span className="tech mute">{p.locationName}</span>
                <span className="tech">{STATUS_LABEL[p.status]}</span>
                <span className="d-3 prices__val">{currency === 'USD' ? usdFromCrore(p.startingPriceBdt) : crore(p.startingPriceBdt)}</span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section id="call" className="sec sec--concrete" data-theme="light" data-level="05" data-level-name="Video call">
        <div className="wrap">
          <Datum level="05" label="Video call" />
          <div className="grid visit">
            <div className="visit__copy">
              <h2 className="d-1" data-reveal="lines">
                Plan a video call
              </h2>
              <p className="t-body mute" data-reveal="fade">
                Thirty minutes with our sales team on Zoom, Google Meet or WhatsApp. We send a calendar invite in your time zone.
              </p>
            </div>
            <div className="visit__form">
              {form.status.s === 'done' ? (
                <FormDone
                  title="Thank you. We'll send an invite."
                  body="Expect an email or WhatsApp message within one working day."
                  reference={form.status.ref}
                  onAgain={form.reset}
                  againLabel="Plan another call"
                />
              ) : (
                <form className="form" noValidate onSubmit={form.onSubmit}>
                  <Field id="nrb-name" label="Name" error={form.errors.fullName}>
                    <input id="nrb-name" name="fullName" className="field__input" autoComplete="name" placeholder="Your name" aria-invalid={!!form.errors.fullName} />
                  </Field>
                  <Field id="nrb-country" label="Where you live">
                    <select id="nrb-country" name="country" className="field__input" defaultValue="United Kingdom">
                      {COUNTRIES.map((c) => (
                        <option key={c}>{c}</option>
                      ))}
                    </select>
                  </Field>
                  <Field id="nrb-phone" label="WhatsApp, with country code" error={form.errors.phone}>
                    <input id="nrb-phone" name="phone" type="tel" inputMode="tel" className="field__input" autoComplete="tel" placeholder="+44 7700 900000" aria-invalid={!!form.errors.phone} />
                  </Field>
                  <Field id="nrb-email" label="Email" error={form.errors.email}>
                    <input id="nrb-email" name="email" type="email" className="field__input" autoComplete="email" placeholder="you@example.com" aria-invalid={!!form.errors.email} />
                  </Field>
                  <Field id="nrb-zone" label="Your time zone">
                    <select id="nrb-zone" name="zone" className="field__input" defaultValue="UK time">
                      {ZONES.map((z) => (
                        <option key={z}>{z}</option>
                      ))}
                    </select>
                  </Field>
                  <Field id="nrb-project" label="Building">
                    <select id="nrb-project" name="project" className="field__input" defaultValue="">
                      <option value="">Not sure yet</option>
                      {PROJECTS_DATA.map((p) => (
                        <option key={p.slug} value={p.slug}>
                          {p.title}, {p.locationName}
                        </option>
                      ))}
                    </select>
                  </Field>
                  <Field id="nrb-day" label="Preferred day, optional" full>
                    <input id="nrb-day" name="day" type="date" className="field__input" />
                  </Field>
                  <FormFoot status={form.status} label="Plan the call" />
                </form>
              )}
            </div>
          </div>
        </div>
      </section>
    </>
  )
}
