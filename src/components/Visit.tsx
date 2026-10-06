'use client'

import { X } from 'lucide-react'
import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from 'react'

import { useLenis } from './SmoothScroll'
import { VisitForm } from './VisitForm'

type Ctx = { open: (project?: string) => void }
const VisitContext = createContext<Ctx>({ open: () => {} })

/** `useVisit().open('act-vertica-gulshan')` from any button opens the booking sheet. */
export const useVisit = () => useContext(VisitContext)

export function VisitProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<{ open: boolean; project?: string; key: number }>({ open: false, key: 0 })
  const lenis = useLenis()
  const panel = useRef<HTMLDivElement>(null)
  const opener = useRef<Element | null>(null)

  const open = useCallback((project?: string) => {
    opener.current = document.activeElement
    setState((s) => ({ open: true, project, key: s.key + 1 }))
  }, [])
  const close = useCallback(() => setState((s) => ({ ...s, open: false })), [])

  useEffect(() => {
    if (!state.open) return
    lenis?.stop()
    document.documentElement.style.overflow = 'hidden'
    const t = setTimeout(() => panel.current?.querySelector<HTMLElement>('input, select, button')?.focus(), 80)
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') close()
      // Keep Tab inside the dialog.
      if (e.key === 'Tab' && panel.current) {
        const f = panel.current.querySelectorAll<HTMLElement>('a[href], button:not([disabled]), input, select, textarea')
        if (!f.length) return
        const first = f[0]
        const last = f[f.length - 1]
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault()
          last.focus()
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault()
          first.focus()
        }
      }
    }
    window.addEventListener('keydown', onKey)
    return () => {
      clearTimeout(t)
      window.removeEventListener('keydown', onKey)
      lenis?.start()
      document.documentElement.style.overflow = ''
      ;(opener.current as HTMLElement | null)?.focus?.()
    }
  }, [state.open, lenis, close])

  return (
    <VisitContext.Provider value={{ open }}>
      {children}
      <div
        className={`modal${state.open ? ' is-open' : ''}`}
        aria-hidden={!state.open}
        onClick={(e) => e.target === e.currentTarget && close()}
        data-lenis-prevent
      >
        <div ref={panel} className="modal__panel" role="dialog" aria-modal="true" aria-labelledby="visit-title" data-theme="light">
          <button type="button" className="modal__close" onClick={close} aria-label="Close" tabIndex={state.open ? 0 : -1}>
            <X strokeWidth={1.25} />
          </button>
          <div className="modal__head">
            <p className="tech mute">Site visit</p>
            <h2 id="visit-title" className="d-2">
              See it in person
            </h2>
            <p className="t-body mute">Pick a building and a time. Our sales team will call you to confirm.</p>
          </div>
          {state.open ? <VisitForm key={state.key} project={state.project} idPrefix="m" /> : null}
        </div>
      </div>
    </VisitContext.Provider>
  )
}
