/**
 * @jest-environment node
 */
import { NextRequest } from 'next/server'
import { GET } from '../route'

/**
 * GET /go/<slug>: the redirect must be the same as before the tap count was
 * added, whether Mixpanel answers, fails or is not configured.
 */
const IPHONE =
  'Mozilla/5.0 (iPhone; CPU iPhone OS 18_1 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Mobile/22B83 Instagram 360.0.0'

function go(slug: string, userAgent: string | null = IPHONE) {
  const headers: Record<string, string> = {}
  if (userAgent !== null) headers['user-agent'] = userAgent
  const request = new NextRequest(`https://www.getlimba.com/go/${slug}`, { headers })
  return GET(request, { params: { slug } })
}

describe('GET /go/<slug>', () => {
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

  it('counts the tap and sends an iPhone to the App Store campaign link', async () => {
    const response = await go('tracy-ig')
    expect(response.status).toBe(302)
    const location = new URL(response.headers.get('location') as string)
    expect(location.host).toBe('apps.apple.com')
    expect(location.searchParams.get('ct')).toBe('tracy_instagram_bio_link')
    expect(response.headers.get('cache-control')).toBe('no-store')
    expect(fetchMock).toHaveBeenCalledTimes(1)
  })

  it('still redirects when Mixpanel is down', async () => {
    fetchMock.mockRejectedValue(new Error('network'))
    const response = await go('tracy-ig')
    expect(response.status).toBe(302)
    expect(new URL(response.headers.get('location') as string).host).toBe('apps.apple.com')
  })

  it('redirects link-preview bots to the homepage without counting them', async () => {
    const response = await go('tracy', 'facebookexternalhit/1.1')
    expect(response.status).toBe(302)
    expect(new URL(response.headers.get('location') as string).pathname).toBe('/')
    expect(fetchMock).not.toHaveBeenCalled()
  })
})
