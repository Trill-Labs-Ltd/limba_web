import {
  campaignFor,
  platformFor,
  playStoreUrl,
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
  it('sends Android to Play with the case-sensitive ID and UTM referrer', () => {
    const url = new URL(storeRedirectFor('tracy', ANDROID_FB, ORIGIN))
    expect(url.host).toBe('play.google.com')
    expect(url.searchParams.get('id')).toBe('com.trillLabs.limba')
    expect(url.searchParams.get('referrer')).toBe(
      'utm_source=facebook&utm_medium=social&utm_campaign=tracy_bio'
    )
  })

  it('keeps the capital L even when the slug arrives in capitals', () => {
    const url = new URL(storeRedirectFor('TRACY', ANDROID_FB, ORIGIN))
    expect(url.searchParams.get('id')).toBe('com.trillLabs.limba')
    expect(url.searchParams.get('referrer')).toContain('tracy_bio')
  })

  it('sends iPhone to an App Store campaign link when the token is set', () => {
    const url = new URL(storeRedirectFor('tracy', IPHONE_FB, ORIGIN, '123456'))
    expect(url.host).toBe('apps.apple.com')
    expect(url.pathname).toBe('/app/apple-store/id6756675956')
    expect(url.searchParams.get('pt')).toBe('123456')
    expect(url.searchParams.get('ct')).toBe('tracy_bio')
  })

  it('uses the Limba provider token by default', () => {
    const url = new URL(storeRedirectFor('tracy', IPHONE_FB, ORIGIN))
    expect(url.searchParams.get('pt')).toBe('128361168')
    expect(url.searchParams.get('ct')).toBe('tracy_bio')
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
  it('tracks unknown slugs as their own campaign', () => {
    expect(campaignFor('fb-28')).toEqual({
      source: 'go',
      medium: 'link',
      campaign: 'fb_28',
    })
  })

  it('does not resolve prototype members as named campaigns', () => {
    expect(campaignFor('constructor')).toEqual({
      source: 'go',
      medium: 'link',
      campaign: 'constructor',
    })
  })
})

describe('platformFor', () => {
  it('reads iPhone, Android and desktop', () => {
    expect(platformFor(IPHONE_FB)).toBe('ios')
    expect(platformFor(ANDROID_FB)).toBe('android')
    expect(platformFor(DESKTOP)).toBe('other')
  })
})

describe('playStoreUrl', () => {
  it('encodes the referrer so Play keeps all three tags', () => {
    expect(
      playStoreUrl({ source: 'facebook', medium: 'social', campaign: 'x' })
    ).toBe(
      'https://play.google.com/store/apps/details?id=com.trillLabs.limba&referrer=utm_source%3Dfacebook%26utm_medium%3Dsocial%26utm_campaign%3Dx'
    )
  })
})
