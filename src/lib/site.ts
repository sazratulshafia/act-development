/**
 * Company facts used across the site. Edit here, not in components.
 * Phone is the sales line printed on ACT's own "Flat sale enquiry" banner (Asset/).
 * Email and social links are empty on purpose: the old ones pointed at actdevelopment.com.bd
 * (NXDOMAIN) and dead profiles. Anything left empty is simply not rendered.
 * ponytail: address carried over from the previous site; confirm with ACT.
 */
export const SITE: {
  name: string
  tagline: string
  url: string
  phone: { display: string; href: string; whatsapp: string }
  email: string
  address: string[]
  hours: string
  office: { tz: string; open: number; close: number; closedDay: number }
  social: { label: string; href: string }[]
} = {
  name: 'ACT Development',
  tagline: 'The signature foundation for the future',
  url: process.env.NEXT_PUBLIC_SITE_URL || 'https://actdev.com.bd',
  phone: {
    display: '+880 1713-965744',
    href: 'tel:+8801713965744',
    whatsapp: 'https://wa.me/8801713965744',
  },
  email: '', // e.g. 'info@actdev.com.bd' once ACT confirms the mailbox (their mail runs on Microsoft 365)
  address: ['Plot 14, Road 11, Banani', 'Dhaka 1213, Bangladesh'],
  hours: 'Saturday to Thursday, 9:30 am to 6:30 pm',
  office: { tz: 'Asia/Dhaka', open: 9.5, close: 18.5, closedDay: 5 /* Friday */ },
  social: [], // { label: 'Facebook', href: 'https://facebook.com/…' } once ACT shares the real pages
}

export const NAV = [
  { href: '/projects', label: 'Residences' },
  { href: '/landowners', label: 'Landowners' },
  { href: '/nrb', label: 'Buying from abroad' },
  { href: '/construction-tracker', label: 'Progress' },
  { href: '/about', label: 'About' },
] as const

/** Lift-door label for a destination path. */
export function floorName(pathname: string): string {
  if (pathname === '/') return 'Home'
  if (pathname.startsWith('/projects')) return 'Residences'
  const hit = [...NAV, { href: '/contact', label: 'Contact' }].find((n) => pathname.startsWith(n.href))
  return hit?.label ?? 'ACT'
}
