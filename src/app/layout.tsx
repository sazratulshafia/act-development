import type { Metadata, Viewport } from 'next'
import { Geist, Oranienbaum, Trispace } from 'next/font/google'
import type { ReactNode } from 'react'

import { Doors } from '@/components/Doors'
import { Footer } from '@/components/Footer'
import { Lift } from '@/components/Lift'
import { Reveals } from '@/components/motion'
import { Nav } from '@/components/Nav'
import { SmoothScroll } from '@/components/SmoothScroll'
import { Cursor } from '@/components/ui'
import { VisitProvider } from '@/components/Visit'
import { SITE } from '@/lib/site'

import 'lenis/dist/lenis.css'
import './globals.css'

/**
 * Type, all from the Awwwards free-fonts collection, self-hosted by next/font:
 * Oranienbaum — tall, condensed, high-contrast: the towers' proportion.
 * Geist — the reading face. Trispace (narrow) — levels, specs and labels.
 */
const display = Oranienbaum({ weight: '400', subsets: ['latin'], variable: '--font-display', display: 'swap' })
const text = Geist({ subsets: ['latin'], variable: '--font-text', display: 'swap' })
const tech = Trispace({ subsets: ['latin'], axes: ['wdth'], variable: '--font-tech', display: 'swap' })

export const metadata: Metadata = {
  metadataBase: new URL(SITE.url),
  title: {
    default: 'ACT Development | Homes in Gulshan, Baridhara, Uttara and Bashundhara',
    template: '%s | ACT Development',
  },
  description:
    'ACT Development builds apartments and penthouses in Gulshan, Baridhara, Uttara and Bashundhara, Dhaka, with its own engineers on site from the first pile to handover.',
  keywords: [
    'ACT Development',
    'apartment Dhaka',
    'flat in Gulshan 2',
    'flat in Baridhara',
    'flat in Uttara',
    'flat in Bashundhara R/A',
    'penthouse Dhaka',
    'landowner joint venture Dhaka',
    'NRB property Dhaka',
  ],
  alternates: { canonical: '/' },
  robots:
    process.env.NEXT_PUBLIC_NOINDEX === '1'
      ? { index: false, follow: false }
      : { index: true, follow: true, googleBot: { index: true, follow: true, 'max-image-preview': 'large' } },
  openGraph: {
    title: 'ACT Development | The signature foundation for the future',
    description: 'Apartments and penthouses in Gulshan, Baridhara, Uttara and Bashundhara, Dhaka.',
    url: SITE.url,
    siteName: SITE.name,
    images: [{ url: '/images/brand/act-og-1200x630.png', width: 1200, height: 630, alt: 'ACT Development' }],
    locale: 'en_BD',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'ACT Development',
    description: 'Apartments and penthouses in Gulshan, Baridhara, Uttara and Bashundhara, Dhaka.',
    images: ['/images/brand/act-og-1200x630.png'],
  },
  icons: { icon: '/favicon.ico', apple: '/images/brand/act-favicon.png' },
}

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  themeColor: '#131416',
}

const jsonLd = {
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': 'RealEstateAgent',
      '@id': `${SITE.url}/#organization`,
      name: SITE.name,
      url: SITE.url,
      logo: `${SITE.url}/images/brand/act-logo.svg`,
      image: `${SITE.url}/images/brand/act-og-1200x630.png`,
      slogan: SITE.tagline,
      telephone: SITE.phone.href.replace('tel:', ''),
      ...(SITE.email ? { email: SITE.email } : {}),
      address: {
        '@type': 'PostalAddress',
        streetAddress: SITE.address[0],
        addressLocality: 'Dhaka',
        addressCountry: 'BD',
      },
      areaServed: ['Gulshan 2', 'Baridhara', 'Uttara', 'Bashundhara R/A'].map((name) => ({
        '@type': 'AdministrativeArea',
        name: `${name}, Dhaka`,
      })),
      ...(SITE.social.length ? { sameAs: SITE.social.map((s) => s.href) } : {}),
    },
    {
      '@type': 'WebSite',
      '@id': `${SITE.url}/#website`,
      url: SITE.url,
      name: SITE.name,
      publisher: { '@id': `${SITE.url}/#organization` },
    },
  ],
}

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" className={`${display.variable} ${text.variable} ${tech.variable}`} suppressHydrationWarning>
      <body>
        {/* Marks JS as available before first paint so intro elements can start hidden. */}
        <script dangerouslySetInnerHTML={{ __html: "document.documentElement.classList.add('js')" }} />
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
        <a className="skip" href="#main">
          Skip to content
        </a>
        <SmoothScroll>
          <VisitProvider>
            <Nav />
            <main id="main">{children}</main>
            <Footer />
            <Lift />
            <Doors />
          </VisitProvider>
        </SmoothScroll>
        <Cursor />
        <Reveals />
      </body>
    </html>
  )
}
