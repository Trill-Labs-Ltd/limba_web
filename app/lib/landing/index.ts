import { en } from './en'
import { ptBr } from './pt-br'
import type { LandingCopy } from './types'

export type Locale = 'en' | 'pt-br'

export const landingCopy: Record<Locale, LandingCopy> = { en, 'pt-br': ptBr }

/** Tells search engines which page is for which language. */
export const landingLanguages = {
  en: 'https://getlimba.com',
  'pt-BR': 'https://getlimba.com/pt-br',
  'x-default': 'https://getlimba.com',
}
