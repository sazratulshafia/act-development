import type { MetadataRoute } from 'next'

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: 'ACT Development',
    short_name: 'ACT',
    description: 'Homes in Gulshan, Baridhara, Uttara and Bashundhara, Dhaka.',
    start_url: '/',
    display: 'standalone',
    background_color: '#131416',
    theme_color: '#131416',
    icons: [
      { src: '/favicon.ico', sizes: 'any', type: 'image/x-icon' },
      { src: '/images/brand/act-favicon.png', sizes: '192x192', type: 'image/png' },
      { src: '/images/brand/act-favicon.png', sizes: '512x512', type: 'image/png' },
    ],
  }
}
