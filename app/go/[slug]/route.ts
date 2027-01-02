import { NextResponse, type NextRequest } from 'next/server'
import { trackGoLinkClick } from '@/app/lib/goLinkEvents'
import { APPLE_PROVIDER_TOKEN, storeRedirectFor } from '@/app/lib/storeLinks'

// The answer depends on the visitor's device, so never cache it.
export const dynamic = 'force-dynamic'

/**
 * https://www.getlimba.com/go/<slug> → App Store, Google Play or homepage.
 * Each tap by a person is counted first (see goLinkEvents.ts); the count can
 * never fail or hold up the redirect for long.
 */
export async function GET(
  request: NextRequest,
  { params }: { params: { slug: string } }
) {
  const userAgent = request.headers.get('user-agent')
  await trackGoLinkClick(params.slug, request.headers)
  const target = storeRedirectFor(
    params.slug,
    userAgent,
    request.nextUrl.origin,
    process.env.APPLE_PROVIDER_TOKEN || APPLE_PROVIDER_TOKEN
  )
  const response = NextResponse.redirect(target, 302)
  response.headers.set('Cache-Control', 'no-store')
  response.headers.set('Vary', 'User-Agent')
  return response
}
