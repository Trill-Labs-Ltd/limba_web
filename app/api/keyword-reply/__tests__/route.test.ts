/**
 * @jest-environment node
 */
import { createHmac } from 'crypto'
import { PUBLIC_REPLIES, keywordFromCaption, pickReply, shortcode } from '@/app/lib/keywordReply'
import { POST } from '../route'

/**
 * This route posts publicly as a character, so most tests are about when it
 * must stay silent: unsigned calls, other posts, other comments, repeats.
 */
const SECRET = 'whsec_test'
const iso = (msAgo = 0) => new Date(Date.now() - msAgo).toISOString()
const HOUR = 3600_000

type Json = Record<string, unknown>
let monitors: Json[], comments: Json[], replies: Json[], quota: Json, createStatus: number | 'timeout', readStatus: number
let posted: Json[]

const event = (over: Json & { comment?: Json } = {}): Json => ({
  event: 'comment_received',
  platform: 'instagram',
  profile_username: 'tracy_davis',
  account_id: 'tracy',
  post: { id: 'm1' },
  ...over,
  comment: { id: 'c1', text: 'Hips', parent_id: null, from: { id: 'u1', username: 'ann' }, ...over.comment },
})

function send(body: Json, { secret = SECRET, ageSeconds = 0, signed = true } = {}) {
  const raw = JSON.stringify(body)
  const ts = String(Math.floor(Date.now() / 1000) - ageSeconds)
  const headers: Record<string, string> = { 'Content-Type': 'application/json' }
  if (signed) {
    headers['X-Upload-Post-Timestamp'] = ts
    headers['X-Upload-Post-Signature'] = 'sha256=' + createHmac('sha256', secret).update(`${ts}.${raw}`).digest('hex')
  }
  return POST(new Request('https://getlimba.com/api/keyword-reply', { method: 'POST', headers, body: raw }))
}

const originalFetch = global.fetch
beforeEach(() => {
  process.env.UPLOAD_POST_WEBHOOK_SECRET = SECRET
  process.env.UPLOAD_POST_API_KEY = 'key'
  monitors = [{ post_url: 'https://www.instagram.com/reel/AAA/', profile_username: 'tracy_davis', is_active: true, is_paused: false }]
  comments = [{ id: 'c1', text: 'Hips', timestamp: iso(), user: { id: 'u1', username: 'ann' } }]
  replies = []
  quota = { limit_reached: false }
  createStatus = 200
  readStatus = 200
  posted = []
  jest.spyOn(console, 'error').mockImplementation(() => {})
  global.fetch = (async (input: string, init?: RequestInit) => {
    const url = new URL(input)
    if (url.pathname.endsWith('/comments/create')) {
      posted.push(JSON.parse(String(init?.body)))
      if (createStatus === 'timeout') throw new Error('timeout')
      return Response.json({}, { status: createStatus })
    }
    if (readStatus !== 200) return Response.json({}, { status: readStatus })
    if (url.pathname.endsWith('/autodms/status')) return Response.json({ monitors, dm_quota: quota })
    if (url.pathname.endsWith('/media')) {
      return Response.json({
        media: [
          { id: 'm1', permalink: 'https://www.instagram.com/reel/AAA/', caption: 'Hi\n\nComment "HIPS" and I\'ll send you it' },
          { id: 'm2', permalink: 'https://www.instagram.com/reel/BBB/', caption: 'Hi' },
        ],
      })
    }
    return Response.json({ comments: url.searchParams.has('comment_id') ? replies : comments })
  }) as typeof fetch
})
afterEach(() => {
  global.fetch = originalFetch
  jest.restoreAllMocks()
})

describe('replies', () => {
  it.each(['Hips', 'HIPS', 'hips!', 'Hips please. 😍', '"Hips"'])('to %s, under that comment', async (text) => {
    comments[0].text = text
    expect((await send(event({ comment: { text } }))).status).toBe(200)
    expect(posted).toEqual([{ platform: 'instagram', user: 'tracy_davis', comment_id: 'c1', message: pickReply('c1') }])
  })

  it('when the new comment is not in the list yet', async () => {
    comments = []
    await send(event())
    expect(posted).toHaveLength(1)
  })

  it('to a different person on the same post', async () => {
    comments.push({ id: 'c0', text: 'Hips', timestamp: iso(HOUR), user: { id: 'u0', username: 'bea' } })
    await send(event())
    expect(posted).toHaveLength(1)
  })
})

describe('stays silent', () => {
  const silent = async (body: Json) => {
    const res = await send(body)
    expect(res.status).toBe(200)
    expect(posted).toEqual([])
  }

  it.each(['Love this', 'My hips hurt so much, is this safe?', 'whips', '😍', ''])('on "%s"', (text) =>
    silent(event({ comment: { text } })))
  it('on a reply inside a thread', () => silent(event({ comment: { parent_id: 'c9' } })))
  it('on the character\'s own comment', () => silent(event({ comment: { from: { id: 'tracy' } } })))
  it('on another platform', () => silent(event({ platform: 'tiktok' })))
  it('on another event', () => silent(event({ event: 'dm_received' })))
  it('on a post with no keyword message', () => silent(event({ post: { id: 'm2' } })))
  it('on another character\'s message', () => { monitors[0].profile_username = 'amanda_hayes'; return silent(event()) })
  it('once the keyword message has ended', () => { monitors[0].is_active = false; return silent(event()) })
  it('while it is paused', () => { monitors[0].is_paused = true; return silent(event()) })
  it('when no more messages can be sent today', () => { quota.limit_reached = true; return silent(event()) })
  it('when the comment already has a reply', () => { replies = [{ id: 'r1', text: 'x' }]; return silent(event()) })
  it('on an old comment', () => { comments[0].timestamp = iso(25 * HOUR); return silent(event()) })
  it('when the same person already asked', () => {
    comments.push({ id: 'c0', text: 'hips', timestamp: iso(60_000), user: { id: 'u1', username: 'ann' } })
    return silent(event())
  })
  it('after 40 people in a day', () => {
    for (let i = 0; i < 40; i++) comments.push({ id: `x${i}`, text: 'Hips', timestamp: iso(HOUR), user: { id: `p${i}` } })
    return silent(event())
  })
})

describe('safety', () => {
  it.each([
    ['no signature', { signed: false }],
    ['a wrong secret', { secret: 'nope' }],
    ['an old signature', { ageSeconds: 600 }],
  ])('rejects %s', async (_name, options) => {
    expect((await send(event(), options)).status).toBe(401)
    expect(posted).toEqual([])
  })

  it('is off until both settings exist', async () => {
    delete process.env.UPLOAD_POST_WEBHOOK_SECRET
    expect((await send(event())).status).toBe(503)
  })

  it('asks for another try when it could not check', async () => {
    readStatus = 429
    expect((await send(event())).status).toBe(500)
    expect(posted).toEqual([])
  })

  it.each([429, 500, 'timeout' as const])('never asks for another try after posting (%s)', async (status) => {
    createStatus = status
    expect((await send(event())).status).toBe(200)
    expect(posted).toHaveLength(1)
  })
})

describe('helpers', () => {
  it('reads the keyword from straight or curly quotes', () => {
    expect(keywordFromCaption('Comment "KNEES" and')).toBe('KNEES')
    expect(keywordFromCaption('comment “floor” and')).toBe('FLOOR')
    expect(keywordFromCaption('Leave a comment below')).toBeNull()
  })
  it('matches both kinds of post link', () => {
    expect(shortcode('https://www.instagram.com/p/A-b_1/')).toBe('A-b_1')
    expect(shortcode('https://www.instagram.com/tracy/reel/A-b_1')).toBe('A-b_1')
  })
  it('rotates the wording', () => {
    const used = new Set(Array.from({ length: 20 }, (_, i) => pickReply(`1791833288757641${i}`)))
    expect(used.size).toBe(PUBLIC_REPLIES.length)
  })
})
