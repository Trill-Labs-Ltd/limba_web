import type { Feature } from '@/app/types'

/** An app screenshot and its description. */
export interface Screen {
  src: string
  alt: string
}

export type HowItWorksId =
  | 'profile'
  | 'routines'
  | 'journeys'
  | 'ask-limba'
  | 'library'
  | 'health-apps'
  | 'progress'

export interface HowItWorksCopy {
  id: HowItWorksId
  title: string
  paragraphs: string[]
  /** Set for the features shown in the preview carousel. */
  screen?: Screen
}

/** A store badge and its real size, which sets its proportions. */
export interface Badge {
  src: string
  alt: string
  width: number
  height: number
}

export interface StoreCopy {
  appStoreHref: string
  playStoreHref: string
  appStoreLabel: string
  playStoreLabel: string
  /** Badge pictures in this language; English when left out. */
  appStoreBadge?: Badge
  playStoreBadge?: Badge
}

/**
 * Everything the landing page says and shows, in one language. The layout is
 * shared: `/` uses ./en and `/pt-br` uses ./pt-br.
 */
export interface LandingCopy {
  lang: string
  homeHref: string
  homeLabel: string
  navLabel: string
  store: StoreCopy
  hero: {
    badge: string
    headline: string
    highlightedText: string
    headlineContinued: string
    description: string
    /** Exactly three, left to right. The middle one starts at the front. */
    phones: (Screen & { showLabel: string })[]
    phonesLabel: string
    pauseLabel: string
    playLabel: string
  }
  valueProp: { title: string; description: string; features: Feature[] }
  howItWorks: {
    eyebrow: string
    title: string
    description: string
    features: HowItWorksCopy[]
  }
  preview: {
    title: string
    previousLabel: string
    nextLabel: string
    positionLabel: string
    showLabel: (feature: string) => string
  }
  appleHealthAlt: string
  footer: {
    badge: string
    headline: string
    description: string
    tagline: string
    copyright: string
    legalNavLabel: string
    legalLinks: { label: string; href: string }[]
    /** Link to the same page in the other language. */
    otherLanguage: { label: string; to: 'en' | 'pt-BR' }
  }
}
