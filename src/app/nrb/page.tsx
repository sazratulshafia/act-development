import type { Metadata } from 'next'

import { PageHero } from '@/components/PageHero'
import { Button } from '@/components/ui'

import NRBClient from './NRBClient'

export const metadata: Metadata = {
  title: 'Buying from abroad',
  description:
    'For Bangladeshis living abroad: buy an ACT Development home by video, pay through the bank, sign through your embassy and watch it rise every month.',
  alternates: { canonical: '/nrb' },
}

export default function NRBPage() {
  return (
    <>
      <PageHero
        label="Buying from abroad"
        title="Your home in Dhaka, bought from wherever you live"
        lead="For Bangladeshis in the UK, the Gulf, North America and beyond: video calls, bank transfers and a monthly look at your floor."
        image="/images/projects/act-sovereign.jpg"
        alt="A lakeside ACT residence at dusk, a render"
      >
        <Button href="#call">Plan a video call</Button>
      </PageHero>
      <NRBClient />
    </>
  )
}
