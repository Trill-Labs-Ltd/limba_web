/**
 * @jest-environment node
 */
import {
  GO_LINK_CLICKED,
  goLinkClickProperties,
  trackGoLinkClick,
} from '@/app/lib/goLinkEvents'

/**
 * go_link_clicked: one event per tap on /go/<slug> by a person.
 * - bots and link previews are never counted
 * - the event names the link, its campaign and the device, and nothing personal
 * - an unset token, a Mixpanel error or a timeout never throws
 */
const IPHONE_IG =
  'Mozilla/5.0 (iPhone; CPU iPhone OS 18_1 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Mobile/22B83 Instagram 360.0.0'
const ANDROID_FB =
  'Mozilla/5.0 (Linux; Android 14; Pixel 8; wv) AppleWebKit/537.36 (KHTML, like Gecko) Version/4.0 Chrome/130.0 Mobile Safari/537.36 [FB_IAB/FB4A;FBAV/490.0.0;]'
const FB_CRAWLER =
  'facebookexternalhit/1.1 (+http://www.facebook.com/externalhit_uatext.php)'

describe('goLinkClickProperties', () => {
  it('names a persona link, its campaign and the device', () => {
    expect(goLinkClickProperties('Tracy-IG', IPHONE_IG)).toEqual({
      slug: 'tracy-ig',
      campaign: 'tracy_instagram_bio_link',
      media_source: 'tracy_instagram',
      source: 'instagram',
      device: 'ios',
      platform: 'web',
    })
  })

  it('counts a per-video link under its own campaign', () => {
    expect(goLinkClickProperties('tracy-63-dm', ANDROID_FB)).toMatchObject({
      slug: 'tracy-63-dm',
      campaign: 'tracy_63_dm',
      media_source: 'getlimba_go',
      device: 'android',
    })
  })

  it('ignores bots, missing user agents and junk slugs', () => {
    expect(goLinkClickProperties('tracy', FB_CRAWLER)).toBeNull()
    expect(goLinkClickProperties('tracy', null)).toBeNull()
    expect(goLinkClickProperties('../etc', IPHONE_IG)).toBeNull()
  })
})

describe('trackGoLinkClick', () => {
  const originalFetch = global.fetch
  const originalToken = process.env.MIXPANEL_PROJECT_TOKEN
  let fetchMock: jest.Mock

  beforeEach(() => {
    process.env.MIXPANEL_PROJECT_TOKEN = 'test-token'
    fetchMock = jest.fn().mockResolvedValue(new Response('1', { status: 200 }))
    global.fetch = fetchMock as unknown as typeof fetch
    jest.spyOn(console, 'error').mockImplementation(() => {})
  })

  afterEach(() => {
    global.fetch = originalFetch
    if (originalToken === undefined) delete process.env.MIXPANEL_PROJECT_TOKEN
    else process.env.MIXPANEL_PROJECT_TOKEN = originalToken
    jest.restoreAllMocks()
  })

  it('sends one event with a random id and no IP lookup', async () => {
    await trackGoLinkClick('amanda-ig', IPHONE_IG)
    expect(fetchMock).toHaveBeenCalledTimes(1)
    const [url, init] = fetchMock.mock.calls[0]
    expect(url).toBe('https://api-eu.mixpanel.com/track?ip=0')
    const [event] = JSON.parse(init.body)
    expect(event.event).toBe(GO_LINK_CLICKED)
    expect(event.properties).toMatchObject({
      token: 'test-token',
      slug: 'amanda-ig',
      media_source: 'amanda_instagram',
      device: 'ios',
    })
    expect(event.properties.distinct_id).toMatch(/^[0-9a-f-]{36}$/)
    expect(init.signal).toBeInstanceOf(AbortSignal)
  })

  it('gives every tap its own id', async () => {
    await trackGoLinkClick('tracy', IPHONE_IG)
    await trackGoLinkClick('tracy', IPHONE_IG)
    const ids = fetchMock.mock.calls.map(
      ([, init]) => JSON.parse(init.body)[0].properties.distinct_id
    )
    expect(ids[0]).not.toBe(ids[1])
  })

  it('does not call Mixpanel for bots or without a token', async () => {
    await trackGoLinkClick('tracy', FB_CRAWLER)
    delete process.env.MIXPANEL_PROJECT_TOKEN
    await trackGoLinkClick('tracy', IPHONE_IG)
    expect(fetchMock).not.toHaveBeenCalled()
  })

  it('never throws when Mixpanel fails or times out', async () => {
    fetchMock.mockResolvedValueOnce(new Response('0', { status: 500 }))
    await expect(trackGoLinkClick('tracy', IPHONE_IG)).resolves.toBeUndefined()
    fetchMock.mockRejectedValueOnce(new DOMException('timed out', 'TimeoutError'))
    await expect(trackGoLinkClick('tracy', IPHONE_IG)).resolves.toBeUndefined()
  })
})
