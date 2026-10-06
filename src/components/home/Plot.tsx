'use client'

import { useState } from 'react'

import { PlotEstimator } from '@/components/PlotEstimator'
import { Button, Datum } from '@/components/ui'

/** Landowners: most buildings start on someone else's land. */
export function Plot() {
  const [v, setV] = useState({ katha: 7.5, road: 30 })

  return (
    <section className="sec sec--concrete" data-theme="light" data-level="03" data-level-name="Your land" aria-labelledby="plot-title">
      <div className="wrap">
        <Datum level="03" label="Your land" />
        <div className="shead">
          <h2 id="plot-title" className="d-1 shead__title" data-reveal="lines">
            What could your land become?
          </h2>
          <div className="shead__aside">
            <p className="t-body" data-reveal="fade">
              Many of our buildings stand on land we develop with the families who own it. You keep half of what we build. Move
              the slider to sketch your plot.
            </p>
            <Button href={`/landowners?katha=${v.katha}&road=${v.road}#proposal`}>Request a feasibility study</Button>
          </div>
        </div>
        <PlotEstimator onChange={setV} />
      </div>
    </section>
  )
}
