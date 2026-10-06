import type { Project } from '@/data/mockData'

export const USD_RATE = 120 // BDT per USD, rough planning rate

/** ৳ with lakh/crore digit grouping, e.g. ৳1,25,00,000 */
export const bdt = (n: number) => '৳' + new Intl.NumberFormat('en-IN', { maximumFractionDigits: 0 }).format(Math.round(n))

export const crore = (cr: number) => `৳${cr.toFixed(2)} Cr`

export const usdFromCrore = (cr: number) => `$${((cr * 1e7) / USD_RATE / 1e6).toFixed(2)}M`

export const sft = (n: number) => new Intl.NumberFormat('en-US').format(Math.round(n))

export const STATUS_LABEL: Record<Project['status'], string> = {
  ready: 'Ready to move in',
  ongoing: 'Under construction',
  upcoming: 'Coming soon',
  handed_over: 'Handed over',
}

/** "3B + G + 15 Storied" -> 16 levels above ground (ground + 15). */
export function levelsAboveGround(storied: string): number {
  const m = storied.match(/G\s*\+\s*(\d+)/i)
  return m ? Number(m[1]) + 1 : 8
}
