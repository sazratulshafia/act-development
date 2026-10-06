'use client'

import { useState } from 'react'

import { Field, FormDone, FormFoot, useInquiry } from '@/components/Field'
import { Datum } from '@/components/ui'
import { PROJECTS_DATA } from '@/data/mockData'
import { lines, validPhone, type InquiryPayload } from '@/lib/inquiry'
import { SITE } from '@/lib/site'

const TOPICS: { value: InquiryPayload['inquiryType']; label: string }[] = [
  { value: 'buyer_inquiry', label: 'Buying a home' },
  { value: 'schedule_visit', label: 'Visiting a site' },
  { value: 'landowner_proposal', label: 'Developing my land' },
  { value: 'nrb_consultation', label: 'Buying from abroad' },
]

const FAQS = [
  {
    q: 'Are your buildings approved by RAJUK?',
    a: 'Yes. Each building is approved by RAJUK before construction, along with the fire service and, where needed, civil aviation clearances. The approval number is on every building page.',
  },
  {
    q: 'How is a landowner’s share worked out?',
    a: 'From the floor area RAJUK allows on your plot. The split is usually half the building, written into the agreement together with the handover date and a daily penalty if we are late.',
  },
  {
    q: 'Can I buy from abroad and send money home legally?',
    a: 'Yes. Pay through formal banking channels and keep the bank records; we provide the documents your bank asks for. Rental income and sale proceeds can be sent back abroad under Bangladesh Bank rules.',
  },
  {
    q: 'What does the ten-year structural cover include?',
    a: 'The concrete frame, foundations, piles and basement waterproofing, against settlement, structural cracks and water coming in.',
  },
]

export default function ContactClient() {
  const [open, setOpen] = useState<number | null>(0)

  const form = useInquiry((f) => {
    const v = (k: string) => String(f.get(k) ?? '').trim()
    const errors: Record<string, string> = {}
    if (v('fullName').length < 2) errors.fullName = 'Enter your name'
    if (!validPhone(v('phone'))) errors.phone = 'Enter a phone number we can call'
    const topic = (TOPICS.find((t) => t.value === v('topic'))?.value ?? 'buyer_inquiry') as InquiryPayload['inquiryType']
    return {
      errors,
      payload: {
        inquiryType: topic,
        fullName: v('fullName'),
        phone: v('phone'),
        email: v('email'),
        projectId: v('project'),
        isNrb: topic === 'nrb_consultation',
        message: lines({
          Building: PROJECTS_DATA.find((p) => p.slug === v('project'))?.title ?? 'Not sure yet',
          Message: v('message'),
        }),
      },
    }
  })

  return (
    <>
      <section className="sec sec--plaster" data-theme="light" data-level="01" data-level-name="Write to us" style={{ paddingTop: 'clamp(48px, 6vw, 96px)' }}>
        <div className="wrap">
          <Datum level="01" label="Write to us" />
          <div className="grid split">
            <div className="split__l">
              <dl className="methods">
                <div className="method">
                  <dt className="tech mute">Sales</dt>
                  <dd>
                    <a className="method__val ulink" href={SITE.phone.href}>
                      {SITE.phone.display}
                    </a>
                  </dd>
                </div>
                <div className="method">
                  <dt className="tech mute">WhatsApp</dt>
                  <dd>
                    <a className="method__val ulink" href={SITE.phone.whatsapp} target="_blank" rel="noopener noreferrer">
                      Message us
                    </a>
                  </dd>
                </div>
                {SITE.email ? (
                  <div className="method">
                    <dt className="tech mute">Email</dt>
                    <dd>
                      <a className="t-lead ulink" href={`mailto:${SITE.email}`} style={{ overflowWrap: 'anywhere' }}>
                        {SITE.email}
                      </a>
                    </dd>
                  </div>
                ) : null}
                <div className="method">
                  <dt className="tech mute">Office</dt>
                  <dd className="method__val">
                    {SITE.address.map((l) => (
                      <span key={l} style={{ display: 'block' }}>
                        {l}
                      </span>
                    ))}
                  </dd>
                </div>
                <div className="method">
                  <dt className="tech mute">Hours</dt>
                  <dd className="t-body">{SITE.hours}. Friday visits by appointment.</dd>
                </div>
              </dl>
            </div>
            <div className="split__r">
              {form.status.s === 'done' ? (
                <FormDone
                  title="Thank you. We'll call you back."
                  body="Expect a call within one working day."
                  reference={form.status.ref}
                  onAgain={form.reset}
                  againLabel="Send another message"
                />
              ) : (
                <form className="form" noValidate onSubmit={form.onSubmit}>
                  <fieldset className="field field--full">
                    <legend className="field__label tech">What is it about</legend>
                    <div className="chips" style={{ marginTop: 10 }}>
                      {TOPICS.map((t, i) => (
                        <label key={t.value} className="chip">
                          <input type="radio" name="topic" value={t.value} defaultChecked={i === 0} />
                          {t.label}
                        </label>
                      ))}
                    </div>
                  </fieldset>
                  <Field id="ct-name" label="Name" error={form.errors.fullName}>
                    <input id="ct-name" name="fullName" className="field__input" autoComplete="name" placeholder="Your name" aria-invalid={!!form.errors.fullName} />
                  </Field>
                  <Field id="ct-phone" label="Phone or WhatsApp" error={form.errors.phone}>
                    <input id="ct-phone" name="phone" type="tel" inputMode="tel" className="field__input" autoComplete="tel" placeholder="01XXX-XXXXXX" aria-invalid={!!form.errors.phone} />
                  </Field>
                  <Field id="ct-email" label="Email, optional">
                    <input id="ct-email" name="email" type="email" className="field__input" autoComplete="email" placeholder="you@example.com" />
                  </Field>
                  <Field id="ct-project" label="Building">
                    <select id="ct-project" name="project" className="field__input" defaultValue="">
                      <option value="">Not sure yet</option>
                      {PROJECTS_DATA.map((p) => (
                        <option key={p.slug} value={p.slug}>
                          {p.title}, {p.locationName}
                        </option>
                      ))}
                    </select>
                  </Field>
                  <Field id="ct-message" label="Message, optional" full>
                    <textarea id="ct-message" name="message" className="field__input" rows={4} placeholder="Size, bedrooms, budget or questions" />
                  </Field>
                  <FormFoot status={form.status} label="Send the message" />
                </form>
              )}
            </div>
          </div>
        </div>
      </section>

      <section className="sec sec--concrete" data-theme="light" data-level="02" data-level-name="Questions">
        <div className="wrap">
          <Datum level="02" label="Questions" />
          <div className="grid split">
            <div className="split__l">
              <h2 className="d-1" data-reveal="lines">
                Asked often
              </h2>
            </div>
            <div className="split__r faq">
              {FAQS.map((f, i) => (
                <div key={f.q} className="faq__item">
                  <button type="button" className="faq__q" aria-expanded={open === i} aria-controls={`faq-${i}`} onClick={() => setOpen(open === i ? null : i)}>
                    <span>{f.q}</span>
                    <span className="faq__icon" aria-hidden />
                  </button>
                  <div id={`faq-${i}`} className="faq__a" role="region">
                    <div>
                      <p>{f.a}</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>
    </>
  )
}
