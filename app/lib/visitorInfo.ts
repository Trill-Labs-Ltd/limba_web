import { platformFor } from '@/app/lib/storeLinks'

/** Broad, anonymous facts about a web visitor for analytics. Nothing here identifies a person. */

/** Mixpanel's own name for the operating system column. */
export function osFor(userAgent: string | null | undefined): string | null {
  const platform = platformFor(userAgent)
  if (platform === 'ios') return 'iOS'
  if (platform === 'android') return 'Android'
  const ua = userAgent ?? ''
  if (/Windows/i.test(ua)) return 'Windows'
  if (/Mac OS X|Macintosh/i.test(ua)) return 'Mac OS X'
  return null
}

/** Two-letter country from Vercel's edge, or null. The IP address itself is never read. */
export function countryFor(header: string | null | undefined): string | null {
  return header && /^[A-Z]{2}$/.test(header) && header !== 'XX' ? header : null
}

export type CameFrom = 'instagram' | 'facebook' | 'tiktok' | 'limba_website' | 'other_website' | 'direct'

/**
 * Where the tap came from: the app whose built-in browser this is, else the
 * site that linked here, else `direct` (which includes "the phone didn't say"). Only the category is kept, never the address.
 */
export function cameFrom(userAgent: string | null | undefined, referrerHost: unknown): CameFrom {
  const ua = userAgent ?? ''
  if (/Instagram/i.test(ua)) return 'instagram'
  if (/FBAN|FBAV|FB_IAB/i.test(ua)) return 'facebook'
  if (/musical_ly|BytedanceWebview|TikTok/i.test(ua)) return 'tiktok'
  const host = typeof referrerHost === 'string' ? referrerHost.toLowerCase().slice(0, 253) : ''
  if (!host) return 'direct'
  const on = (domain: string) => host === domain || host.endsWith(`.${domain}`)
  if (on('instagram.com')) return 'instagram'
  if (on('facebook.com') || on('fb.com')) return 'facebook'
  if (on('tiktok.com')) return 'tiktok'
  if (on('getlimba.com')) return 'limba_website'
  return 'other_website'
}

/**
 * Country and region as one code, e.g. `US-CA` or `GB-ENG`, from Vercel's edge.
 * On its own a region code is ambiguous, so it needs a valid country.
 */
export function regionFor(
  countryHeader: string | null | undefined,
  regionHeader: string | null | undefined
): string | null {
  const country = countryFor(countryHeader)
  return country && regionHeader && /^[A-Z0-9]{1,3}$/.test(regionHeader)
    ? `${country}-${regionHeader}`
    : null
}

/** The visitor's first-choice language, e.g. `en-GB` or `pt-BR`. */
export function languageFor(acceptLanguage: string | null | undefined): string | null {
  const first = (acceptLanguage ?? '').split(',')[0].split(';')[0].trim()
  if (!/^[a-z]{2,3}(-[a-z0-9]{2,8})*$/i.test(first) || first.length > 20) return null
  try {
    return Intl.getCanonicalLocales(first)[0] ?? null
  } catch {
    return null
  }
}

/** Hour of the day (0-23) where the visitor is. The time zone itself is not kept. */
export function localHourFor(
  timeZone: string | null | undefined,
  now: Date = new Date()
): number | null {
  if (!timeZone) return null
  try {
    const hour = new Intl.DateTimeFormat('en-GB', { timeZone, hour: '2-digit', hourCycle: 'h23' }).format(now)
    return Number(hour)
  } catch {
    return null
  }
}

/** Host of a Referer header, or null. The path and query are dropped. */
export function referrerHostFor(referer: string | null | undefined): string | null {
  if (!referer) return null
  try {
    return new URL(referer).hostname || null
  } catch {
    return null
  }
}
