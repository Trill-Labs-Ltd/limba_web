'use client'

import { DownloadButtons } from '@/app/components/ui'
import { sendShareEvent, type RoutineInfo } from './shareEvents'

/** The routine page's store badges, reporting which one was tapped. */
export function RoutineDownloadButtons({ routine, oneLink }: { routine: RoutineInfo; oneLink: string | null }) {
  return (
    <DownloadButtons
      justify="center"
      appStoreHref={oneLink ?? undefined}
      playStoreHref={oneLink ?? undefined}
      onStoreClick={(store) =>
        sendShareEvent('routine_share_store_clicked', routine, { store, placement: 'routine_page' })
      }
    />
  )
}
