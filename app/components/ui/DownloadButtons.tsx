import Image from 'next/image'
import type { Badge } from '@/app/lib/landing/types'

export const PLAY_STORE_URL =
  'https://play.google.com/store/apps/details?id=com.trillLabs.limba'

export const APP_STORE_URL =
  'https://apps.apple.com/us/app/limba-stretch-flexibility/id6756675956'

const APP_STORE_BADGE: Badge = {
  src: '/images/app-store-badge.svg',
  alt: 'Download on the App Store',
  width: 120,
  height: 40,
}

const PLAY_STORE_BADGE: Badge = {
  src: '/images/google-play-badge.svg',
  alt: 'Get it on Google Play',
  width: 135,
  height: 40,
}

interface DownloadButtonsProps {
  className?: string
  justify?: 'start' | 'center' | 'end'
  size?: 'sm' | 'md'
  /** Override the App Store link, e.g. with an AppsFlyer OneLink. */
  appStoreHref?: string
  /** Override the Google Play link, e.g. with an AppsFlyer OneLink. */
  playStoreHref?: string
  appStoreLabel?: string
  playStoreLabel?: string
  /** Badge pictures in another language. */
  appStoreBadge?: Badge
  playStoreBadge?: Badge
  /** Client components only: called when a badge is tapped. */
  onStoreClick?: (store: 'app_store' | 'google_play') => void
}

export function DownloadButtons({
  className = '',
  justify = 'start',
  size = 'md',
  appStoreHref = APP_STORE_URL,
  playStoreHref = PLAY_STORE_URL,
  appStoreLabel = 'Download Limba on the App Store',
  playStoreLabel = 'Download Limba on Google Play',
  appStoreBadge = APP_STORE_BADGE,
  playStoreBadge = PLAY_STORE_BADGE,
  onStoreClick,
}: DownloadButtonsProps) {
  const justifyClass =
    justify === 'center'
      ? 'justify-center'
      : justify === 'end'
        ? 'justify-end'
        : 'justify-start'

  const isSm = size === 'sm'
  const badgeHeight = isSm ? 38 : 56

  return (
    <div
      className={`flex flex-row items-center ${justifyClass} gap-3 ${isSm ? '' : 'sm:gap-4 w-full'} ${className}`}
    >
      <a
        href={appStoreHref}
        target="_blank"
        rel="noopener noreferrer"
        aria-label={appStoreLabel}
        onClick={onStoreClick && (() => onStoreClick('app_store'))}
        className="inline-flex transition-all duration-200 hover:scale-[1.02] active:scale-95"
      >
        <Image
          {...appStoreBadge}
          alt={appStoreBadge.alt}
          className="h-auto w-auto object-contain"
          style={{ height: badgeHeight }}
        />
      </a>

      <a
        href={playStoreHref}
        target="_blank"
        rel="noopener noreferrer"
        aria-label={playStoreLabel}
        onClick={onStoreClick && (() => onStoreClick('google_play'))}
        className="inline-flex transition-all duration-200 hover:scale-[1.02] active:scale-95"
      >
        <Image
          {...playStoreBadge}
          alt={playStoreBadge.alt}
          className="h-auto w-auto object-contain"
          style={{ height: badgeHeight }}
        />
      </a>
    </div>
  )
}
