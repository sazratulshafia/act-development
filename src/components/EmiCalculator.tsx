'use client'

import { useMemo, useState } from 'react'

import { bdt } from '@/lib/format'

const TENURES = [5, 10, 15, 20, 25]

/** Standard reducing-balance EMI. */
export function emi(principal: number, annualRatePct: number, years: number) {
  const r = annualRatePct / 12 / 100
  const n = years * 12
  if (principal <= 0 || n <= 0) return 0
  if (r === 0) return principal / n
  const f = Math.pow(1 + r, n)
  return (principal * r * f) / (f - 1)
}

function Slider({
  id,
  label,
  value,
  display,
  min,
  max,
  step,
  ticks,
  onChange,
}: {
  id: string
  label: string
  value: number
  display: string
  min: number
  max: number
  step: number
  ticks: [string, string]
  onChange: (v: number) => void
}) {
  return (
    <div className="emi__field">
      <div className="emi__label">
        <label className="tech" htmlFor={id}>
          {label}
        </label>
        <span className="emi__val">{display}</span>
      </div>
      <input
        id={id}
        className="range"
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        style={{ ['--pct' as string]: `${((value - min) / (max - min)) * 100}%` }}
        aria-valuetext={display}
      />
      <div className="emi__ticks tech">
        <span>{ticks[0]}</span>
        <span>{ticks[1]}</span>
      </div>
    </div>
  )
}

export function EmiCalculator() {
  const [price, setPrice] = useState(5) // crore
  const [down, setDown] = useState(30) // %
  const [rate, setRate] = useState(10.5) // % a year
  const [years, setYears] = useState(15)

  const r = useMemo(() => {
    const total = price * 1e7
    const loan = total * (1 - down / 100)
    const monthly = emi(loan, rate, years)
    const repaid = monthly * years * 12
    return { total, loan, monthly, repaid, interest: Math.max(0, repaid - loan), downAmt: total - loan }
  }, [price, down, rate, years])

  return (
    <div className="emi__tool">
      <div className="emi__inputs">
        <Slider
          id="emi-price"
          label="Price of the home"
          value={price}
          display={`৳${price.toFixed(2)} Cr`}
          min={2.5}
          max={25}
          step={0.25}
          ticks={['৳2.5 Cr', '৳25 Cr']}
          onChange={setPrice}
        />
        <Slider
          id="emi-down"
          label={`Down payment · ${down}%`}
          value={down}
          display={bdt(r.downAmt)}
          min={20}
          max={60}
          step={5}
          ticks={['20%', '60%']}
          onChange={setDown}
        />
        <Slider
          id="emi-rate"
          label="Interest a year"
          value={rate}
          display={`${rate.toFixed(2)}%`}
          min={7}
          max={16}
          step={0.25}
          ticks={['7%', '16%']}
          onChange={setRate}
        />
        <fieldset className="emi__field" style={{ border: 0, margin: 0, padding: 0 }}>
          <legend className="tech" style={{ marginBottom: 12 }}>
            Loan term
          </legend>
          <div className="chips">
            {TENURES.map((t) => (
              <button key={t} type="button" className="chip" aria-pressed={years === t} onClick={() => setYears(t)}>
                {t} years
              </button>
            ))}
          </div>
        </fieldset>
      </div>

      <div className="emi__out" aria-live="polite">
        <p className="tech mute">Each month</p>
        <p className="emi__big">{bdt(r.monthly)}</p>
        <dl className="specs">
          <div className="specs__row">
            <dt className="tech">Loan</dt>
            <dd>{bdt(r.loan)}</dd>
          </div>
          <div className="specs__row">
            <dt className="tech">Interest</dt>
            <dd>{bdt(r.interest)}</dd>
          </div>
          <div className="specs__row">
            <dt className="tech">Repaid in total</dt>
            <dd>{bdt(r.repaid)}</dd>
          </div>
        </dl>
        <p className="t-small mute">An estimate. Your bank sets the final rate and how much it will lend, usually up to 70%.</p>
      </div>
    </div>
  )
}
