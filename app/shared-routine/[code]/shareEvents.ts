/** Events the /shared-routine/<code> page reports to /api/share-event (Mixpanel, EU). */
export type ShareEvent =
  | 'Routine Share Link Opened'
  | 'Web Routine Share Started'
  | 'Web Routine Share Move Reached'
  | 'Web Routine Share Stopped'
  | 'Routine Share Completed'
  | 'Web Routine Share Store Clicked'

/** `auto`: one button that picks the store for the phone. */
export type Store = 'app_store' | 'google_play' | 'auto'

/** What the page knows about the routine; the same on every event. */
export interface RoutineInfo {
  code: string
  senderUserId: string | null
  moves: number
  minutes: number
}

/** Where on the page a store link was tapped. */
export type Placement = 'routine_page' | 'finish_screen' | 'header' | 'footer' | 'top_banner'

export interface ShareEventDetails {
  /** 1 for the first move. */
  moveNumber?: number
  moveName?: string
  store?: Store
  placement?: Placement
}

/**
 * One anonymous id per page load (memory only, no cookies or storage), so an
 * open, a completion and a store tap from the same visit can be joined.
 */
let visitId: string | null = null
function idForVisit(): string | null {
  if (!visitId && typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    visitId = crypto.randomUUID()
  }
  return visitId
}

function referrerHost(): string | null {
  try {
    return document.referrer ? new URL(document.referrer).hostname : null
  } catch {
    return null
  }
}

/** Fire and forget: analytics never surfaces an error to the visitor. */
export function sendShareEvent(event: ShareEvent, routine: RoutineInfo, details: ShareEventDetails = {}): void {
  try {
    fetch('/api/share-event', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        event,
        code: routine.code,
        sender_user_id: routine.senderUserId,
        distinct_id: idForVisit(),
        moves: routine.moves,
        minutes: routine.minutes,
        referrer_host: referrerHost(),
        move_number: details.moveNumber,
        move_name: details.moveName,
        store: details.store,
        placement: details.placement,
      }),
      credentials: 'omit',
      keepalive: true,
    }).catch(() => {})
  } catch {
    // Same promise as above.
  }
}
