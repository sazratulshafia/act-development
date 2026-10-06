'use client'

import { useSyncExternalStore } from 'react'

import { SITE } from '@/lib/site'

const CITIES = [
  { city: 'Dhaka', tz: 'Asia/Dhaka' },
  { city: 'London', tz: 'Europe/London' },
  { city: 'New York', tz: 'America/New_York' },
  { city: 'Toronto', tz: 'America/Toronto' },
  { city: 'Dubai', tz: 'Asia/Dubai' },
  { city: 'Sydney', tz: 'Australia/Sydney' },
]

/** Minutes east of UTC for a zone at a moment ("GMT+6" → 360). */
function offset(tz: string, at: Date) {
  const part = new Intl.DateTimeFormat('en-US', { timeZone: tz, timeZoneName: 'shortOffset' })
    .formatToParts(at)
    .find((p) => p.type === 'timeZoneName')?.value
  const m = part?.match(/GMT([+-])(\d{1,2})(?::(\d{2}))?/)
  if (!m) return 0
  return (m[1] === '-' ? -1 : 1) * (Number(m[2]) * 60 + Number(m[3] ?? 0))
}

function officeStatus(at: Date) {
  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone: SITE.office.tz,
    weekday: 'short',
    hour: 'numeric',
    minute: 'numeric',
    hourCycle: 'h23',
  }).formatToParts(at)
  const get = (t: string) => parts.find((p) => p.type === t)?.value ?? ''
  const day = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].indexOf(get('weekday'))
  const h = Number(get('hour')) + Number(get('minute')) / 60
  const open = day !== SITE.office.closedDay && h >= SITE.office.open && h < SITE.office.close
  return { open, label: open ? 'Our office is open' : 'Office closed · opens 9:30 am, Sat to Thu' }
}

/* A 10-second clock as an external store: the server renders "--:--", the client fills it in. */
const subscribe = (tick: () => void) => {
  const t = setInterval(tick, 10_000)
  return () => clearInterval(t)
}
const snapshot = () => Math.floor(Date.now() / 10_000) * 10_000
const serverSnapshot = () => 0

/** Live times for the cities most of our overseas buyers call from. */
export function WorldClock() {
  const ts = useSyncExternalStore(subscribe, snapshot, serverSnapshot)
  const now = ts ? new Date(ts) : null

  const home = now ? offset('Asia/Dhaka', now) : 360
  const status = now ? officeStatus(now) : null

  return (
    <div className="clocks" role="list" aria-label="Local times">
      {CITIES.map((c, i) => {
        const time = now
          ? new Intl.DateTimeFormat('en-US', { timeZone: c.tz, hour: 'numeric', minute: '2-digit', hour12: true }).format(now)
          : '--:--'
        const [hm, ampm] = time.split(' ')
        const diff = now ? (offset(c.tz, now) - home) / 60 : 0
        return (
          <div key={c.tz} className={`clock${i === 0 ? ' clock--home' : ''}`} role="listitem">
            <span className="tech">{c.city}</span>
            <span className="clock__time" suppressHydrationWarning>
              {hm}
              <span className="tech" style={{ marginLeft: 6, fontSize: 11 }}>
                {ampm}
              </span>
            </span>
            {i === 0 ? (
              <span className={`tech clock__open${status?.open ? ' is-open' : ''}`}>{status?.label ?? ' '}</span>
            ) : (
              <span className="tech mute">
                {now ? `${diff > 0 ? '+' : diff < 0 ? '−' : '±'}${Math.abs(diff)} h from Dhaka` : ' '}
              </span>
            )}
          </div>
        )
      })}
    </div>
  )
}
