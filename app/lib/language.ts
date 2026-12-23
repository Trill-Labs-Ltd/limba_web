/** Remembers a language picked with the footer link, for a year. */
export const LANGUAGE_COOKIE = 'limba_lang'

const PT = '/pt-br'
/** Pages that exist in both languages, by their English path. */
const TRANSLATED = ['/', '/privacy-policy', '/health-safety', '/terms-of-use']

/** True when the visitor's first-choice language is Portuguese. */
export function prefersPortuguese(acceptLanguage: string | null): boolean {
  if (!acceptLanguage) return false // crawlers usually send none
  const [first] = acceptLanguage
    .split(',')
    .map((entry) => {
      const [tag, ...params] = entry.trim().split(';')
      const q = params.map((p) => /^\s*q=([\d.]+)\s*$/.exec(p)?.[1]).find(Boolean)
      return { tag: tag.toLowerCase(), q: q === undefined ? 1 : Number(q) }
    })
    .filter(({ tag, q }) => tag && tag !== '*' && q > 0)
    .sort((a, b) => b.q - a.q)
  return first ? /^pt(-|$)/.test(first.tag) : false
}

/** A picked language wins; otherwise the browser's own language decides. */
export function shouldShowPortuguese(
  picked: string | undefined,
  acceptLanguage: string | null
): boolean {
  if (picked === 'en') return false
  if (picked === 'pt-BR') return true
  return prefersPortuguese(acceptLanguage)
}

/** The same page in the other language, or that language's homepage. */
export function otherLanguagePath(pathname: string, to: 'en' | 'pt-BR'): string {
  if (to === 'en') return pathname.startsWith(`${PT}/`) ? pathname.slice(PT.length) : '/'
  return TRANSLATED.includes(pathname) && pathname !== '/' ? `${PT}${pathname}` : PT
}
