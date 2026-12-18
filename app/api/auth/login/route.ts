import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { createSessionToken, setSessionCookie, type SessionPayload } from '@/lib/auth'
import bcrypt from 'bcryptjs'

const STAFF_ROLES = ['SUPER_ADMIN', 'ADMIN_REGIONAL', 'OPERATEUR_SAISIE', 'AUDITEUR']

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { email, password } = body

    if (!email || !password) {
      return NextResponse.json(
        { error: 'Email et mot de passe requis' },
        { status: 400 }
      )
    }

    const user = await prisma.user.findUnique({
      where: { email: email.toLowerCase().trim() },
    })

    if (!user) {
      return NextResponse.json(
        { error: 'Identifiants invalides' },
        { status: 401 }
      )
    }

    if (user.status !== 'ACTIF') {
      return NextResponse.json(
        { error: 'Compte inactif ou suspendu' },
        { status: 403 }
      )
    }

    const isPasswordValid = await bcrypt.compare(password, user.password)
    if (!isPasswordValid) {
      return NextResponse.json(
        { error: 'Identifiants invalides' },
        { status: 401 }
      )
    }

    if (!STAFF_ROLES.includes(user.role)) {
      return NextResponse.json(
        { error: 'Ce compte n\'a pas accès à l\'espace staff' },
        { status: 403 }
      )
    }

    await prisma.user.update({
      where: { id: user.id },
      data: { lastLogin: new Date() },
    })

    await prisma.auditLog.create({
      data: {
        userId: user.id,
        action: 'LOGIN',
        entity: 'User',
        entityId: user.id,
        ipAddress: request.headers.get('x-forwarded-for') || request.headers.get('x-real-ip') || 'unknown',
        userAgent: request.headers.get('user-agent') || 'unknown',
      },
    })

    const token = createSessionToken({
      userId: user.id,
      role: user.role as SessionPayload['role'],
      nom: user.nom,
      prenom: user.prenom,
      email: user.email,
    })

    const { password: _, ...userWithoutPassword } = user
    const response = NextResponse.json({
      user: userWithoutPassword,
      message: 'Connexion réussie',
    })
    setSessionCookie(response, token)
    return response
  } catch (error) {
    console.error('Erreur de connexion:', error)
    return NextResponse.json(
      { error: 'Erreur serveur' },
      { status: 500 }
    )
  }
}
