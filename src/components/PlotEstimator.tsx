'use client'

import { gsap } from 'gsap'
import { useEffect, useMemo, useRef, useState } from 'react'

import { sft } from '@/lib/format'

import { prefersReducedMotion } from './motion'

/** Rough FAR by front-road width (carried over from ACT's previous estimator). */
export const ROADS = [
  { ft: 20, label: '20 ft', far: 3.2 },
  { ft: 25, label: '25 ft', far: 3.8 },
  { ft: 30, label: '30 ft', far: 4.2 },
  { ft: 40, label: '40 ft +', far: 5.0 },
] as const

const KATHA_SFT = 720
const COVERAGE = 0.6 // ponytail: assumed ground coverage for the sketch only; RAJUK sets the real figure per plot
const MIN_K = 3
const MAX_K = 20

export function estimate(katha: number, road: number) {
  const far = ROADS.find((r) => r.ft === road)?.far ?? 4.2
  const plot = katha * KATHA_SFT
  const built = plot * far
  return { far, plot, built, share: built / 2, floors: Math.max(3, Math.round(far / COVERAGE)) }
}

/* Diagram geometry (viewBox units) */
const VB = { w: 600, h: 540 }
const GROUND = 470
const CX = 300
const TOP = 60

export function PlotEstimator({
  initial = { katha: 7.5, road: 30 },
  onChange,
  idPrefix = 'pe',
}: {
  initial?: { katha: number; road: number }
  onChange?: (v: { katha: number; road: number }) => void
  idPrefix?: string
}) {
  const [katha, setKathaState] = useState(initial.katha)
  const [road, setRoadState] = useState(initial.road)
  const r = useMemo(() => estimate(katha, road), [katha, road])
  const floorsRef = useRef<SVGGElement>(null)
  const prevFloors = useRef(r.floors)

  const setKatha = (k: number) => {
    setKathaState(k)
    onChange?.({ katha: k, road })
  }
  const setRoad = (ft: number) => {
    setRoadState(ft)
    onChange?.({ katha, road: ft })
  }

  // New storeys are poured from the bottom up.
  useEffect(() => {
    const g = floorsRef.current
    const prev = prevFloors.current
    prevFloors.current = r.floors
    if (!g || r.floors <= prev || prefersReducedMotion()) return
    const added = Array.from(g.querySelectorAll<SVGGElement>('[data-floor]')).filter((f) => Number(f.dataset.floor) >= prev)
    gsap.fromTo(
      added,
      { scaleY: 0, opacity: 0 },
      { scaleY: 1, opacity: 1, duration: 0.6, ease: 'expo.out', stagger: 0.08, transformOrigin: '50% 100%' },
    )
  }, [r.floors])

  // Width follows the square root of plot area (a square plot, for the sketch).
  const t = (Math.sqrt(katha) - Math.sqrt(MIN_K)) / (Math.sqrt(MAX_K) - Math.sqrt(MIN_K))
  const bw = 170 + t * 230
  const fh = Math.min(48, (GROUND - TOP) / r.floors)
  const x0 = CX - bw / 2
  const pct = ((katha - MIN_K) / (MAX_K - MIN_K)) * 100
  const id = (k: string) => `${idPrefix}-${k}`

  return (
    <div className="grid plot">
      <div className="plot__copy">
        <div className="plot__ctrl">
          <div className="plot__readout">
            <label className="tech" htmlFor={id('katha')}>
              Land size
            </label>
            <span>
              <span className="num">{katha.toFixed(1)}</span> <span className="tech mute">katha</span>
            </span>
          </div>
          <input
            id={id('katha')}
            className="range"
            type="range"
            min={MIN_K}
            max={MAX_K}
            step={0.5}
            value={katha}
            onChange={(e) => setKatha(Number(e.target.value))}
            style={{ ['--pct' as string]: `${pct}%` }}
            aria-valuetext={`${katha} katha`}
          />
          <div className="emi__ticks tech">
            <span>{MIN_K}</span>
            <span>{MAX_K} katha</span>
          </div>
        </div>

        <fieldset className="plot__ctrl" style={{ border: 0, margin: 0, padding: 0 }}>
          <legend className="tech" style={{ marginBottom: 12 }}>
            Road in front of the plot
          </legend>
          <div className="chips">
            {ROADS.map((x) => (
              <button key={x.ft} type="button" className="chip" aria-pressed={road === x.ft} onClick={() => setRoad(x.ft)}>
                {x.label}
              </button>
            ))}
          </div>
        </fieldset>

        <div className="plot__results" aria-live="polite">
          <div className="plot__res">
            <span className="tech mute">Plot area</span>
            <span className="num">{sft(r.plot)} sft</span>
          </div>
          <div className="plot__res">
            <span className="tech mute">Floor area ratio</span>
            <span className="num">≈ {r.far.toFixed(1)}×</span>
          </div>
          <div className="plot__res">
            <span className="tech mute">Buildable area</span>
            <span className="num">{sft(r.built)} sft</span>
          </div>
          <div className="plot__res plot__res--yours">
            <span className="tech mute">Your share at 50%</span>
            <span className="num">{sft(r.share)} sft</span>
          </div>
        </div>
        <p className="plot__note">
          A first sketch, not an offer. The real figures depend on RAJUK&rsquo;s rules for your plot, its shape and its
          documents. We confirm them in a written feasibility study.
        </p>
      </div>

      <figure className="plot__fig" aria-label={`About ${r.floors} storeys on a ${sft(r.plot)} sft plot`}>
        <svg className="plot__svg" viewBox={`0 0 ${VB.w} ${VB.h}`} role="img" aria-hidden>
          <defs>
            {/* Section hatch, as a drawing marks the owner's floors */}
            <pattern id={id('hatch')} width="7" height="7" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
              <line x1="0" y1="0" x2="0" y2="7" stroke="var(--signal)" strokeWidth="1.6" />
            </pattern>
          </defs>
          {/* height dimension */}
          <line className="pf-dim" x1={x0 + bw + 34} y1={GROUND} x2={x0 + bw + 34} y2={GROUND - r.floors * fh} />
          <line className="pf-dim" x1={x0 + bw + 28} y1={GROUND - r.floors * fh} x2={x0 + bw + 40} y2={GROUND - r.floors * fh} />
          <line className="pf-dim" x1={x0 + bw + 28} y1={GROUND} x2={x0 + bw + 40} y2={GROUND} />
          <text className="pf-label" x={x0 + bw + 48} y={GROUND - (r.floors * fh) / 2} dominantBaseline="middle">
            ≈ G + {r.floors - 1}
          </text>

          <g ref={floorsRef} style={{ color: 'var(--fg)' }}>
            {Array.from({ length: r.floors }, (_, i) => {
              const y = GROUND - (i + 1) * fh
              const yours = i > 0 && i % 2 === 1
              const mullions = Math.max(3, Math.round(bw / 34))
              return (
                <g key={i} data-floor={i}>
                  <rect
                    className={`pf-floor${yours ? ' is-yours' : ''}`}
                    x={x0}
                    y={y + 3}
                    width={bw}
                    height={fh - 6}
                    style={{ fill: yours ? `url(#${id('hatch')})` : undefined }}
                  />
                  {i === 0
                    ? // ground: columns only (parking, lobby)
                      Array.from({ length: 5 }, (_, c) => (
                        <line key={c} className="pf-win" x1={x0 + (bw / 4) * c} y1={y + 3} x2={x0 + (bw / 4) * c} y2={GROUND} />
                      ))
                    : Array.from({ length: mullions - 1 }, (_, m) => (
                        <line
                          key={m}
                          className="pf-win"
                          style={yours ? { stroke: 'var(--signal)', strokeOpacity: 0.9 } : undefined}
                          x1={x0 + (bw / mullions) * (m + 1)}
                          y1={y + 3 + fh * 0.22}
                          x2={x0 + (bw / mullions) * (m + 1)}
                          y2={y + fh - 3 - fh * 0.12}
                        />
                      ))}
                  <text className="pf-label" x={x0 - 14} y={y + fh / 2} textAnchor="end" dominantBaseline="middle">
                    {i === 0 ? 'GL' : `L${String(i).padStart(2, '0')}`}
                  </text>
                </g>
              )
            })}
          </g>

          {/* ground and soil hatch */}
          <line className="pf-ground" x1={40} y1={GROUND} x2={VB.w - 40} y2={GROUND} />
          {Array.from({ length: 26 }, (_, i) => (
            <line key={i} className="pf-hatch" x1={48 + i * 20} y1={GROUND + 4} x2={36 + i * 20} y2={GROUND + 16} />
          ))}
          {/* plot dimension */}
          <line className="pf-dim" x1={x0} y1={GROUND + 36} x2={x0 + bw} y2={GROUND + 36} />
          <line className="pf-dim" x1={x0} y1={GROUND + 30} x2={x0} y2={GROUND + 42} />
          <line className="pf-dim" x1={x0 + bw} y1={GROUND + 30} x2={x0 + bw} y2={GROUND + 42} />
          <text className="pf-label" x={CX} y={GROUND + 60} textAnchor="middle">
            {katha.toFixed(1)} katha · {sft(r.plot)} sft
          </text>
        </svg>
        <figcaption className="plot__legend tech">
          <span>
            <i className="is-yours" /> Your floors
          </span>
          <span>
            <i /> ACT&rsquo;s floors
          </span>
          <span className="mute">Split set in your agreement</span>
        </figcaption>
      </figure>
    </div>
  )
}
