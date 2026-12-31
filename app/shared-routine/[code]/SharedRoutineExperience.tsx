'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import { TAILWIND_CLASSES } from '@/app/lib/constants'
import type { PlayableStretch } from '@/app/lib/sharedRoutine'
import { RoutinePlayer } from './player/RoutinePlayer'
import { unlockAudio } from './player/cues'
import { sendShareEvent, type Placement, type RoutineInfo, type Store } from './shareEvents'

interface SharedRoutineExperienceProps {
  routine: RoutineInfo
  /** Sender's first name, shown on the player's finish screen. */
  senderName: string | null
  stretches: PlayableStretch[]
  oneLink: string | null
}

/**
 * The interactive part of /shared-routine/<code>: reports the open, offers "Start routine",
 * runs the browser player and reports how far they got (see shareEvents.ts).
 */
export function SharedRoutineExperience({
  routine,
  senderName,
  stretches,
  oneLink,
}: SharedRoutineExperienceProps) {
  // Strict Mode runs effects twice in dev; the ref keeps it to one event.
  const openSent = useRef(false)
  useEffect(() => {
    if (openSent.current) return
    openSent.current = true
    sendShareEvent('Routine Share Link Opened', routine)
  }, [routine])

  // How far this run got. `ended` stops a second report for the same run.
  const progress = useRef({ move: 0, ended: false })
  // The site's own header, footer and Android banner also link to the stores.
  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      const link = e.target instanceof Element ? e.target.closest('a') : null
      const store = link && storeFor(link.href)
      const placement = link && siteAreaFor(link)
      if (store && placement) sendShareEvent('Web Routine Share Store Clicked', routine, { store, placement })
    }
    document.addEventListener('click', onClick)
    return () => document.removeEventListener('click', onClick)
  }, [routine])

  const [run, setRun] = useState(0)
  const open = run > 0

  const start = () => {
    unlockAudio() // must happen inside the click for browsers to allow sound
    setRun((n) => n + 1)
    progress.current = { move: 0, ended: false }
    sendShareEvent('Web Routine Share Started', routine)
  }

  const moveReached = useCallback(
    (index: number) => {
      if (index + 1 <= progress.current.move) return // went back a move
      progress.current.move = index + 1
      sendShareEvent('Web Routine Share Move Reached', routine, moveDetails(stretches, index + 1))
    },
    [routine, stretches]
  )
  const stopped = useCallback(() => {
    const p = progress.current
    if (p.ended || p.move === 0) return
    p.ended = true
    sendShareEvent('Web Routine Share Stopped', routine, moveDetails(stretches, p.move))
  }, [routine, stretches])
  const completed = useCallback(() => {
    progress.current.ended = true
    sendShareEvent('Routine Share Completed', routine)
  }, [routine])
  const close = useCallback(() => {
    stopped()
    setRun(0)
  }, [stopped])
  const storeClicked = useCallback(
    (store: Store) =>
      sendShareEvent('Web Routine Share Store Clicked', routine, { store, placement: 'finish_screen' }),
    [routine]
  )

  // Leaving the page mid-routine counts as stopping. Some in-app browsers never
  // send this, which is why every move reached is reported as well.
  useEffect(() => {
    if (!open) return
    window.addEventListener('pagehide', stopped)
    return () => window.removeEventListener('pagehide', stopped)
  }, [open, stopped])

  useEffect(() => {
    if (!open) return
    const previous = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      document.body.style.overflow = previous
    }
  }, [open])

  return (
    <>
      <button
        type="button"
        onClick={start}
        className={`${TAILWIND_CLASSES.button.base} ${TAILWIND_CLASSES.button.primary} ${TAILWIND_CLASSES.button.sizes.lg}`}
      >
        Start routine
      </button>
      {open && (
        <RoutinePlayer
          key={run}
          code={routine.code}
          senderName={senderName}
          stretches={stretches}
          oneLink={oneLink}
          onClose={close}
          onCompleted={completed}
          onMoveReached={moveReached}
          onStoreClick={storeClicked}
        />
      )}
    </>
  )
}

function storeFor(href: string): Store | null {
  if (href.startsWith('https://apps.apple.com/')) return 'app_store'
  if (href.startsWith('https://play.google.com/')) return 'google_play'
  return null
}

function siteAreaFor(link: Element): Placement | null {
  if (link.closest('header')) return 'header'
  if (link.closest('footer')) return 'footer'
  if (link.closest('[role="banner"]')) return 'top_banner'
  return null
}

function moveDetails(stretches: PlayableStretch[], moveNumber: number) {
  return { moveNumber, moveName: stretches[moveNumber - 1]?.name }
}
