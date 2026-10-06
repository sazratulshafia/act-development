'use client'

import { Search } from 'lucide-react'
import { useEffect, useMemo, useState } from 'react'

import { BuildingCard } from '@/components/BuildingCard'
import { LOCATIONS_DATA, PROJECTS_DATA, type Project } from '@/data/mockData'

type Status = 'all' | Project['status']

const STATUSES: { value: Status; label: string }[] = [
  { value: 'all', label: 'All' },
  { value: 'ongoing', label: 'Under construction' },
  { value: 'ready', label: 'Ready' },
]

const AREAS = LOCATIONS_DATA.filter((l) => PROJECTS_DATA.some((p) => p.locationId === l.id))

/** Initial filters come from the URL (read on the server), so links from the home page land filtered. */
export default function ProjectsClient({ initial }: { initial: { status?: string; location?: string; q?: string } }) {
  const [status, setStatus] = useState<Status>(initial.status === 'ongoing' || initial.status === 'ready' ? initial.status : 'all')
  const [area, setArea] = useState(initial.location && AREAS.some((a) => a.id === initial.location) ? initial.location : 'all')
  const [q, setQ] = useState(initial.q ?? '')
  const [currency, setCurrency] = useState<'BDT' | 'USD'>('BDT')

  // Keep the URL shareable without a navigation.
  useEffect(() => {
    const u = new URLSearchParams()
    if (status !== 'all') u.set('status', status)
    if (area !== 'all') u.set('location', area)
    if (q.trim()) u.set('q', q.trim())
    const next = `${window.location.pathname}${u.size ? `?${u}` : ''}`
    window.history.replaceState(window.history.state, '', next)
  }, [status, area, q])

  const list = useMemo(() => {
    const needle = q.trim().toLowerCase()
    return PROJECTS_DATA.filter(
      (p) =>
        (status === 'all' || p.status === status) &&
        (area === 'all' || p.locationId === area) &&
        (!needle || [p.title, p.locationName, p.address, p.sizeRangeSft, p.bedroomRange].join(' ').toLowerCase().includes(needle)),
    )
  }, [status, area, q])

  const clear = () => {
    setStatus('all')
    setArea('all')
    setQ('')
  }

  return (
    <section className="sec sec--plaster" data-theme="light" data-level="01" data-level-name="All buildings" style={{ paddingTop: 0 }}>
      <div className="wrap">
        <div className="filters" role="search">
          <div className="chips" role="group" aria-label="Status">
            {STATUSES.map((s) => (
              <button key={s.value} type="button" className="chip" aria-pressed={status === s.value} onClick={() => setStatus(s.value)}>
                {s.label}
              </button>
            ))}
          </div>
          <select className="filters__select" value={area} onChange={(e) => setArea(e.target.value)} aria-label="Enclave">
            <option value="all">All enclaves</option>
            {AREAS.map((a) => (
              <option key={a.id} value={a.id}>
                {a.name}
              </option>
            ))}
          </select>
          <label className="filters__search">
            <Search strokeWidth={1.5} aria-hidden />
            <span className="sr-only">Search</span>
            <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Road, size or bedrooms" />
          </label>
          <div className="chips" role="group" aria-label="Currency">
            {(['BDT', 'USD'] as const).map((c) => (
              <button key={c} type="button" className="chip" aria-pressed={currency === c} onClick={() => setCurrency(c)}>
                {c === 'BDT' ? '৳ BDT' : '$ USD'}
              </button>
            ))}
          </div>
        </div>

        <p className="tech mute" style={{ marginTop: 22 }} aria-live="polite">
          {list.length} of {PROJECTS_DATA.length} buildings
        </p>

        {list.length ? (
          <div className="pgrid">
            {list.map((p) => (
              <BuildingCard key={p.slug} project={p} currency={currency} compact sizes="(max-width: 760px) 100vw, 46vw" />
            ))}
          </div>
        ) : (
          <div className="empty">
            <p className="d-2">No building matches those filters.</p>
            <button type="button" className="alink" onClick={clear}>
              Clear the filters
            </button>
          </div>
        )}
        {currency === 'USD' ? (
          <p className="t-small mute" style={{ marginTop: 40 }}>
            Dollar prices are a rough guide at ৳120 to the dollar. You pay in taka at the bank rate on the day.
          </p>
        ) : null}
      </div>
    </section>
  )
}
