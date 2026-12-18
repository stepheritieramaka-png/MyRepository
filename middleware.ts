import { NextRequest, NextResponse } from 'next/server'

const SESSION_COOKIE = 'examnation_session'
const SECRET = process.env.AUTH_SECRET || 'examnation-dev-secret'

const PUBLIC_PATHS = [
  '/admin/login',
  '/admin/mot-de-passe-oublie',
  '/saisie/login',
  '/saisie/mot-de-passe-oublie',
  '/candidat/login',
  '/candidat/inscription',
  '/candidat/mot-de-passe-oublie',
]

function base64UrlEncode(buffer: ArrayBuffer): string {
  const bytes = new Uint8Array(buffer)
  let binary = ''
  for (const b of bytes) binary += String.fromCharCode(b)
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '')
}

async function verifySession(token: string): Promise<boolean> {
  const [data, signature] = token.split('.')
  if (!data || !signature) return false

  try {
    const key = await crypto.subtle.importKey(
      'raw',
      new TextEncoder().encode(SECRET),
      { name: 'HMAC', hash: 'SHA-256' },
      false,
      ['sign']
    )
    const mac = await crypto.subtle.sign('HMAC', key, new TextEncoder().encode(data))
    const expected = base64UrlEncode(mac)

    // Comparaison à temps constant
    if (expected.length !== signature.length) return false
    let diff = 0
    for (let i = 0; i < expected.length; i++) diff |= expected.charCodeAt(i) ^ signature.charCodeAt(i)
    if (diff !== 0) return false

    const payload = JSON.parse(atob(data.replace(/-/g, '+').replace(/_/g, '/')))
    return typeof payload.exp === 'number' && payload.exp > Math.floor(Date.now() / 1000)
  } catch {
    return false
  }
}

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl

  const space = pathname.startsWith('/admin')
    ? '/admin/login'
    : pathname.startsWith('/saisie')
      ? '/saisie/login'
      : pathname.startsWith('/candidat')
        ? '/candidat/login'
        : null

  if (!space) return NextResponse.next()
  if (PUBLIC_PATHS.includes(pathname)) return NextResponse.next()

  const token = request.cookies.get(SESSION_COOKIE)?.value
  if (token && (await verifySession(token))) {
    return NextResponse.next()
  }

  const loginUrl = new URL(space, request.url)
  loginUrl.searchParams.set('redirect', pathname)
  return NextResponse.redirect(loginUrl)
}

export const config = {
  matcher: ['/admin/:path*', '/saisie/:path*', '/candidat/:path*'],
}
