'use client'

import { useEffect, useState } from 'react'
import { PhoneMockup } from '@/app/components/ui'
import { landingCopy, type Locale } from '@/app/lib/landing'

/** The hero always shows three phones: left, front and right. */
const COUNT = 3

/** Ask Limba is in front when the page loads. */
const FIRST_IN_FRONT = 1

/** How long each phone stays in front. */
export const ROTATE_MS = 4000

/**
 * Every phone is drawn at the front size (40% of the row). The side ones are
 * moved out and scaled down from the bottom edge, so only `transform` animates.
 * The phone crossing from left to right passes behind the other two.
 */
const POSITIONS = {
  front: { transform: 'translateX(0) scale(1)', zIndex: 20 },
  left: { transform: 'translateX(-81.25%) scale(0.775)', zIndex: 10 },
  right: { transform: 'translateX(81.25%) scale(0.775)', zIndex: 0 },
} as const

function positionOf(index: number, front: number): keyof typeof POSITIONS {
  const stepsAhead = (index - front + COUNT) % COUNT
  return stepsAhead === 0 ? 'front' : stepsAhead === 1 ? 'right' : 'left'
}

/** The hero's three phones, taking turns at the front. */
export function HeroPhones({ locale = 'en' }: { locale?: Locale }) {
  const { phones, phonesLabel, pauseLabel, playLabel } = landingCopy[locale].hero
  const [front, setFront] = useState(FIRST_IN_FRONT)
  // Starts off so visitors who ask for reduced motion never see it move.
  const [playing, setPlaying] = useState(false)
  const [held, setHeld] = useState(false) // mouse over it, or keyboard focus inside

  useEffect(() => {
    setPlaying(!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches)
  }, [])

  // Restarts whenever the front phone changes, so a picked phone gets its full turn.
  useEffect(() => {
    if (!playing || held) return
    const timer = setTimeout(() => setFront((f) => (f + 1) % COUNT), ROTATE_MS)
    return () => clearTimeout(timer)
  }, [playing, held, front])

  return (
    <div
      role="group"
      aria-label={phonesLabel}
      className="relative px-1 pt-6 sm:px-2 md:px-4"
      // Mouse only: a tap also "enters" on touch screens but never leaves.
      onPointerEnter={(e) => e.pointerType === 'mouse' && setHeld(true)}
      onPointerLeave={() => setHeld(false)}
      onFocus={(e) => e.target.matches(':focus-visible') && setHeld(true)}
      onBlur={() => setHeld(false)}
    >
      <div className="grid justify-items-center">
        {phones.map((phone, index) => {
          const position = positionOf(index, front)
          return (
            <div
              key={phone.src}
              data-position={position}
              className="relative w-[40%] min-w-0 origin-bottom transition-transform duration-700 ease-in-out [grid-area:1/1] motion-reduce:transition-none"
              style={POSITIONS[position]}
            >
              <div className="animate-float motion-reduce:[animation:none]">
                <PhoneMockup
                  src={phone.src}
                  alt={phone.alt}
                  sizes="(min-width: 1024px) 280px, 40vw"
                  priority
                />
              </div>
              {position !== 'front' && (
                // Tap a side phone to bring it forward. The dots below do the
                // same for keyboards and screen readers.
                <button
                  type="button"
                  tabIndex={-1}
                  aria-hidden="true"
                  data-testid={`bring-${index}-forward`}
                  onClick={() => setFront(index)}
                  className="absolute inset-0 cursor-pointer"
                />
              )}
            </div>
          )
        })}
      </div>

      <div className="relative z-30 mt-3 flex lg:mt-5 items-center justify-center">
        {phones.map((phone, index) => (
          <button
            key={phone.src}
            type="button"
            onClick={() => setFront(index)}
            aria-label={phone.showLabel}
            aria-current={index === front}
            className="group flex h-8 items-center px-1"
          >
            <span
              className={`block h-2 rounded-full transition-all duration-300 ${
                index === front ? 'w-6 bg-teal-700' : 'w-2 bg-teal-700/25 group-hover:bg-teal-700/50'
              }`}
            />
          </button>
        ))}
        <button
          type="button"
          onClick={() => setPlaying((p) => !p)}
          aria-label={playing ? pauseLabel : playLabel}
          className="ml-1 flex h-8 w-8 items-center justify-center rounded-full text-teal-700/60 transition-colors hover:text-teal-700"
        >
          <svg viewBox="0 0 12 12" className="h-3 w-3" fill="currentColor" aria-hidden="true">
            {playing ? (
              <path d="M2.5 1.5h2.4v9H2.5zM7.1 1.5h2.4v9H7.1z" />
            ) : (
              <path d="M3 1.3v9.4L10.5 6z" />
            )}
          </svg>
        </button>
      </div>
    </div>
  )
}
