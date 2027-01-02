import { isBotUserAgent } from '@/app/lib/botUserAgent'
import { campaignFor, platformFor, type Platform } from '@/app/lib/storeLinks'
import {
  cameFrom,
  countryFor,
  languageFor,
  localHourFor,
  osFor,
  referrerHostFor,
  regionFor,
} from '@/app/lib/visitorInfo'

/**
 * Counts a tap on https://www.getlimba.com/go/<slug> as `Bio Link Clicked` in
 * Mixpanel (EU), so a bio link, a comment-to-message link or a per-video link
 * can be compared by taps and not only by installs. iPhone installs never
 * carry a per-link source, so the tap is the one number every link has.
 *
 * - Link-preview bots and crawlers are ignored, so only people count.
 * - Each tap also says, where known, the visitor's country, region, language,
 *   local hour, operating system, the app they came from and where we sent them.
 * - Nothing personal is kept: a random id per tap, no IP (`ip=0`), no cookie,
 *   no city and no full web address.
 *   One person tapping twice counts twice; this is a tap count, not a people
 *   count.
 * - No-op when MIXPANEL_PROJECT_TOKEN is unset (local dev, previews).
 * - Never throws and never waits longer than TIMEOUT_MS: the redirect matters
 *   more than the count.
 */

const MIXPANEL_TRACK_URL = 'https://api-eu.mixpanel.com/track?ip=0'

export const BIO_LINK_CLICKED = 'Bio Link Clicked'

/** Longest the redirect is held back while the tap is reported. */
export const TIMEOUT_MS = 600

const SENT_TO: Record<Platform, string> = {
  ios: 'app_store',
  android: 'google_play',
  other: 'website',
}

/** Event properties for a tap, or null when it should not be counted. Unknown facts are left out. */
export function goLinkClickProperties(
  rawSlug: string,
  headers: Headers,
  now: Date = new Date()
): Record<string, string | number> | null {
  const userAgent = headers.get('user-agent')
  if (isBotUserAgent(userAgent)) return null
  const campaign = campaignFor(rawSlug)
  if (!campaign) return null
  const device = platformFor(userAgent)
  const country = headers.get('x-vercel-ip-country')
  const visitor = {
    // Mixpanel's own names, so its Country and Operating System columns fill in.
    mp_country_code: countryFor(country),
    $os: osFor(userAgent),
    region: regionFor(country, headers.get('x-vercel-ip-country-region')),
    language: languageFor(headers.get('accept-language')),
    local_hour: localHourFor(headers.get('x-vercel-ip-timezone'), now),
  }
  return {
    slug: rawSlug.toLowerCase(),
    campaign: campaign.campaign,
    media_source: campaign.mediaSource,
    source: campaign.source,
    device,
    platform: 'web',
    came_from: cameFrom(userAgent, referrerHostFor(headers.get('referer'))),
    sent_to: SENT_TO[device],
    ...(Object.fromEntries(
      Object.entries(visitor).filter(([, value]) => value !== null)
    ) as Record<string, string | number>),
  }
}

export async function trackGoLinkClick(
  rawSlug: string,
  headers: Headers
): Promise<void> {
  const token = process.env.MIXPANEL_PROJECT_TOKEN
  if (!token) return
  const properties = goLinkClickProperties(rawSlug, headers)
  if (!properties) return
  try {
    const res = await fetch(MIXPANEL_TRACK_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'text/plain' },
      body: JSON.stringify([
        {
          event: BIO_LINK_CLICKED,
          properties: { token, distinct_id: crypto.randomUUID(), ...properties },
        },
      ]),
      cache: 'no-store',
      signal: AbortSignal.timeout(TIMEOUT_MS),
    })
    if (!res.ok) console.error('Mixpanel go-link track failed', res.status)
  } catch (error) {
    console.error('Mixpanel go-link track error', error)
  }
}
