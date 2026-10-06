import { EmiCalculator } from '@/components/EmiCalculator'
import { ArrowLink, Datum } from '@/components/ui'

export function Payments() {
  return (
    <section className="sec sec--plaster" data-theme="light" data-level="07" data-level-name="Payments" aria-labelledby="emi-title">
      <div className="wrap">
        <Datum level="07" label="Payments" />
        <div className="grid emi">
          <div className="emi__copy">
            <h2 id="emi-title" className="d-1" data-reveal="lines">
              What would it cost each month?
            </h2>
            <p className="t-body mute" data-reveal="fade">
              Most banks in Bangladesh finance up to 70% of an apartment. Move the sliders for a first figure, then talk to us:
              we work with the main home-loan lenders and can introduce you.
            </p>
            <ArrowLink href="/contact">Ask about home loans</ArrowLink>
          </div>
          <EmiCalculator />
        </div>
      </div>
    </section>
  )
}
