import { ProgressTower } from '@/components/ProgressTower'
import { ArrowLink, Datum } from '@/components/ui'
import { PROJECTS_DATA } from '@/data/mockData'

const FIGS = [
  { n: 4500, unit: 'psi', note: 'Minimum concrete strength. Every batch is crush-tested before it goes into the frame.' },
  { n: 2, unit: 'Seismic zone', note: 'Designed for Dhaka’s zone under the Bangladesh National Building Code.' },
  { n: 72.5, unit: 'Grade steel', note: 'Deformed reinforcing bars throughout columns, beams and slabs.', decimals: 1 },
  { n: 10, unit: 'Years', note: 'Structural cover after handover: frame, foundation and basement waterproofing.' },
]

/** The part you never see: the frame, the numbers behind it, and progress from site. */
export function Structure() {
  return (
    <section className="sec formwork" data-theme="dark" data-level="04" data-level-name="Structure" aria-labelledby="struct-title">
      <div className="wrap">
        <Datum level="04" label="Structure" />
        <div className="shead">
          <h2 id="struct-title" className="d-1 shead__title" data-reveal="lines">
            The part you will never see
          </h2>
          <p className="t-lead shead__aside mute" data-reveal="fade">
            Foundations, columns and slabs are where buildings in Dhaka differ most. This is what goes into ours.
          </p>
        </div>

        <div className="figs">
          {FIGS.map((f) => (
            <div key={f.unit} className="fig" data-reveal="fade">
              <p className="fig__num" aria-label={`${f.n} ${f.unit}`}>
                <span data-count={f.n} data-decimals={f.decimals ?? 0} aria-hidden>
                  {f.n.toLocaleString('en-US', { minimumFractionDigits: f.decimals ?? 0 })}
                </span>
                <span className="fig__unit" aria-hidden>
                  {f.unit}
                </span>
              </p>
              <p className="t-small mute">{f.note}</p>
            </div>
          ))}
        </div>

        <div className="site">
          <div className="site__head">
            <div>
              <p className="tech mute">From site, this month</p>
              <h3 className="d-2" style={{ marginTop: 14 }} data-reveal="lines">
                Storey by storey
              </h3>
            </div>
            <ArrowLink href="/construction-tracker">Open the construction tracker</ArrowLink>
          </div>
          <div className="towers">
            {PROJECTS_DATA.map((p) => (
              <ProgressTower key={p.slug} project={p} />
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}
