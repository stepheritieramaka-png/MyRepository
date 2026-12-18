import { createHmac, timingSafeEqual } from 'crypto'
import { cookies } from 'next/headers'
import { NextResponse } from 'next/server'

export const SESSION_COOKIE = 'examnation_session'
const MAX_AGE_SECONDS = 60 * 60 * 24 * 7 // 7 jours

const SECRET = process.env.AUTH_SECRET || 'examnation-dev-secret'

export interface SessionPayload {
  /** ID utilisateur staff (User) ou candidat */
  userId?: string
  candidatId?: string
  role: 'SUPER_ADMIN' | 'ADMIN_REGIONAL' | 'OPERATEUR_SAISIE' | 'AUDITEUR' | 'CANDIDAT'
  nom: string
  prenom: string
  email?: string
  iat: number
  exp: number
}

function b64url(input: string | Buffer): string {
  return Buffer.from(input).toString('base64url')
}

function sign(data: string): string {
  return createHmac('sha256', SECRET).update(data).digest('base64url')
}

export function createSessionToken(payload: Omit<SessionPayload, 'iat' | 'exp'>): string {
  const now = Math.floor(Date.now() / 1000)
  const body: SessionPayload = { ...payload, iat: now, exp: now + MAX_AGE_SECONDS }
  const data = b64url(JSON.stringify(body))
  return `${data}.${sign(data)}`
}

export function verifySessionToken(token: string | undefined | null): SessionPayload | null {
  if (!token) return null
  const [data, signature] = token.split('.')
  if (!data || !signature) return null

  const expected = sign(data)
  const a = Buffer.from(signature)
  const b = Buffer.from(expected)
  if (a.length !== b.length || !timingSafeEqual(a, b)) return null

  try {
    const payload = JSON.parse(Buffer.from(data, 'base64url').toString()) as SessionPayload
    if (!payload.exp || payload.exp < Math.floor(Date.now() / 1000)) return null
    return payload
  } catch {
    return null
  }
}

/** Lit la session depuis les cookies (Route Handlers / Server Components). */
export async function getSession(): Promise<SessionPayload | null> {
  const store = await cookies()
  return verifySessionToken(store.get(SESSION_COOKIE)?.value)
}

/** Vérifie la session dans un Route Handler. Retourne la session ou une réponse 401. */
export async function requireAuth(allowedRoles?: SessionPayload['role'][]) {
  const session = await getSession()
  if (!session) {
    return { session: null, error: NextResponse.json({ error: 'Non authentifié' }, { status: 401 }) }
  }
  if (allowedRoles && !allowedRoles.includes(session.role)) {
    return { session: null, error: NextResponse.json({ error: 'Accès refusé' }, { status: 403 }) }
  }
  return { session, error: null }
}

export function setSessionCookie(response: NextResponse, token: string) {
  response.cookies.set(SESSION_COOKIE, token, {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    maxAge: MAX_AGE_SECONDS,
    path: '/',
  })
}

export function clearSessionCookie(response: NextResponse) {
  response.cookies.set(SESSION_COOKIE, '', { httpOnly: true, path: '/', maxAge: 0 })
}
