import { isBotUserAgent } from '@/app/lib/botUserAgent'
import { campaignFor, platformFor } from '@/app/lib/storeLinks'

/**
 * Counts a tap on https://www.getlimba.com/go/<slug> as `bio_link_clicked` in
 * Mixpanel (EU), so a bio link, a comment-to-message link or a per-video link
 * can be compared by taps and not only by installs. iPhone installs never
 * carry a per-link source, so the tap is the one number every link has.
 *
 * - Link-preview bots and crawlers are ignored, so only people count.
 * - Nothing personal is kept: a random id per tap, no IP (`ip=0`), no cookie.
 *   One person tapping twice counts twice; this is a tap count, not a people
 *   count.
 * - No-op when MIXPANEL_PROJECT_TOKEN is unset (local dev, previews).
 * - Never throws and never waits longer than TIMEOUT_MS: the redirect matters
 *   more than the count.
 */

const MIXPANEL_TRACK_URL = 'https://api-eu.mixpanel.com/track?ip=0'

export const BIO_LINK_CLICKED = 'bio_link_clicked'

/** Longest the redirect is held back while the tap is reported. */
export const TIMEOUT_MS = 600

/** Event properties for a tap, or null when it should not be counted. */
export function goLinkClickProperties(
  rawSlug: string,
  userAgent: string | null | undefined
): Record<string, string> | null {
  if (isBotUserAgent(userAgent)) return null
  const campaign = campaignFor(rawSlug)
  if (!campaign) return null
  return {
    slug: rawSlug.toLowerCase(),
    campaign: campaign.campaign,
    media_source: campaign.mediaSource,
    source: campaign.source,
    device: platformFor(userAgent),
    platform: 'web',
  }
}

export async function trackGoLinkClick(
  rawSlug: string,
  userAgent: string | null | undefined
): Promise<void> {
  const token = process.env.MIXPANEL_PROJECT_TOKEN
  if (!token) return
  const properties = goLinkClickProperties(rawSlug, userAgent)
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
