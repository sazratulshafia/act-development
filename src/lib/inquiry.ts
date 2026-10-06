/** Field names match what /api/inquiries reads. Extra context goes into `message`. */
export type InquiryPayload = {
  fullName: string
  phone: string
  email?: string
  inquiryType: 'buyer_inquiry' | 'landowner_proposal' | 'nrb_consultation' | 'schedule_visit' | 'brochure_download'
  projectId?: string
  preferredTimeSlot?: string
  isNrb?: boolean
  countryOfResidence?: string
  landLocation?: string
  landSizeKatha?: string
  roadWidthFeet?: string
  message?: string
}

export type InquiryResult = { ok: true; reference: string } | { ok: false; error: string }

export async function sendInquiry(payload: InquiryPayload): Promise<InquiryResult> {
  try {
    const res = await fetch('/api/inquiries', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    })
    const data = await res.json().catch(() => ({}))
    if (!res.ok) return { ok: false, error: data.error ?? 'We could not send that. Please try again or call us.' }
    return { ok: true, reference: data?.data?.referenceId ?? '' }
  } catch {
    return { ok: false, error: 'No connection. Check your internet and try again, or call us.' }
  }
}

/** Joins labelled lines for the free-text message field, skipping empty values. */
export const lines = (pairs: Record<string, string | undefined>) =>
  Object.entries(pairs)
    .filter(([, v]) => v && v.trim())
    .map(([k, v]) => `${k}: ${v}`)
    .join('\n')

/** At least 7 digits; accepts +, spaces and dashes. */
export const validPhone = (p: string) => p.replace(/\D/g, '').length >= 7
