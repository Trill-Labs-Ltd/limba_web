import { NextResponse, type NextRequest } from 'next/server'
import { APPLE_PROVIDER_TOKEN, storeRedirectFor } from '@/app/lib/storeLinks'

// The answer depends on the visitor's device, so never cache it.
export const dynamic = 'force-dynamic'

/** https://www.getlimba.com/go/<slug> → App Store, Google Play or homepage. */
export function GET(
  request: NextRequest,
  { params }: { params: { slug: string } }
) {
  const target = storeRedirectFor(
    params.slug,
    request.headers.get('user-agent'),
    request.nextUrl.origin,
    process.env.APPLE_PROVIDER_TOKEN || APPLE_PROVIDER_TOKEN
  )
  const response = NextResponse.redirect(target, 302)
  response.headers.set('Cache-Control', 'no-store')
  response.headers.set('Vary', 'User-Agent')
  return response
}
