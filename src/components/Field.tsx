'use client'

import { Check } from 'lucide-react'
import { useState, type FormEvent, type ReactNode } from 'react'

import { sendInquiry, type InquiryPayload } from '@/lib/inquiry'
import { SITE } from '@/lib/site'

import { Button } from './ui'

/** Label + control + focus line + error. Pass the control as children (its id must match `id`). */
export function Field({
  id,
  label,
  error,
  full,
  children,
}: {
  id: string
  label: string
  error?: string
  full?: boolean
  children: ReactNode
}) {
  return (
    <div className={`field${full ? ' field--full' : ''}`}>
      <label className="field__label tech" htmlFor={id}>
        {label}
      </label>
      {children}
      <span className="field__line" />
      {error ? (
        <span id={`${id}-err`} className="field__error" role="alert">
          {error}
        </span>
      ) : null}
    </div>
  )
}

export type FormStatus = { s: 'idle' | 'sending' } | { s: 'error'; msg: string } | { s: 'done'; ref: string }

/**
 * Validate → send → status, shared by the site's forms.
 * `build` returns field errors, or the payload when the form is valid.
 */
export function useInquiry(build: (f: FormData) => { errors: Record<string, string>; payload?: InquiryPayload }) {
  const [status, setStatus] = useState<FormStatus>({ s: 'idle' })
  const [errors, setErrors] = useState<Record<string, string>>({})

  const onSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const r = build(new FormData(e.currentTarget))
    setErrors(r.errors)
    if (Object.keys(r.errors).length || !r.payload) return
    setStatus({ s: 'sending' })
    const res = await sendInquiry(r.payload)
    setStatus(res.ok ? { s: 'done', ref: res.reference } : { s: 'error', msg: res.error })
  }

  return { status, errors, onSubmit, reset: () => setStatus({ s: 'idle' }) }
}

export function FormFoot({ status, label, sendingLabel = 'Sending' }: { status: FormStatus; label: string; sendingLabel?: string }) {
  return (
    <div className="form__foot">
      <Button type="submit" disabled={status.s === 'sending'}>
        {status.s === 'sending' ? sendingLabel : label}
      </Button>
      {status.s === 'error' ? (
        <p className="form__status is-error" role="alert">
          {status.msg}
        </p>
      ) : (
        <p className="form__status mute">
          Or call{' '}
          <a className="ulink" href={SITE.phone.href}>
            {SITE.phone.display}
          </a>
        </p>
      )}
    </div>
  )
}

export function FormDone({ title, body, reference, onAgain, againLabel }: { title: string; body: string; reference?: string; onAgain: () => void; againLabel: string }) {
  return (
    <div className="form__done" role="status">
      <span className="form__done-mark">
        <Check strokeWidth={1.25} />
      </span>
      <p className="d-2">{title}</p>
      <p className="t-body mute">
        {body}
        {reference ? <> Your reference is {reference}.</> : null}
      </p>
      <Button variant="line" onClick={onAgain}>
        {againLabel}
      </Button>
    </div>
  )
}
