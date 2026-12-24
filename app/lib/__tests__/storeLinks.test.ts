import {
  CAMPAIGNS,
  MOBILITY_PRODUCT_PAGE_ID,
  campaignFor,
  oneLinkUrl,
  platformFor,
  storeRedirectFor,
} from '@/app/lib/storeLinks'

const IPHONE_FB =
  'Mozilla/5.0 (iPhone; CPU iPhone OS 18_1 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Mobile/22B83 [FBAN/FBIOS;FBAV/490.0.0]'
const ANDROID_FB =
  'Mozilla/5.0 (Linux; Android 14; Pixel 8; wv) AppleWebKit/537.36 (KHTML, like Gecko) Version/4.0 Chrome/130.0 Mobile Safari/537.36 [FB_IAB/FB4A;FBAV/490.0.0;]'
const DESKTOP =
  'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130 Safari/537.36'
const FB_CRAWLER =
  'facebookexternalhit/1.1 (+http://www.facebook.com/externalhit_uatext.php)'
const ORIGIN = 'https://www.getlimba.com'

describe('storeRedirectFor', () => {
  it.each(Object.keys(CAMPAIGNS))(
    'sends iPhone from /go/%s to Mobility after 60 and keeps the campaign',
    (slug) => {
      const url = new URL(storeRedirectFor(slug, IPHONE_FB, ORIGIN))
      expect(url.searchParams.get('ppid')).toBe(
        '48a84120-cd57-41a4-95b3-4823cc44218c'
      )
      expect(url.searchParams.get('ct')).toBe(CAMPAIGNS[slug].campaign)
      expect(url.searchParams.get('pt')).toBe('128361168')
    }
  )

  it('leaves other links on the default App Store page', () => {
    const url = new URL(storeRedirectFor('newsletter', IPHONE_FB, ORIGIN))
    expect(url.searchParams.has('ppid')).toBe(false)
  })

  it('sends Android through OneLink with the persona as media source', () => {
    const url = new URL(storeRedirectFor('tracy', ANDROID_FB, ORIGIN))
    expect(url.origin + url.pathname).toBe('https://limba.onelink.me/B1YQ')
    expect(url.searchParams.get('pid')).toBe('tracy_facebook')
    expect(url.searchParams.get('c')).toBe('tracy_facebook_bio_link')
    expect(url.searchParams.get('af_channel')).toBe('social')
    expect(url.searchParams.has('af_ios_url')).toBe(false)
  })

  it('treats a slug in capitals the same', () => {
    const url = new URL(storeRedirectFor('TRACY', ANDROID_FB, ORIGIN))
    expect(url.searchParams.get('pid')).toBe('tracy_facebook')
  })

  it('sends iPhone straight to the App Store campaign link', () => {
    const url = new URL(storeRedirectFor('tracy', IPHONE_FB, ORIGIN))
    expect(url.host).toBe('apps.apple.com')
    expect(url.pathname).toBe('/app/apple-store/id6756675956')
    expect(url.searchParams.get('pt')).toBe('128361168')
    expect(url.searchParams.get('ct')).toBe('tracy_facebook_bio_link')
    expect(url.searchParams.get('mt')).toBe('8')
  })

  it('falls back to the plain App Store listing with an empty token', () => {
    expect(storeRedirectFor('tracy', IPHONE_FB, ORIGIN, '')).toBe(
      'https://apps.apple.com/us/app/limba-stretch-flexibility/id6756675956'
    )
  })

  it('sends desktops and link-preview bots to the tagged homepage', () => {
    for (const ua of [DESKTOP, FB_CRAWLER, null]) {
      const url = new URL(storeRedirectFor('tracy-ig', ua, ORIGIN))
      expect(url.origin).toBe(ORIGIN)
      expect(url.pathname).toBe('/')
      expect(url.searchParams.get('utm_source')).toBe('instagram')
    }
  })

  it('sends junk slugs to the plain homepage', () => {
    expect(storeRedirectFor('../etc', ANDROID_FB, ORIGIN)).toBe(`${ORIGIN}/`)
    expect(storeRedirectFor('__proto__', ANDROID_FB, ORIGIN)).toBe(
      `${ORIGIN}/`
    )
  })
})

describe('campaignFor', () => {
  it('gives each persona link its own media source', () => {
    expect(campaignFor('amanda-tiktok')).toEqual({
      mediaSource: 'amanda_tiktok',
      source: 'tiktok',
      medium: 'social',
      campaign: 'amanda_tiktok_bio_link',
      productPageId: MOBILITY_PRODUCT_PAGE_ID,
    })
  })

  it('names Denise by persona and platform', () => {
    expect(campaignFor('denise')).toMatchObject({
      mediaSource: 'denise_facebook',
      campaign: 'denise_facebook_bio_link',
    })
    expect(campaignFor('Denise-IG')).toMatchObject({
      mediaSource: 'denise_instagram',
      campaign: 'denise_instagram_bio_link',
    })
  })

  it('gives every named link its own campaign that fits App Store ct', () => {
    const names = Object.values(CAMPAIGNS).map((c) => c.campaign)
    expect(new Set(names).size).toBe(names.length)
    for (const name of names) expect(name.length).toBeLessThanOrEqual(40)
  })

  it('tracks unknown slugs as their own campaign', () => {
    expect(campaignFor('fb-28')).toEqual({
      mediaSource: 'getlimba_go',
      source: 'go',
      medium: 'link',
      campaign: 'fb_28',
    })
  })

  it('does not resolve prototype members as named campaigns', () => {
    expect(campaignFor('constructor')?.mediaSource).toBe('getlimba_go')
  })
})

describe('platformFor', () => {
  it('reads iPhone, Android and desktop', () => {
    expect(platformFor(IPHONE_FB)).toBe('ios')
    expect(platformFor(ANDROID_FB)).toBe('android')
    expect(platformFor(DESKTOP)).toBe('other')
  })
})

describe('oneLinkUrl', () => {
  it('carries media source, campaign and channel', () => {
    expect(
      oneLinkUrl({ mediaSource: 'x', source: 's', medium: 'm', campaign: 'c' })
    ).toBe('https://limba.onelink.me/B1YQ?pid=x&c=c&af_channel=m')
  })
})
