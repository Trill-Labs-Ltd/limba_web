import { isBotUserAgent } from '@/app/lib/botUserAgent'
import { APP_STORE_URL } from '@/app/components/ui/DownloadButtons'

/**
 * Smart store links: https://www.getlimba.com/go/<slug>.
 *
 * One lowercase link for bios and posts:
 * - Android goes through our AppsFlyer OneLink, which forwards to Google Play
 *   with `pid`/`c` in the install referrer. The app reads AppsFlyer's media
 *   source on first launch and registers it as Mixpanel's `traffic_source`
 *   (limba_mobile src/analytics/appsflyerAttribution.ts).
 * - iPhone goes straight to the App Store campaign link so App Store Connect
 *   counts `ct`. OneLink ignores `af_ios_url` and would drop pt/ct, and
 *   AppsFlyer can rarely match an iOS web click to an install anyway.
 * - Desktops and link-preview bots land on the homepage.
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

/**
 * App Store custom product page "Mobility after 60" (its `ppid`). Only shows
 * once Apple has approved the page.
 */
export const MOBILITY_PRODUCT_PAGE_ID = '48a84120-cd57-41a4-95b3-4823cc44218c'

/** AppsFlyer OneLink template (AppsFlyer → Engage → OneLink Management). */
export const ONELINK_URL = 'https://limba.onelink.me/B1YQ'

export interface Campaign {
  /**
   * AppsFlyer media source (`pid`). Becomes Mixpanel's `traffic_source`, so
   * keep it lowercase snake_case, e.g. tracy_facebook.
   */
  mediaSource: string
  /** utm_source on the homepage, e.g. facebook. */
  source: string
  /** AppsFlyer `af_channel` and utm_medium, e.g. social. */
  medium: string
  /**
   * AppsFlyer `c` (Mixpanel's `af_campaign`), utm_campaign and App Store `ct`
   * (max 40 characters). Says who, where and which spot, e.g.
   * tracy_instagram_bio_link. It must name the platform: `ct` is all App Store
   * Connect shows for iPhone, so a shared name would merge Facebook and
   * Instagram.
   */
  campaign: string
  /** App Store custom product page (`ppid`) for iPhone. Default page if unset. */
  productPageId?: string
}

/** A character's bio link. Their audience is older, so iPhone gets Mobility after 60. */
function persona(name: string, source: string, medium = 'social'): Campaign {
  return {
    mediaSource: `${name}_${source}`,
    source,
    medium,
    campaign: `${name}_${source}_bio_link`,
    productPageId: MOBILITY_PRODUCT_PAGE_ID,
  }
}

/**
 * Named links. Add a row to give a link a proper source; any other slug still
 * works and is tracked as media source getlimba_go, campaign = slug.
 */
export const CAMPAIGNS: Record<string, Campaign> = {
  tracy: persona('tracy', 'facebook'),
  'tracy-ig': persona('tracy', 'instagram'),
  'tracy-tiktok': persona('tracy', 'tiktok'),
  amanda: persona('amanda', 'facebook'),
  'amanda-ig': persona('amanda', 'instagram'),
  'amanda-tiktok': persona('amanda', 'tiktok'),
  denise: persona('denise', 'facebook'),
  'denise-ig': persona('denise', 'instagram'),
}

const SLUG_RE = /^[a-z0-9][a-z0-9_-]{0,39}$/

/** Looks up a slug, case-insensitively. Null for anything that isn't a slug. */
export function campaignFor(rawSlug: string): Campaign | null {
  const slug = rawSlug.toLowerCase()
  if (!SLUG_RE.test(slug)) return null
  if (Object.prototype.hasOwnProperty.call(CAMPAIGNS, slug)) {
    return CAMPAIGNS[slug]
  }
  return {
    mediaSource: 'getlimba_go',
    source: 'go',
    medium: 'link',
    campaign: slug.replace(/-/g, '_'),
  }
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
  if (c.productPageId) params.set('ppid', c.productPageId)
  return `https://apps.apple.com/app/apple-store/id${APP_STORE_ID}?${params}`
}

/**
 * OneLink click URL. AppsFlyer records the click and redirects Android to
 * Google Play with `pid`/`c` in the install referrer.
 */
export function oneLinkUrl(c: Campaign): string {
  const params = new URLSearchParams({
    pid: c.mediaSource,
    c: c.campaign,
    af_channel: c.medium,
  })
  return `${ONELINK_URL}?${params}`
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
      return oneLinkUrl(campaign)
    default:
      return webUrl(campaign, origin)
  }
}
