import { Datum } from '@/components/ui'
import { VisitForm } from '@/components/VisitForm'
import { SITE } from '@/lib/site'

export function VisitSection() {
  return (
    <section id="visit" className="sec sec--concrete" data-theme="light" data-level="08" data-level-name="Visit" aria-labelledby="visit-h">
      <div className="wrap">
        <Datum level="08" label="Visit" />
        <div className="grid visit">
          <div className="visit__copy">
            <h2 id="visit-h" className="d-1" data-reveal="lines">
              See it in person
            </h2>
            <p className="t-body mute" data-reveal="fade">
              Walk the site with one of our engineers and see the floor you are thinking about. Pick a building and a time; we
              will call to confirm.
            </p>
            <div className="visit__direct">
              <span className="tech mute">Or call the sales team</span>
              <a className="visit__phone" href={SITE.phone.href}>
                {SITE.phone.display}
              </a>
              <span className="tech mute">{SITE.hours}</span>
            </div>
          </div>
          <div className="visit__form">
            <VisitForm idPrefix="home" />
          </div>
        </div>
      </div>
    </section>
  )
}
