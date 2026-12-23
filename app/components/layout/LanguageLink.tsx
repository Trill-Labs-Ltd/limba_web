'use client'

import { usePathname } from 'next/navigation'
import { LANGUAGE_COOKIE, otherLanguagePath } from '@/app/lib/language'

interface LanguageLinkProps {
  label: string
  to: 'en' | 'pt-BR'
  className?: string
}

/**
 * Opens the same page in the other language and remembers the choice, so the
 * homepage redirect (middleware.ts) does not send the visitor straight back.
 * A plain link, because a prefetched one would be redirected before the click.
 */
export function LanguageLink({ label, to, className }: LanguageLinkProps) {
  return (
    <a
      href={otherLanguagePath(usePathname() ?? '/', to)}
      lang={to}
      hrefLang={to}
      className={className}
      onClick={() => {
        document.cookie = `${LANGUAGE_COOKIE}=${to}; path=/; max-age=31536000; samesite=lax`
      }}
    >
      {label}
    </a>
  )
}
