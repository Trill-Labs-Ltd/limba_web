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
