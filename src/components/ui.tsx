'use client'

import clsx from 'clsx'
import { gsap } from 'gsap'
import { ArrowDown, ArrowRight, ArrowUpRight, type LucideIcon } from 'lucide-react'
import Link from 'next/link'
import { useEffect, useRef, type ComponentPropsWithoutRef, type ReactNode } from 'react'

import { prefersReducedMotion } from './motion'

/* ─────────────────────────────── Button ─────────────────────────────────── */

type ButtonOwn = {
  children: string
  variant?: 'solid' | 'line' | 'signal'
  size?: 'md' | 'sm'
  icon?: LucideIcon
  /** Icon travels vertically (for "down" actions). */
  down?: boolean
  block?: boolean
}

type ButtonProps = ButtonOwn &
  (
    | ({ href: string } & Omit<ComponentPropsWithoutRef<'a'>, 'children' | 'href'>)
    | ({ href?: undefined } & Omit<ComponentPropsWithoutRef<'button'>, 'children'>)
  )

/** Fill rises like a slab being poured, the label rolls, the arrow leaves and returns; leans to the pointer. */
export function Button(props: ButtonProps) {
  const { children, variant = 'solid', size = 'md', icon, down, block, className, ...rest } = props
  const Icon = icon ?? (down ? ArrowDown : ArrowUpRight)
  const ref = useRef<HTMLElement | null>(null)

  useEffect(() => {
    const el = ref.current
    if (!el || prefersReducedMotion() || !window.matchMedia('(hover: hover)').matches) return
    const x = gsap.quickTo(el, 'x', { duration: 0.6, ease: 'power3.out' })
    const y = gsap.quickTo(el, 'y', { duration: 0.6, ease: 'power3.out' })
    const move = (e: PointerEvent) => {
      const r = el.getBoundingClientRect()
      x((e.clientX - (r.left + r.width / 2)) * 0.16)
      y((e.clientY - (r.top + r.height / 2)) * 0.26)
    }
    const leave = () => {
      x(0)
      y(0)
    }
    el.addEventListener('pointermove', move)
    el.addEventListener('pointerleave', leave)
    return () => {
      el.removeEventListener('pointermove', move)
      el.removeEventListener('pointerleave', leave)
    }
  }, [])

  const cls = clsx(
    'btn',
    variant !== 'solid' && `btn--${variant}`,
    size === 'sm' && 'btn--sm',
    down && 'btn--down',
    block && 'btn--block',
    className,
  )
  const inner = (
    <>
      <span className="btn__fill" aria-hidden />
      <span className="btn__label">
        <span>{children}</span>
        <span aria-hidden>{children}</span>
      </span>
      <span className="btn__icon" aria-hidden>
        <Icon strokeWidth={1.25} />
        <Icon strokeWidth={1.25} />
      </span>
    </>
  )

  if (rest.href !== undefined) {
    const { href, ...a } = rest as { href: string } & ComponentPropsWithoutRef<'a'>
    if (href.startsWith('/') && !href.startsWith('//')) {
      return (
        <Link ref={ref as React.Ref<HTMLAnchorElement>} href={href} className={cls} {...a}>
          {inner}
        </Link>
      )
    }
    return (
      <a ref={ref as React.Ref<HTMLAnchorElement>} href={href} className={cls} {...a}>
        {inner}
      </a>
    )
  }
  return (
    <button
      ref={ref as React.Ref<HTMLButtonElement>}
      className={cls}
      {...(rest as ComponentPropsWithoutRef<'button'>)}
      type={(rest as ComponentPropsWithoutRef<'button'>).type ?? 'button'}
    >
      {inner}
    </button>
  )
}

/* ───────────────────────────── Arrow link ───────────────────────────────── */

type ArrowLinkProps = { children: ReactNode; icon?: LucideIcon; className?: string } & (
  | ({ href: string } & Omit<ComponentPropsWithoutRef<'a'>, 'children' | 'href'>)
  | ({ href?: undefined } & Omit<ComponentPropsWithoutRef<'button'>, 'children'>)
)

/** Underlined annotation link: SEE ALL RESIDENCES → */
export function ArrowLink({ children, icon: Icon = ArrowRight, className, ...rest }: ArrowLinkProps) {
  const body = (
    <>
      <span>{children}</span>
      <Icon strokeWidth={1.5} aria-hidden />
    </>
  )
  if (rest.href !== undefined) {
    const { href, ...a } = rest as { href: string } & ComponentPropsWithoutRef<'a'>
    if (href.startsWith('/'))
      return (
        <Link href={href} className={clsx('alink', className)} {...a}>
          {body}
        </Link>
      )
    return (
      <a href={href} className={clsx('alink', className)} {...a}>
        {body}
      </a>
    )
  }
  return (
    <button type="button" className={clsx('alink', className)} {...(rest as ComponentPropsWithoutRef<'button'>)}>
      {body}
    </button>
  )
}

/* ──────────────────────────────── Datum ─────────────────────────────────── */

/** Section level marker, as on an elevation drawing: ▼ 02 ───────── Residences */
export function Datum({ level, label }: { level: string; label: string }) {
  return (
    <div className="datum" data-reveal="datum">
      <span className="datum__mark" aria-hidden />
      <span className="datum__level tech">{level === 'G' || level === 'R' ? level : `L${level}`}</span>
      <span className="datum__rule" aria-hidden />
      <span className="datum__label tech">{label}</span>
    </div>
  )
}

/* ─────────────────────────────── Cursor ─────────────────────────────────── */

/**
 * A survey crosshair that trails the pointer (blend: difference, so it reads on
 * plaster and stone). Turns into a labelled disc over `[data-cursor="View"]`.
 */
export function Cursor() {
  const cross = useRef<HTMLDivElement>(null)
  const disc = useRef<HTMLDivElement>(null)
  const label = useRef<HTMLSpanElement>(null)

  useEffect(() => {
    const c = cross.current
    const d = disc.current
    if (!c || !d || !window.matchMedia('(hover: hover) and (pointer: fine)').matches) return
    const cx = gsap.quickTo(c, 'x', { duration: 0.35, ease: 'power3.out' })
    const cy = gsap.quickTo(c, 'y', { duration: 0.35, ease: 'power3.out' })
    const dx = gsap.quickTo(d, 'x', { duration: 0.6, ease: 'power3.out' })
    const dy = gsap.quickTo(d, 'y', { duration: 0.6, ease: 'power3.out' })
    gsap.set([c, d], { opacity: 0 })

    const move = (e: PointerEvent) => {
      gsap.to([c, d], { opacity: 1, duration: 0.3, overwrite: 'auto' })
      cx(e.clientX)
      cy(e.clientY)
      dx(e.clientX)
      dy(e.clientY)
      const t = e.target as Element | null
      const media = t?.closest?.('[data-cursor]')
      const link = t?.closest?.('a, button, label, input, select, textarea, [role="tab"]')
      d.classList.toggle('is-active', Boolean(media))
      c.classList.toggle('is-hidden', Boolean(media))
      c.classList.toggle('is-link', !media && Boolean(link))
      if (media && label.current) label.current.textContent = media.getAttribute('data-cursor') ?? ''
    }
    const leave = () => gsap.to([c, d], { opacity: 0, duration: 0.3 })
    window.addEventListener('pointermove', move, { passive: true })
    document.documentElement.addEventListener('pointerleave', leave)
    return () => {
      window.removeEventListener('pointermove', move)
      document.documentElement.removeEventListener('pointerleave', leave)
    }
  }, [])

  return (
    <>
      <div ref={cross} className="cursor-x" aria-hidden>
        <div className="cursor-x__cross" />
      </div>
      <div ref={disc} className="cursor-disc" aria-hidden>
        <div className="cursor-disc__body">
          <span ref={label} />
        </div>
      </div>
    </>
  )
}
