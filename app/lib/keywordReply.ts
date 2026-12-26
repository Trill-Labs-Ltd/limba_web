import { createHmac, timingSafeEqual } from 'crypto'

/**
 * Rules for the public "just sent it" reply under a keyword comment
 * (the private message itself is sent by Upload-Post).
 */

export const PUBLIC_REPLIES = [
  'Just sent it to your messages 💛',
  'Sent! Check your messages 😊',
  "It's in your messages now 💛",
  'On its way to your messages 💛',
]

/** A comment longer than this is a real comment that happens to use the word, so a person answers it. */
const MAX_WORDS = 4
const MAX_SIGNATURE_AGE_SECONDS = 300

/** Same wording the posting service requires: Comment "HIPS" and I'll send you… */
const CAPTION_KEYWORD = /comment\s+["“”'‘’]([\p{L}\p{N}]+)["“”'‘’]/iu

export function verifySignature(
  secret: string,
  timestamp: string | null,
  signature: string | null,
  rawBody: string,
  nowMs = Date.now()
): boolean {
  if (!timestamp || !signature) return false
  const age = Math.abs(nowMs / 1000 - Number(timestamp))
  if (!Number.isFinite(age) || age > MAX_SIGNATURE_AGE_SECONDS) return false
  const expected = createHmac('sha256', secret).update(`${timestamp}.${rawBody}`).digest()
  const given = Buffer.from(signature.replace(/^sha256=/, ''), 'hex')
  return given.length === expected.length && timingSafeEqual(given, expected)
}

export function keywordFromCaption(caption: string | null | undefined): string | null {
  return caption?.match(CAPTION_KEYWORD)?.[1]?.toUpperCase() ?? null
}

const words = (text: string): string[] => text.toUpperCase().match(/[\p{L}\p{N}]+/gu) ?? []

export function isShortComment(text: string): boolean {
  const count = words(text).length
  return count > 0 && count <= MAX_WORDS
}

export function isKeywordComment(text: string, keyword: string): boolean {
  return isShortComment(text) && words(text).includes(keyword)
}

/** instagram.com/reel/ABC/ and instagram.com/p/ABC/ are the same post. */
export function shortcode(url: string | null | undefined): string | null {
  return url?.match(/instagram\.com\/(?:[^/]+\/)?(?:reels?|p)\/([\w-]+)/)?.[1] ?? null
}

/** The same comment always gets the same wording; different comments rotate. */
export function pickReply(commentId: string): string {
  let sum = 0
  for (const ch of commentId) sum += ch.charCodeAt(0)
  return PUBLIC_REPLIES[sum % PUBLIC_REPLIES.length]
}
