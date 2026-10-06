import type { Metadata } from 'next'

import { PageHero } from '@/components/PageHero'

import ContactClient from './ContactClient'

export const metadata: Metadata = {
  title: 'Contact',
  description: 'Call, WhatsApp or write to ACT Development about a home, a site visit, your land or buying from abroad.',
  alternates: { canonical: '/contact' },
}

export default function ContactPage() {
  return (
    <>
      <PageHero
        label="Contact"
        title="Talk to us"
        mega
        theme="light"
        lead="About a home, a site visit, your land or buying from abroad. A person answers, usually the same day."
      />
      <ContactClient />
    </>
  )
}
