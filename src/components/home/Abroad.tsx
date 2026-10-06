import Image from 'next/image'

import { Button, Datum } from '@/components/ui'
import { WorldClock } from '@/components/WorldClock'

const PROMISES = [
  {
    title: 'Pay through the bank',
    body: 'Send instalments from your account abroad through formal banking channels. We give you the paperwork your bank and Bangladesh Bank ask for.',
  },
  {
    title: 'Sign from where you live',
    body: 'Power of attorney is attested at your local Bangladesh embassy or high commission. We send the draft and check it before you sign.',
  },
  {
    title: 'Watch it rise every month',
    body: 'A video update of your floor and your unit, plus photographs of every slab we cast. Ask for a live walkthrough any time.',
  },
]

/** NRB buyers: the clock, then the three things that make buying from abroad work. */
export function Abroad() {
  return (
    <section className="sec abroad" data-theme="dark" data-level="06" data-level-name="From abroad" aria-labelledby="abroad-title">
      <div className="abroad__bg" data-parallax="0.08">
        <Image src="/images/projects/act-sovereign.jpg" alt="" fill sizes="100vw" />
      </div>
      <div className="abroad__veil" />
      <div className="wrap abroad__inner">
        <Datum level="06" label="From abroad" />
        <div className="shead">
          <h2 id="abroad-title" className="d-1 shead__title" data-reveal="lines">
            Buying from London, Dubai or New York
          </h2>
          <p className="t-lead shead__aside" style={{ color: 'rgb(232 231 227 / 0.8)' }} data-reveal="fade">
            Many of our buyers live abroad and first walk through their home at handover. Here is how that works.
          </p>
        </div>

        <WorldClock />

        <div className="glass">
          {PROMISES.map((p, i) => (
            <div key={p.title} className="glass__card" data-reveal="fade" data-delay={i * 0.08}>
              <h3 className="d-3">{p.title}</h3>
              <p>{p.body}</p>
            </div>
          ))}
        </div>

        <div className="abroad__foot">
          <p className="tech mute">Video calls at a time that suits your time zone</p>
          <Button href="/nrb" variant="signal">
            Plan a video call
          </Button>
        </div>
      </div>
    </section>
  )
}
