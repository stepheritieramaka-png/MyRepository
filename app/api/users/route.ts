import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { requireAuth } from '@/lib/auth'
import bcrypt from 'bcryptjs'

const STAFF_ROLES = ['SUPER_ADMIN', 'ADMIN_REGIONAL', 'OPERATEUR_SAISIE', 'AUDITEUR']

export async function GET() {
  try {
    const { error } = await requireAuth(STAFF_ROLES)
    if (error) return error

    const users = await prisma.user.findMany({
      select: {
        id: true,
        email: true,
        nom: true,
        prenom: true,
        role: true,
        status: true,
        lastLogin: true,
        createdAt: true,
      },
      orderBy: { createdAt: 'desc' },
    })

    return NextResponse.json(users)
  } catch (error) {
    console.error('Erreur de récupération des utilisateurs:', error)
    return NextResponse.json({ error: 'Erreur serveur' }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  try {
    const { session, error } = await requireAuth(['SUPER_ADMIN', 'ADMIN_REGIONAL'])
    if (error) return error

    const body = await request.json()
    const { email, password, nom, prenom, role, status } = body

    if (!email || !password || !nom || !prenom) {
      return NextResponse.json({ error: 'Champs obligatoires manquants' }, { status: 400 })
    }

    if (role && !STAFF_ROLES.includes(role)) {
      return NextResponse.json({ error: 'Rôle invalide' }, { status: 400 })
    }

    const existing = await prisma.user.findUnique({ where: { email: email.toLowerCase().trim() } })
    if (existing) {
      return NextResponse.json({ error: 'Email déjà utilisé' }, { status: 409 })
    }

    const hashedPassword = await bcrypt.hash(password, 10)

    const user = await prisma.user.create({
      data: {
        email: email.toLowerCase().trim(),
        password: hashedPassword,
        nom: nom.toUpperCase().trim(),
        prenom: prenom.trim(),
        role: role || 'OPERATEUR_SAISIE',
        status: status || 'ACTIF',
      },
      select: {
        id: true, email: true, nom: true, prenom: true,
        role: true, status: true, lastLogin: true, createdAt: true,
      },
    })

    await prisma.auditLog.create({
      data: {
        userId: session!.userId!,
        action: 'CREATE',
        entity: 'User',
        entityId: user.id,
        details: `Création utilisateur ${user.email}`,
      },
    })

    return NextResponse.json(user, { status: 201 })
  } catch (error) {
    console.error('Erreur de création d\'utilisateur:', error)
    return NextResponse.json({ error: 'Erreur serveur' }, { status: 500 })
  }
}
