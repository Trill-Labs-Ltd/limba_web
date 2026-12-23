import { NextResponse, type NextRequest } from 'next/server'
import { LANGUAGE_COOKIE, shouldShowPortuguese } from '@/app/lib/language'

/**
 * Sends Portuguese speakers from the homepage to /pt-br, keeping any campaign
 * tags. It goes by the phone or browser language, as the app does, not by
 * country. Search engines send no language, so they still see both pages.
 */
export function middleware(request: NextRequest) {
  const picked = request.cookies.get(LANGUAGE_COOKIE)?.value
  if (!shouldShowPortuguese(picked, request.headers.get('accept-language'))) {
    return NextResponse.next()
  }
  const url = request.nextUrl.clone()
  url.pathname = '/pt-br'
  const response = NextResponse.redirect(url, 307)
  // The answer depends on the visitor, so no cache may reuse it.
  response.headers.set('Cache-Control', 'private, no-store')
  return response
}

export const config = { matcher: '/' }
