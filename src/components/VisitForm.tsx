'use client'

import { Check } from 'lucide-react'
import { useEffect, useRef, useState, type FormEvent } from 'react'

import { PROJECTS_DATA } from '@/data/mockData'
import { lines, sendInquiry, validPhone } from '@/lib/inquiry'
import { SITE } from '@/lib/site'

import { Button } from './ui'

const SLOTS = ['11:00 am', '3:00 pm', '5:30 pm']

type Status = { s: 'idle' | 'sending' } | { s: 'error'; msg: string } | { s: 'done'; ref: string; name: string }

/** yyyy-mm-dd in local time, `days` from today. */
const isoDay = (days: number) => new Date(Date.now() + days * 864e5).toLocaleDateString('en-CA')

export function VisitForm({ project, idPrefix = 'v' }: { project?: string; idPrefix?: string }) {
  const [status, setStatus] = useState<Status>({ s: 'idle' })
  const [errors, setErrors] = useState<Record<string, string>>({})
  const date = useRef<HTMLInputElement>(null)

  // Date bounds depend on "today", so set them on the client only.
  useEffect(() => {
    if (!date.current) return
    date.current.min = isoDay(1)
    date.current.max = isoDay(90)
  }, [])

  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const f = new FormData(e.currentTarget)
    const v = (k: string) => String(f.get(k) ?? '').trim()

    const errs: Record<string, string> = {}
    if (v('fullName').length < 2) errs.fullName = 'Enter your name'
    if (!validPhone(v('phone'))) errs.phone = 'Enter a phone number we can call'
    setErrors(errs)
    if (Object.keys(errs).length) return

    setStatus({ s: 'sending' })
    const building = v('project')
    const res = await sendInquiry({
      inquiryType: 'schedule_visit',
      fullName: v('fullName'),
      phone: v('phone'),
      email: v('email'),
      projectId: building,
      preferredTimeSlot: [v('day'), v('slot')].filter(Boolean).join(', '),
      isNrb: f.get('nrb') === 'on',
      message: lines({ Building: PROJECTS_DATA.find((p) => p.slug === building)?.title ?? 'Not sure yet' }),
    })
    setStatus(res.ok ? { s: 'done', ref: res.reference, name: v('fullName').split(' ')[0] } : { s: 'error', msg: res.error })
  }

  if (status.s === 'done') {
    return (
      <div className="form__done" role="status">
        <span className="form__done-mark">
          <Check strokeWidth={1.25} />
        </span>
        <p className="d-2">Thanks, {status.name}. We&rsquo;ll call to confirm.</p>
        <p className="t-body mute">
          Expect a call within one working day{status.ref ? <>. Your reference is {status.ref}</> : null}.
        </p>
        <Button variant="line" onClick={() => setStatus({ s: 'idle' })}>
          Book another visit
        </Button>
      </div>
    )
  }

  const id = (k: string) => `${idPrefix}-${k}`
  const err = (k: string) =>
    errors[k] ? (
      <span id={id(`${k}-err`)} className="field__error" role="alert">
        {errors[k]}
      </span>
    ) : null

  return (
    <form className="form" noValidate onSubmit={submit}>
      <div className="field">
        <label className="field__label tech" htmlFor={id('name')}>
          Name
        </label>
        <input
          id={id('name')}
          name="fullName"
          className="field__input"
          autoComplete="name"
          placeholder="Your name"
          aria-invalid={!!errors.fullName}
          aria-describedby={errors.fullName ? id('fullName-err') : undefined}
        />
        <span className="field__line" />
        {err('fullName')}
      </div>
      <div className="field">
        <label className="field__label tech" htmlFor={id('phone')}>
          Phone or WhatsApp
        </label>
        <input
          id={id('phone')}
          name="phone"
          type="tel"
          inputMode="tel"
          className="field__input"
          autoComplete="tel"
          placeholder="01XXX-XXXXXX"
          aria-invalid={!!errors.phone}
          aria-describedby={errors.phone ? id('phone-err') : undefined}
        />
        <span className="field__line" />
        {err('phone')}
      </div>
      <div className="field">
        <label className="field__label tech" htmlFor={id('email')}>
          Email, optional
        </label>
        <input id={id('email')} name="email" type="email" className="field__input" autoComplete="email" placeholder="you@example.com" />
        <span className="field__line" />
      </div>
      <div className="field">
        <label className="field__label tech" htmlFor={id('project')}>
          Building
        </label>
        <select id={id('project')} name="project" className="field__input" defaultValue={project ?? ''}>
          <option value="">Not sure yet</option>
          {PROJECTS_DATA.map((p) => (
            <option key={p.slug} value={p.slug}>
              {p.title}, {p.locationName}
            </option>
          ))}
        </select>
        <span className="field__line" />
      </div>
      <div className="field">
        <label className="field__label tech" htmlFor={id('day')}>
          Day
        </label>
        <input id={id('day')} name="day" type="date" ref={date} className="field__input" />
        <span className="field__line" />
      </div>
      <fieldset className="field">
        <legend className="field__label tech">Time</legend>
        <div className="chips" style={{ marginTop: 10 }}>
          {SLOTS.map((s, i) => (
            <label key={s} className="chip">
              <input type="radio" name="slot" value={s} defaultChecked={i === 0} />
              {s}
            </label>
          ))}
        </div>
      </fieldset>
      <label className="check">
        <input type="checkbox" name="nrb" />
        <span>I live outside Bangladesh. Offer me a video walkthrough instead.</span>
      </label>
      <div className="form__foot">
        <Button type="submit" disabled={status.s === 'sending'}>
          {status.s === 'sending' ? 'Sending' : 'Book the visit'}
        </Button>
        {status.s === 'error' ? (
          <p className="form__status is-error" role="alert">
            {status.msg}
          </p>
        ) : (
          <p className="form__status mute">
            Or call <a className="ulink" href={SITE.phone.href}>{SITE.phone.display}</a>
          </p>
        )}
      </div>
    </form>
  )
}
