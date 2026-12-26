import {
  isKeywordComment,
  isShortComment,
  keywordFromCaption,
  pickReply,
  shortcode,
  verifySignature,
} from '@/app/lib/keywordReply'

/**
 * Upload-Post `comment_received` webhook. When someone comments the keyword on
 * an Instagram post that has a live keyword message, Upload-Post sends them the
 * private message and this posts a short public reply under their comment.
 *
 * - Only posts with a running keyword message are touched. The keyword is read
 *   from the caption, so new posts need no setup here.
 * - One public reply per person per post, and none if the comment has a reply.
 * - Failures before the reply answer 500, so Upload-Post tries again. Once the
 *   reply has been attempted it always answers 200, so it can't post twice.
 */
export const dynamic = 'force-dynamic'
export const maxDuration = 30

const API = 'https://api.upload-post.com/api/uploadposts'
const DAY_MS = 24 * 60 * 60 * 1000
/** Meta has removed bulk replies before. Past this, people still get the private message. */
const MAX_REPLIES_PER_POST_PER_DAY = 40
const MAX_COMMENT_PAGES = 5
/** Lets the private message arrive before we say it was sent. */
const DELAY_MS = process.env.NODE_ENV === 'test' ? 0 : 3000

interface Comment {
  id: string
  text?: string
  timestamp?: string
  user?: { id?: string | null; username?: string | null }
}
interface CommentPage {
  comments?: Comment[]
  pagination?: { has_next?: boolean; next_cursor?: string | null }
}
interface Monitor {
  post_url?: string
  profile_username?: string
  is_active?: boolean
  is_paused?: boolean
  status?: string
}
interface CommentEvent {
  event?: string
  platform?: string
  profile_username?: string
  account_id?: string
  created_at?: string
  comment?: {
    id?: string
    text?: string
    parent_id?: string | null
    from?: { id?: string; username?: string }
  }
  post?: { id?: string }
}

const done = (result: string) => Response.json({ result })

export async function POST(request: Request) {
  const secret = process.env.UPLOAD_POST_WEBHOOK_SECRET
  const apiKey = process.env.UPLOAD_POST_API_KEY
  if (!secret || !apiKey) return new Response(null, { status: 503 })

  const raw = await request.text()
  const signed = verifySignature(
    secret,
    request.headers.get('x-upload-post-timestamp'),
    request.headers.get('x-upload-post-signature'),
    raw
  )
  if (!signed) return new Response(null, { status: 401 })

  let event: CommentEvent
  try {
    event = JSON.parse(raw)
  } catch {
    return new Response(null, { status: 400 })
  }

  const user = event.profile_username
  const { id: commentId, text = '', parent_id: parentId, from } = event.comment ?? {}
  const postId = event.post?.id
  if (event.event !== 'comment_received' || event.platform !== 'instagram') return done('ignored')
  if (!user || !commentId || !postId || parentId || !isShortComment(text)) return done('ignored')
  if (from?.id && from.id === event.account_id) return done('ignored')

  const get = async <T>(path: string, query: Record<string, string>): Promise<T> => {
    const res = await fetch(`${API}/${path}?${new URLSearchParams(query)}`, {
      headers: { Authorization: `Apikey ${apiKey}` },
      cache: 'no-store',
    })
    if (!res.ok) throw new Error(`${path} answered ${res.status}`)
    return res.json() as Promise<T>
  }

  try {
    const [status, media] = await Promise.all([
      get<{ monitors?: Monitor[]; dm_quota?: { limit_reached?: boolean } }>('autodms/status', {}),
      get<{ media?: { id: string; permalink?: string; caption?: string }[] }>('media', {
        platform: 'instagram',
        user,
      }),
    ])

    const post = media.media?.find((m) => m.id === postId)
    const code = shortcode(post?.permalink)
    const live = status.monitors?.some(
      (m) =>
        m.profile_username === user &&
        m.is_active === true &&
        !m.is_paused &&
        code !== null &&
        shortcode(m.post_url) === code
    )
    if (!live) return done('no live keyword message')
    if (status.dm_quota?.limit_reached) return done('message limit reached')

    const keyword = keywordFromCaption(post?.caption)
    if (!keyword || !isKeywordComment(text, keyword)) return done('not the keyword')

    const query = { platform: 'instagram', user, post_id: postId }
    const [replies, comments] = await Promise.all([
      get<CommentPage>('comments', { ...query, comment_id: commentId }),
      allComments((after) => get<CommentPage>('comments', after ? { ...query, after } : query)),
    ])
    if (replies.comments?.length) return done('already answered')

    const matching = comments.filter((c) => c.id !== commentId && isKeywordComment(c.text ?? '', keyword))
    const own = comments.find((c) => c.id === commentId)
    const at = Date.parse(own?.timestamp ?? '') || Date.now()
    if (Date.now() - at > DAY_MS) return done('too old')
    const samePerson = (c: Comment) =>
      (!!from?.id && c.user?.id === from.id) || (!!from?.username && c.user?.username === from.username)
    if (matching.some((c) => samePerson(c) && Date.parse(c.timestamp ?? '') <= at)) {
      return done('person already answered')
    }
    const today = matching.filter((c) => Date.now() - Date.parse(c.timestamp ?? '') < DAY_MS)
    if (today.length >= MAX_REPLIES_PER_POST_PER_DAY) return done('daily reply limit')
  } catch (error) {
    console.error('Keyword reply: could not check the comment', error)
    return new Response(null, { status: 500 })
  }

  await new Promise((resolve) => setTimeout(resolve, DELAY_MS))
  try {
    const res = await fetch(`${API}/comments/create`, {
      method: 'POST',
      headers: { Authorization: `Apikey ${apiKey}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ platform: 'instagram', user, comment_id: commentId, message: pickReply(commentId) }),
      cache: 'no-store',
    })
    if (res.ok) return done('replied')
    console.error('Keyword reply refused', res.status)
  } catch (error) {
    console.error('Keyword reply: result unknown, not retried', error)
  }
  return done('reply failed')
}

async function allComments(page: (after?: string) => Promise<CommentPage>): Promise<Comment[]> {
  const all: Comment[] = []
  let after: string | undefined
  for (let i = 0; i < MAX_COMMENT_PAGES; i++) {
    const p = await page(after)
    all.push(...(p.comments ?? []))
    if (!p.pagination?.has_next || !p.pagination.next_cursor) break
    after = p.pagination.next_cursor
  }
  return all
}
