/**
 * @jest-environment node
 */
import { POST } from '../route'

/**
 * /api/share-event — the beacon behind Routine Share Link Opened and
 * Routine Share Completed on the web. Link-preview bots fetch every shared
 * link, so letting them through would inflate opens. We validate:
 * - bot / missing user agents are ignored (no Mixpanel call)
 * - real browsers are tracked with the right payload and event
 * - the page's per-tab distinct_id is passed through so events join up
 * - unknown events and bad codes are rejected; an unset token is a no-op
 */
const CHROME_UA =
  'Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1'
const SENDER = '3f1c2b4a-1d2e-4f5a-8b9c-0d1e2f3a4b5c'

const TAB_ID = '9b2e7c1a-4d3f-4a6b-9c8d-1e2f3a4b5c6d'
const OPENED = 'Routine Share Link Opened'

function makeRequest(body: unknown, userAgent: string | null = CHROME_UA) {
  const headers: Record<string, string> = { 'Content-Type': 'application/json' }
  if (userAgent !== null) headers['User-Agent'] = userAgent
  return new Request('https://getlimba.com/api/share-event', {
    method: 'POST',
    headers,
    body: typeof body === 'string' ? body : JSON.stringify(body),
  })
}

describe('POST /api/share-event', () => {
  const originalFetch = global.fetch
  const originalToken = process.env.MIXPANEL_PROJECT_TOKEN
  let fetchMock: jest.Mock

  beforeEach(() => {
    process.env.MIXPANEL_PROJECT_TOKEN = 'test-token'
    fetchMock = jest.fn().mockResolvedValue(new Response('1', { status: 200 }))
    global.fetch = fetchMock as unknown as typeof fetch
  })

  afterEach(() => {
    global.fetch = originalFetch
    if (originalToken === undefined) delete process.env.MIXPANEL_PROJECT_TOKEN
    else process.env.MIXPANEL_PROJECT_TOKEN = originalToken
    jest.restoreAllMocks()
  })

  it.each([
    ['WhatsApp', 'WhatsApp/2.23.20.0 A'],
    ['Facebook', 'facebookexternalhit/1.1 (+http://www.facebook.com/externalhit_uatext.php)'],
    ['Twitter', 'Twitterbot/1.0'],
    ['Slack', 'Slackbot-LinkExpanding 1.0 (+https://api.slack.com/robots)'],
    ['Telegram', 'TelegramBot (like TwitterBot)'],
    ['Discord', 'Mozilla/5.0 (compatible; Discordbot/2.0; +https://discordapp.com)'],
    ['Google', 'Mozilla/5.0 (compatible; Googlebot/2.1; +http://www.google.com/bot.html)'],
    ['Bing', 'Mozilla/5.0 (compatible; bingbot/2.0; +http://www.bing.com/bingbot.htm)'],
    ['generic crawler', 'SomeCrawler/1.0'],
    ['generic spider', 'Baiduspider'],
    ['generic preview', 'LinkPreview/3.0'],
  ])('ignores %s', async (_name, ua) => {
    const res = await POST(makeRequest({ event: OPENED, code: 'abc1234', sender_user_id: SENDER }, ua))
    expect(res.status).toBe(204)
    expect(fetchMock).not.toHaveBeenCalled()
  })

  it('ignores a request with no user agent', async () => {
    const res = await POST(makeRequest({ event: OPENED, code: 'abc1234' }, null))
    expect(res.status).toBe(204)
    expect(fetchMock).not.toHaveBeenCalled()
  })

  it('tracks a real browser open in Mixpanel EU', async () => {
    const res = await POST(makeRequest({ event: OPENED, code: 'abc1234', sender_user_id: SENDER }))
    expect(res.status).toBe(204)
    expect(fetchMock).toHaveBeenCalledTimes(1)

    const [url, init] = fetchMock.mock.calls[0]
    expect(String(url)).toMatch(/^https:\/\/api-eu\.mixpanel\.com\/track/)
    expect(init.method).toBe('POST')
    const [event] = JSON.parse(init.body)
    expect(event.event).toBe('Routine Share Link Opened')
    expect(event.properties).toEqual({
      token: 'test-token',
      distinct_id: expect.stringMatching(/^[0-9a-f-]{36}$/),
      code: 'abc1234',
      platform: 'web',
      sender_user_id: SENDER,
      shared_by: 'limba_user',
      device: 'ios',
      came_from: 'direct',
      $os: 'iOS',
    })
  })

  const sentProperties = async (body: Record<string, unknown>, headers: Record<string, string> = {}, ua = CHROME_UA) => {
    const request = makeRequest({ event: OPENED, code: 'JoX8jJ9', ...body }, ua)
    Object.entries(headers).forEach(([k, v]) => request.headers.set(k, v))
    expect((await POST(request)).status).toBe(204)
    return JSON.parse(fetchMock.mock.calls.at(-1)[1].body)[0].properties
  }

  it("names our own characters' routines, their length and the country", async () => {
    expect(await sentProperties({ moves: 5, minutes: 4 }, { 'x-vercel-ip-country': 'US' })).toMatchObject({
      shared_by: 'tracy',
      routine: 'hips',
      moves: 5,
      minutes: 4,
      mp_country_code: 'US',
    })
  })

  it("calls a real person limba_user and never sends their name", async () => {
    const sent = await sentProperties({ code: 'abc1234', sender_name: 'Mary', character: 'Mary' })
    expect(JSON.stringify(sent)).not.toContain('Mary')
    expect(sent.shared_by).toBe('limba_user')
    expect(sent).not.toHaveProperty('routine')
  })

  it.each([
    ['Instagram app', `${CHROME_UA} Instagram 350.0`, null, 'instagram'],
    ['Facebook app', `${CHROME_UA} [FBAN/FBIOS;FBAV/480]`, null, 'facebook'],
    ['Instagram link', CHROME_UA, 'l.instagram.com', 'instagram'],
    ['another site', CHROME_UA, 'example.com', 'other_website'],
    ['a lookalike', CHROME_UA, 'notinstagram.com', 'other_website'],
    ['nothing', CHROME_UA, null, 'direct'],
  ])('says where a tap came from: %s', async (_name, ua, host, expected) => {
    expect((await sentProperties({ referrer_host: host }, {}, ua)).came_from).toBe(expected)
  })

  it('passes on the move and store details', async () => {
    expect(await sentProperties({ event: 'Web Routine Share Stopped', move_number: 3, move_name: 'Bridge' })).toMatchObject({
      move_number: 3,
      move_name: 'Bridge',
    })
    expect(
      await sentProperties({ event: 'Web Routine Share Store Clicked', store: 'app_store', placement: 'finish_screen' })
    ).toMatchObject({ store: 'app_store', placement: 'finish_screen' })
  })

  it('leaves out details that make no sense', async () => {
    const sent = await sentProperties(
      { moves: -1, minutes: '4', move_number: 9999, move_name: 7, store: 'Elsewhere', placement: '<b>' },
      { 'x-vercel-ip-country': 'somewhere' }
    )
    for (const key of ['moves', 'minutes', 'move_number', 'move_name', 'store', 'placement', 'mp_country_code']) {
      expect(sent).not.toHaveProperty(key)
    }
  })

  it('uses a fresh distinct_id per request when the page sends none', async () => {
    await POST(makeRequest({ event: OPENED, code: 'abc1234' }))
    await POST(makeRequest({ event: OPENED, code: 'abc1234' }))
    const ids = fetchMock.mock.calls.map(
      ([, init]) => JSON.parse(init.body)[0].properties.distinct_id
    )
    expect(ids[0]).not.toBe(ids[1])
  })

  it('passes the per-tab distinct_id through so open and completion join up', async () => {
    await POST(makeRequest({ event: OPENED, code: 'abc1234', distinct_id: TAB_ID }))
    await POST(makeRequest({ event: 'Routine Share Completed', code: 'abc1234', distinct_id: TAB_ID, sender_user_id: SENDER }))
    const sent = fetchMock.mock.calls.map(([, init]) => JSON.parse(init.body)[0])
    expect(sent.map((e) => e.event)).toEqual([OPENED, 'Routine Share Completed'])
    expect(sent.map((e) => e.properties.distinct_id)).toEqual([TAB_ID, TAB_ID])
    expect(sent[1].properties).toMatchObject({ code: 'abc1234', platform: 'web', sender_user_id: SENDER })
  })

  it('replaces a distinct_id that is not a uuid', async () => {
    await POST(makeRequest({ event: OPENED, code: 'abc1234', distinct_id: 'me@example.com' }))
    const [, init] = fetchMock.mock.calls[0]
    const id = JSON.parse(init.body)[0].properties.distinct_id
    expect(id).not.toBe('me@example.com')
    expect(id).toMatch(/^[0-9a-f-]{36}$/)
  })

  it.each([['routine_shared'], ['$identify'], [undefined], [42]])('rejects event %p', async (event) => {
    const res = await POST(makeRequest({ event, code: 'abc1234' }))
    expect(res.status).toBe(400)
    expect(fetchMock).not.toHaveBeenCalled()
  })

  it('drops a sender id that is not a uuid', async () => {
    await POST(makeRequest({ event: OPENED, code: 'abc1234', sender_user_id: 'not-a-uuid' }))
    const [, init] = fetchMock.mock.calls[0]
    expect(JSON.parse(init.body)[0].properties.sender_user_id).toBeNull()
  })

  it.each([['abc123'], ['abc-1234'], [42], [undefined]])(
    'rejects code %p',
    async (code) => {
      const res = await POST(makeRequest({ event: OPENED, code }))
      expect(res.status).toBe(400)
      expect(fetchMock).not.toHaveBeenCalled()
    }
  )

  it('rejects a body that is not JSON', async () => {
    const res = await POST(makeRequest('not json'))
    expect(res.status).toBe(400)
    expect(fetchMock).not.toHaveBeenCalled()
  })

  it('is a no-op when the Mixpanel token is unset', async () => {
    delete process.env.MIXPANEL_PROJECT_TOKEN
    const res = await POST(makeRequest({ event: OPENED, code: 'abc1234' }))
    expect(res.status).toBe(204)
    expect(fetchMock).not.toHaveBeenCalled()
  })

  it('still answers 204 when Mixpanel is down', async () => {
    jest.spyOn(console, 'error').mockImplementation(() => {})
    fetchMock.mockRejectedValueOnce(new Error('network'))
    const res = await POST(makeRequest({ event: OPENED, code: 'abc1234' }))
    expect(res.status).toBe(204)
  })
})
