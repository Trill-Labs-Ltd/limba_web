import { isBotUserAgent } from '@/app/lib/botUserAgent'
import {
  APP_STORE_URL,
  PLAY_STORE_URL,
} from '@/app/components/ui/DownloadButtons'

/**
 * Smart store links: https://www.getlimba.com/go/<slug>.
 *
 * One lowercase link for bios and posts. iPhones go to the App Store with an
 * App Store Connect campaign token, Androids go to Google Play with UTM tags in
 * `referrer` (Play Console → Store performance → Traffic sources → Tracked
 * channels (UTM)), and everyone else lands on the homepage.
 *
 * Why it exists: the Play package ID is `com.trillLabs.limba` and Play IDs are
 * case-sensitive. Facebook and phone address bars lowercase pasted links, and
 * `com.trilllabs.limba` is a 404. This path has no capitals to lose; the
 * capital L only ever travels in our redirect's Location header.
 */

const APP_STORE_ID = '6756675956'

/**
 * App Store Connect provider token (`pt`). Not a secret: it is in every
 * campaign link we hand out. APPLE_PROVIDER_TOKEN overrides it if it changes.
 */
export const APPLE_PROVIDER_TOKEN = '128361168'

export interface Campaign {
  /** utm_source on Play, e.g. facebook. */
  source: string
  /** utm_medium on Play, e.g. social. */
  medium: string
  /** utm_campaign on Play and `ct` on the App Store (max 40 characters). */
  campaign: string
}

/**
 * Named links. Add a row to give a link a proper source/medium; any other slug
 * still works and is tracked as campaign = slug, source = go.
 */
export const CAMPAIGNS: Record<string, Campaign> = {
  tracy: { source: 'facebook', medium: 'social', campaign: 'tracy_bio' },
  'tracy-ig': { source: 'instagram', medium: 'social', campaign: 'tracy_bio' },
  'tracy-tiktok': { source: 'tiktok', medium: 'social', campaign: 'tracy_bio' },
  amanda: { source: 'facebook', medium: 'social', campaign: 'amanda_bio' },
  'amanda-ig': { source: 'instagram', medium: 'social', campaign: 'amanda_bio' },
  'amanda-tiktok': { source: 'tiktok', medium: 'social', campaign: 'amanda_bio' },
}

const SLUG_RE = /^[a-z0-9][a-z0-9_-]{0,39}$/

/** Looks up a slug, case-insensitively. Null for anything that isn't a slug. */
export function campaignFor(rawSlug: string): Campaign | null {
  const slug = rawSlug.toLowerCase()
  if (!SLUG_RE.test(slug)) return null
  if (Object.prototype.hasOwnProperty.call(CAMPAIGNS, slug)) {
    return CAMPAIGNS[slug]
  }
  return { source: 'go', medium: 'link', campaign: slug.replace(/-/g, '_') }
}

export type Platform = 'ios' | 'android' | 'other'

export function platformFor(userAgent: string | null | undefined): Platform {
  // Link-preview crawlers (facebookexternalhit, WhatsApp…) must get the
  // homepage, or Facebook would show a Play Store preview card.
  if (isBotUserAgent(userAgent)) return 'other'
  const ua = userAgent ?? ''
  if (/Android/i.test(ua)) return 'android'
  if (/iPhone|iPad|iPod/i.test(ua)) return 'ios'
  return 'other'
}

export function playStoreUrl(c: Campaign): string {
  const referrer = new URLSearchParams({
    utm_source: c.source,
    utm_medium: c.medium,
    utm_campaign: c.campaign,
  }).toString()
  return `${PLAY_STORE_URL}&referrer=${encodeURIComponent(referrer)}`
}

/**
 * App Store campaign link (App Store Connect → Analytics → Acquisition →
 * Campaigns counts it by `ct`). An empty token falls back to the plain listing.
 */
export function appStoreUrl(
  c: Campaign,
  providerToken: string = APPLE_PROVIDER_TOKEN
): string {
  if (!providerToken) return APP_STORE_URL
  const params = new URLSearchParams({
    pt: providerToken,
    ct: c.campaign.slice(0, 40),
    mt: '8',
  })
  return `https://apps.apple.com/app/apple-store/id${APP_STORE_ID}?${params}`
}

/** Homepage with UTM tags, for desktops and link-preview bots. */
export function webUrl(c: Campaign, origin: string): string {
  const url = new URL('/', origin)
  url.searchParams.set('utm_source', c.source)
  url.searchParams.set('utm_medium', c.medium)
  url.searchParams.set('utm_campaign', c.campaign)
  return url.toString()
}

/** Where /go/<slug> sends this visitor. */
export function storeRedirectFor(
  rawSlug: string,
  userAgent: string | null | undefined,
  origin: string,
  appleProviderToken: string = APPLE_PROVIDER_TOKEN
): string {
  const campaign = campaignFor(rawSlug)
  if (!campaign) return new URL('/', origin).toString()
  switch (platformFor(userAgent)) {
    case 'ios':
      return appStoreUrl(campaign, appleProviderToken)
    case 'android':
      return playStoreUrl(campaign)
    default:
      return webUrl(campaign, origin)
  }
}
