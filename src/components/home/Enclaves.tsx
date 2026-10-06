'use client'

import { useState } from 'react'

import { ArrowLink, Datum } from '@/components/ui'
import { LOCATIONS_DATA, PROJECTS_DATA } from '@/data/mockData'

/* Equirectangular projection in km around the sites (fine at city scale). */
const BOUNDS = { s: 23.776, n: 23.882, w: 90.378, e: 90.448 }
const KM_LAT = 110.6
const KM_LON = 111.32 * Math.cos((23.82 * Math.PI) / 180)
const W_KM = (BOUNDS.e - BOUNDS.w) * KM_LON
const H_KM = (BOUNDS.n - BOUNDS.s) * KM_LAT
const VW = 440
const K = VW / W_KM // svg units per km
const VH = H_KM * K
const px = (lon: number) => (lon - BOUNDS.w) * KM_LON * K
const py = (lat: number) => (BOUNDS.n - lat) * KM_LAT * K

const AIRPORT = { lat: 23.8433, lon: 90.3978 }
const runway = (() => {
  const b = (140 * Math.PI) / 180 // runway bearing 14/32
  const half = 1.6 // km
  const dx = Math.sin(b) * half * K
  const dy = -Math.cos(b) * half * K
  const x = px(AIRPORT.lon)
  const y = py(AIRPORT.lat)
  return { x1: x - dx, y1: y - dy, x2: x + dx, y2: y + dy }
})()

const SITES = LOCATIONS_DATA.map((l) => ({ ...l, projects: PROJECTS_DATA.filter((p) => p.locationId === l.id) })).filter(
  (l) => l.projects.length,
)

/** Where we build: a survey sheet, not a map widget. */
export function Enclaves() {
  const [active, setActive] = useState(SITES[0]?.id)
  const grat = { lat: [23.78, 23.8, 23.82, 23.84, 23.86, 23.88], lon: [90.38, 90.4, 90.42, 90.44] }

  return (
    <section className="sec sec--plaster" data-theme="light" data-level="05" data-level-name="Enclaves" aria-labelledby="encl-title">
      <div className="wrap">
        <Datum level="05" label="Enclaves" />
        <div className="grid encl">
          <div className="encl__copy">
            <h2 id="encl-title" className="d-1" data-reveal="lines">
              Where we build
            </h2>
            <p className="t-body mute" data-reveal="fade">
              Planned neighbourhoods with wide roads, schools close by and room to breathe. Choose one to see what we are
              building there.
            </p>
            <div className="encl__list">
              {SITES.map((s) => (
                <button
                  key={s.id}
                  type="button"
                  className="encl__item"
                  aria-pressed={active === s.id}
                  onClick={() => setActive(s.id)}
                  onPointerEnter={() => setActive(s.id)}
                >
                  <span className="encl__name">{s.name}</span>
                  <span className="tech mute">
                    {s.projects.length} {s.projects.length === 1 ? 'building' : 'buildings'}
                  </span>
                  <span className="encl__desc">
                    <p>
                      {s.description} <br />
                      <span className="tech" style={{ display: 'inline-block', marginTop: 10 }}>
                        {s.projects.map((p) => p.title).join(' · ')}
                      </span>
                    </p>
                  </span>
                </button>
              ))}
            </div>
            <ArrowLink href={`/projects?location=${active ?? ''}`}>See buildings here</ArrowLink>
          </div>

          <figure className="encl__map" data-reveal="fade">
            <svg viewBox={`-40 -24 ${VW + 80} ${VH + 64}`} role="img" aria-label="Map of ACT building sites in north and central Dhaka">
              {grat.lat.map((la) => (
                <g key={la}>
                  <line className="mp-grat" x1={0} y1={py(la)} x2={VW} y2={py(la)} />
                  <text className="mp-grat-label" x={-8} y={py(la)} textAnchor="end" dominantBaseline="middle">
                    {la.toFixed(2)}°
                  </text>
                </g>
              ))}
              {grat.lon.map((lo) => (
                <g key={lo}>
                  <line className="mp-grat" x1={px(lo)} y1={0} x2={px(lo)} y2={VH} />
                  <text className="mp-grat-label" x={px(lo)} y={VH + 16} textAnchor="middle">
                    {lo.toFixed(2)}°
                  </text>
                </g>
              ))}
              <rect className="mp-ref" x={0} y={0} width={VW} height={VH} />

              {/* airport runway for orientation */}
              <line className="mp-ref" strokeWidth={5} strokeOpacity={0.18} {...runway} />
              <line className="mp-ref" strokeDasharray="6 5" {...runway} />
              <text className="mp-sub" x={runway.x2 + 10} y={runway.y2 + 4}>
                Airport
              </text>

              {/* north arrow + 1 km scale */}
              <g transform={`translate(${VW - 26} 28)`}>
                <path className="mp-ref" d="M0 -16 L7 8 L0 3 L-7 8 Z" fill="currentColor" style={{ color: 'var(--fg)' }} />
                <text className="mp-sub" x={0} y={24} textAnchor="middle">
                  N
                </text>
              </g>
              <g transform={`translate(16 ${VH - 22})`}>
                <line className="mp-ref" x1={0} y1={0} x2={K} y2={0} />
                <line className="mp-ref" x1={0} y1={-4} x2={0} y2={4} />
                <line className="mp-ref" x1={K} y1={-4} x2={K} y2={4} />
                <text className="mp-sub" x={0} y={-10}>
                  1 km
                </text>
              </g>

              {SITES.map((s) => {
                const x = px(s.longitude)
                const y = py(s.latitude)
                const on = active === s.id
                const left = x > VW * 0.6
                return (
                  <g
                    key={s.id}
                    onPointerEnter={() => setActive(s.id)}
                    style={{ cursor: 'pointer' }}
                    role="button"
                    tabIndex={-1}
                    aria-label={s.name}
                  >
                    <circle className={`mp-ring${on ? ' is-on' : ''}`} cx={x} cy={y} r={10} style={{ transformOrigin: `${x}px ${y}px` }} />
                    <rect className={`mp-site${on ? ' is-on' : ''}`} x={x - 5} y={y - 5} width={10} height={10} />
                    <line className="mp-leader" x1={x + (left ? -8 : 8)} y1={y} x2={x + (left ? -34 : 34)} y2={y} />
                    <text className="mp-label" x={x + (left ? -40 : 40)} y={y + 1} textAnchor={left ? 'end' : 'start'} dominantBaseline="middle">
                      {s.name.split(' ')[0]}
                    </text>
                    <text className="mp-sub" x={x + (left ? -40 : 40)} y={y + 18} textAnchor={left ? 'end' : 'start'}>
                      {s.latitude.toFixed(4)}° N
                    </text>
                  </g>
                )
              })}
            </svg>
          </figure>
        </div>
      </div>
    </section>
  )
}
