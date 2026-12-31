import { isBotUserAgent } from '@/app/lib/botUserAgent'
import { characterRoutine, LIMBA_USER } from '@/app/lib/characterRoutines'
import { isValidShareCode } from '@/app/lib/sharedRoutine'
import { platformFor } from '@/app/lib/storeLinks'
import { cameFrom, countryFor, osFor } from '@/app/lib/visitorInfo'

/**
 * Beacon from /shared-routine/<code>: tracks the web side of the share funnel in Mixpanel (EU):
 *   Routine Share Link Opened       — a person opened the page
 *   Web Routine Share Started       — they pressed Start routine
 *   Web Routine Share Move Reached  — a move began playing (the highest one is where they got to)
 *   Web Routine Share Stopped       — they closed the player or left before the end
 *   Routine Share Completed         — they finished the routine in the browser player
 *   Web Routine Share Store Clicked — they tapped through to an app store
 *
 * Each says which character shared it (`limba_user` for a real person), its length, the device, the
 * country and the app or kind of site they came from. No names, IP addresses
 * or full web addresses are sent.
 *
 * - Link-preview and crawler user agents are ignored, so only people count.
 * - distinct_id is the page's per-tab anonymous id (memory only, no cookies),
 *   so everything from the same tab joins up. A missing or bad id
 *   gets a random one. Attribution to an install happens in the app (AppsFlyer).
 * - No-op when MIXPANEL_PROJECT_TOKEN is unset (local dev, previews).
 *
 * Always answers 204 for a well-formed request, whether or not it was tracked.
 */

const MIXPANEL_TRACK_URL = 'https://api-eu.mixpanel.com/track?ip=0'

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i

const EVENTS = new Set([
  'Routine Share Link Opened',
  'Web Routine Share Started',
  'Web Routine Share Move Reached',
  'Web Routine Share Stopped',
  'Routine Share Completed',
  'Web Routine Share Store Clicked',
])
const STORES = new Set(['app_store', 'google_play', 'auto'])
const PLACEMENTS = new Set(['routine_page', 'finish_screen', 'header', 'footer', 'top_banner'])

const noContent = () => new Response(null, { status: 204 })

const uuidOrNull = (value: unknown): string | null =>
  typeof value === 'string' && UUID_RE.test(value) ? value : null

const countOrNull = (value: unknown): number | null =>
  typeof value === 'number' && Number.isInteger(value) && value >= 1 && value <= 200 ? value : null

const oneOf = (allowed: Set<string>, value: unknown): string | null =>
  typeof value === 'string' && allowed.has(value) ? value : null

const shortText = (value: unknown): string | null =>
  typeof value === 'string' && value.trim() ? value.trim().slice(0, 80) : null

/** Leaves out what we don't know, so Mixpanel shows "(not set)" rather than an empty value. */
const known = (properties: Record<string, string | number | null>) =>
  Object.fromEntries(Object.entries(properties).filter(([, value]) => value !== null))

export async function POST(request: Request) {
  const userAgent = request.headers.get('user-agent')
  if (isBotUserAgent(userAgent)) return noContent()

  let body: unknown
  try {
    body = await request.json()
  } catch {
    return new Response(null, { status: 400 })
  }

  const fields = (body ?? {}) as Record<string, unknown>
  const { event, code, sender_user_id, distinct_id } = fields
  if (typeof event !== 'string' || !EVENTS.has(event)) return new Response(null, { status: 400 })
  if (!isValidShareCode(code)) return new Response(null, { status: 400 })

  const token = process.env.MIXPANEL_PROJECT_TOKEN
  if (!token) return noContent()

  const ours = characterRoutine(code)
  try {
    const res = await fetch(MIXPANEL_TRACK_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'text/plain' },
      body: JSON.stringify([
        {
          event,
          properties: {
            token,
            distinct_id: uuidOrNull(distinct_id) ?? crypto.randomUUID(),
            code,
            platform: 'web',
            sender_user_id: uuidOrNull(sender_user_id),
            shared_by: ours?.sharedBy ?? LIMBA_USER,
            ...known({
              routine: ours?.routine ?? null,
              moves: countOrNull(fields.moves),
              minutes: countOrNull(fields.minutes),
              device: platformFor(userAgent),
              came_from: cameFrom(userAgent, fields.referrer_host),
              move_number: countOrNull(fields.move_number),
              move_name: shortText(fields.move_name),
              store: oneOf(STORES, fields.store),
              placement: oneOf(PLACEMENTS, fields.placement),
              // Mixpanel's own names, so its Country and Operating System columns fill in.
              mp_country_code: countryFor(request.headers.get('x-vercel-ip-country')),
              $os: osFor(userAgent),
            }),
          },
        },
      ]),
      cache: 'no-store',
    })
    if (!res.ok) {
      console.error('Mixpanel track failed', res.status)
    }
  } catch (error) {
    console.error('Mixpanel track error', error)
  }

  return noContent()
}
